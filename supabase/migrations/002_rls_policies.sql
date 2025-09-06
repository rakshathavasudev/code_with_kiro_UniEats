-- University Eats Row Level Security Policies
-- Migration 002: Comprehensive RLS policies for data access control

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_notification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION get_user_role(user_uuid UUID)
RETURNS user_role AS $$
BEGIN
    RETURN (
        SELECT role 
        FROM user_profiles 
        WHERE user_id = user_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_role(user_uuid) = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is delivery partner
CREATE OR REPLACE FUNCTION is_delivery_partner(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_role(user_uuid) = 'delivery_partner';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is student
CREATE OR REPLACE FUNCTION is_student(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_role(user_uuid) = 'student';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- USER PROFILES POLICIES
-- =============================================

-- Users can view their own profile and admins can view all
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (
        auth.uid() = user_id OR 
        is_admin(auth.uid())
    );

-- Users can insert their own profile during registration
CREATE POLICY "Users can create own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own profile and admins can update any
CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (
        auth.uid() = user_id OR 
        is_admin(auth.uid())
    );

-- Only admins can delete profiles
CREATE POLICY "Only admins can delete profiles" ON user_profiles
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- VENUES POLICIES
-- =============================================

-- Everyone can view active venues
CREATE POLICY "Everyone can view active venues" ON venues
    FOR SELECT USING (is_active = true OR is_admin(auth.uid()));

-- Only admins can manage venues
CREATE POLICY "Only admins can insert venues" ON venues
    FOR INSERT WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update venues" ON venues
    FOR UPDATE USING (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete venues" ON venues
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- MENU ITEMS POLICIES
-- =============================================

-- Everyone can view available menu items from active venues
CREATE POLICY "Everyone can view available menu items" ON menu_items
    FOR SELECT USING (
        is_available = true OR 
        is_admin(auth.uid())
    );

-- Only admins can manage menu items
CREATE POLICY "Only admins can insert menu items" ON menu_items
    FOR INSERT WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update menu items" ON menu_items
    FOR UPDATE USING (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete menu items" ON menu_items
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- ORDERS POLICIES
-- =============================================

-- Students can view their own orders, delivery partners can view assigned orders, admins can view all
CREATE POLICY "Users can view relevant orders" ON orders
    FOR SELECT USING (
        (is_student(auth.uid()) AND student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
        (is_delivery_partner(auth.uid()) AND delivery_partner_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
        is_admin(auth.uid())
    );

-- Students can create orders for themselves
CREATE POLICY "Students can create orders" ON orders
    FOR INSERT WITH CHECK (
        is_student(auth.uid()) AND 
        student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
    );

-- Students can update their own orders (before accepted), delivery partners can update assigned orders, admins can update any
CREATE POLICY "Users can update relevant orders" ON orders
    FOR UPDATE USING (
        (is_student(auth.uid()) AND 
         student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) AND 
         status = 'created') OR
        (is_delivery_partner(auth.uid()) AND 
         delivery_partner_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
        is_admin(auth.uid())
    );

-- Only admins can delete orders
CREATE POLICY "Only admins can delete orders" ON orders
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- ORDER STATUS HISTORY POLICIES
-- =============================================

-- Users can view status history for orders they have access to
CREATE POLICY "Users can view relevant order status history" ON order_status_history
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = order_status_history.order_id 
            AND (
                (is_student(auth.uid()) AND student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
                (is_delivery_partner(auth.uid()) AND delivery_partner_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
                is_admin(auth.uid())
            )
        )
    );

-- Delivery partners and admins can insert status updates
CREATE POLICY "Delivery partners can insert status updates" ON order_status_history
    FOR INSERT WITH CHECK (
        is_delivery_partner(auth.uid()) OR 
        is_admin(auth.uid())
    );

-- Only admins can update or delete status history
CREATE POLICY "Only admins can update status history" ON order_status_history
    FOR UPDATE USING (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete status history" ON order_status_history
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- PUSH NOTIFICATION TOKENS POLICIES
-- =============================================

-- Users can manage their own notification tokens
CREATE POLICY "Users can view own notification tokens" ON push_notification_tokens
    FOR SELECT USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

CREATE POLICY "Users can insert own notification tokens" ON push_notification_tokens
    FOR INSERT WITH CHECK (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update own notification tokens" ON push_notification_tokens
    FOR UPDATE USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

CREATE POLICY "Users can delete own notification tokens" ON push_notification_tokens
    FOR DELETE USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

-- =============================================
-- NOTIFICATION PREFERENCES POLICIES
-- =============================================

-- Users can manage their own notification preferences
CREATE POLICY "Users can view own notification preferences" ON notification_preferences
    FOR SELECT USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

CREATE POLICY "Users can insert own notification preferences" ON notification_preferences
    FOR INSERT WITH CHECK (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update own notification preferences" ON notification_preferences
    FOR UPDATE USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

CREATE POLICY "Users can delete own notification preferences" ON notification_preferences
    FOR DELETE USING (
        user_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) OR
        is_admin(auth.uid())
    );

-- =============================================
-- RATINGS POLICIES
-- =============================================

-- Users can view ratings for venues and delivery partners
CREATE POLICY "Users can view ratings" ON ratings
    FOR SELECT USING (true); -- Public read access for ratings

-- Students can create ratings for their completed orders
CREATE POLICY "Students can create ratings" ON ratings
    FOR INSERT WITH CHECK (
        is_student(auth.uid()) AND
        student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid()) AND
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = ratings.order_id 
            AND orders.student_id = ratings.student_id
            AND orders.status = 'delivered'
        )
    );

-- Students can update their own ratings, admins can update any
CREATE POLICY "Students can update own ratings" ON ratings
    FOR UPDATE USING (
        (is_student(auth.uid()) AND 
         student_id = (SELECT id FROM user_profiles WHERE user_id = auth.uid())) OR
        is_admin(auth.uid())
    );

-- Only admins can delete ratings
CREATE POLICY "Only admins can delete ratings" ON ratings
    FOR DELETE USING (is_admin(auth.uid()));

-- =============================================
-- ADDITIONAL SECURITY FUNCTIONS
-- =============================================

-- Function to check if an order can be accepted by a delivery partner
CREATE OR REPLACE FUNCTION can_accept_order(order_uuid UUID, partner_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM orders 
        WHERE id = order_uuid 
        AND status = 'created' 
        AND delivery_partner_id IS NULL
    ) AND EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE id = partner_uuid 
        AND role = 'delivery_partner' 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate order items against menu
CREATE OR REPLACE FUNCTION validate_order_items(venue_uuid UUID, order_items JSONB)
RETURNS BOOLEAN AS $$
DECLARE
    item JSONB;
BEGIN
    FOR item IN SELECT * FROM jsonb_array_elements(order_items)
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM menu_items 
            WHERE id = (item->>'menu_item_id')::UUID 
            AND venue_id = venue_uuid 
            AND is_available = true
        ) THEN
            RETURN FALSE;
        END IF;
    END LOOP;
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;