-- University Eats Helper Functions
-- Migration 004: Utility functions for business logic

-- Function to increment delivery partner earnings
CREATE OR REPLACE FUNCTION increment_earnings(partner_id UUID, amount INTEGER)
RETURNS INTEGER AS $$
DECLARE
    new_total INTEGER;
BEGIN
    UPDATE user_profiles 
    SET earnings_total_cents = earnings_total_cents + amount
    WHERE id = partner_id AND role = 'delivery_partner'
    RETURNING earnings_total_cents INTO new_total;
    
    RETURN COALESCE(new_total, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate venue rating average
CREATE OR REPLACE FUNCTION update_venue_rating(venue_uuid UUID)
RETURNS VOID AS $$
DECLARE
    avg_rating DECIMAL(3,2);
    rating_cnt INTEGER;
BEGIN
    SELECT AVG(venue_rating), COUNT(*)
    INTO avg_rating, rating_cnt
    FROM ratings 
    WHERE venue_id = venue_uuid AND venue_rating IS NOT NULL;
    
    UPDATE venues 
    SET rating_average = avg_rating, rating_count = rating_cnt
    WHERE id = venue_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate delivery partner rating average
CREATE OR REPLACE FUNCTION update_delivery_partner_rating(partner_uuid UUID)
RETURNS VOID AS $$
DECLARE
    avg_rating DECIMAL(3,2);
    rating_cnt INTEGER;
BEGIN
    SELECT AVG(delivery_rating), COUNT(*)
    INTO avg_rating, rating_cnt
    FROM ratings 
    WHERE delivery_partner_id = partner_uuid AND delivery_rating IS NOT NULL;
    
    UPDATE user_profiles 
    SET rating_average = avg_rating, rating_count = rating_cnt
    WHERE id = partner_uuid AND role = 'delivery_partner';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if venue is currently open
CREATE OR REPLACE FUNCTION is_venue_open(venue_uuid UUID, check_time TIMESTAMP WITH TIME ZONE DEFAULT NOW())
RETURNS BOOLEAN AS $$
DECLARE
    venue_hours JSONB;
    day_name TEXT;
    open_time TIME;
    close_time TIME;
    current_time TIME;
BEGIN
    -- Get venue operating hours
    SELECT operating_hours INTO venue_hours
    FROM venues 
    WHERE id = venue_uuid AND is_active = true;
    
    IF venue_hours IS NULL THEN
        RETURN false;
    END IF;
    
    -- Get day of week (lowercase)
    day_name := LOWER(TO_CHAR(check_time, 'Day'));
    day_name := TRIM(day_name);
    
    -- Check if venue has hours for this day
    IF NOT (venue_hours ? day_name) THEN
        RETURN false;
    END IF;
    
    -- Extract open and close times
    open_time := (venue_hours->day_name->>'open')::TIME;
    close_time := (venue_hours->day_name->>'close')::TIME;
    current_time := check_time::TIME;
    
    -- Check if current time is within operating hours
    IF close_time > open_time THEN
        -- Normal case: open and close on same day
        RETURN current_time >= open_time AND current_time <= close_time;
    ELSE
        -- Special case: closes after midnight
        RETURN current_time >= open_time OR current_time <= close_time;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get available delivery partners
CREATE OR REPLACE FUNCTION get_available_delivery_partners()
RETURNS TABLE (
    id UUID,
    full_name TEXT,
    rating_average DECIMAL(3,2),
    rating_count INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        up.id,
        up.full_name,
        up.rating_average,
        up.rating_count
    FROM user_profiles up
    WHERE up.role = 'delivery_partner' 
    AND up.is_active = true
    AND NOT EXISTS (
        SELECT 1 FROM orders o 
        WHERE o.delivery_partner_id = up.id 
        AND o.status IN ('accepted', 'picked_up', 'out_for_delivery')
    )
    ORDER BY up.rating_average DESC NULLS LAST, up.rating_count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get order statistics for a date range
CREATE OR REPLACE FUNCTION get_order_stats(
    start_date DATE DEFAULT CURRENT_DATE - INTERVAL '30 days',
    end_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
    total_orders INTEGER,
    completed_orders INTEGER,
    cancelled_orders INTEGER,
    total_revenue_cents BIGINT,
    average_order_value_cents INTEGER,
    completion_rate DECIMAL(5,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::INTEGER as total_orders,
        COUNT(*) FILTER (WHERE status = 'delivered')::INTEGER as completed_orders,
        COUNT(*) FILTER (WHERE status = 'cancelled')::INTEGER as cancelled_orders,
        COALESCE(SUM(total_cents) FILTER (WHERE status = 'delivered'), 0)::BIGINT as total_revenue_cents,
        COALESCE(AVG(total_cents) FILTER (WHERE status = 'delivered'), 0)::INTEGER as average_order_value_cents,
        CASE 
            WHEN COUNT(*) > 0 THEN 
                (COUNT(*) FILTER (WHERE status = 'delivered')::DECIMAL / COUNT(*) * 100)
            ELSE 0 
        END as completion_rate
    FROM orders 
    WHERE created_at::DATE BETWEEN start_date AND end_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function to update ratings when a new rating is inserted
CREATE OR REPLACE FUNCTION update_ratings_on_insert()
RETURNS TRIGGER AS $$
BEGIN
    -- Update venue rating if venue_rating is provided
    IF NEW.venue_rating IS NOT NULL THEN
        PERFORM update_venue_rating(NEW.venue_id);
    END IF;
    
    -- Update delivery partner rating if delivery_rating is provided
    IF NEW.delivery_rating IS NOT NULL AND NEW.delivery_partner_id IS NOT NULL THEN
        PERFORM update_delivery_partner_rating(NEW.delivery_partner_id);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for rating updates
CREATE TRIGGER update_ratings_trigger
    AFTER INSERT OR UPDATE ON ratings
    FOR EACH ROW
    EXECUTE FUNCTION update_ratings_on_insert();

-- Function to clean up old notification tokens
CREATE OR REPLACE FUNCTION cleanup_old_notification_tokens()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM push_notification_tokens 
    WHERE updated_at < NOW() - INTERVAL '90 days'
    AND is_active = false;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get nearby venues (requires PostGIS)
CREATE OR REPLACE FUNCTION get_nearby_venues(
    user_lat DECIMAL(10,8),
    user_lng DECIMAL(11,8),
    radius_km DECIMAL DEFAULT 5.0
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    cuisine_type TEXT,
    rating_average DECIMAL(3,2),
    rating_count INTEGER,
    distance_km DECIMAL(5,2),
    is_open BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        v.id,
        v.name,
        v.cuisine_type,
        v.rating_average,
        v.rating_count,
        ROUND(
            (6371 * acos(
                cos(radians(user_lat)) * 
                cos(radians(v.latitude)) * 
                cos(radians(v.longitude) - radians(user_lng)) + 
                sin(radians(user_lat)) * 
                sin(radians(v.latitude))
            ))::DECIMAL, 2
        ) as distance_km,
        is_venue_open(v.id) as is_open
    FROM venues v
    WHERE v.is_active = true
    AND v.latitude IS NOT NULL 
    AND v.longitude IS NOT NULL
    AND (
        6371 * acos(
            cos(radians(user_lat)) * 
            cos(radians(v.latitude)) * 
            cos(radians(v.longitude) - radians(user_lng)) + 
            sin(radians(user_lat)) * 
            sin(radians(v.latitude))
        )
    ) <= radius_km
    ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;