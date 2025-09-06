-- University Eats Sample Data
-- Migration 003: Insert sample data for development and testing

-- Insert sample venues
INSERT INTO venues (id, name, description, address, latitude, longitude, phone_number, operating_hours, cuisine_type, average_prep_time_minutes, image_path) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'Campus Burger Co.',
    'Fresh, juicy burgers made with locally sourced ingredients. Student favorite since 2015.',
    '123 University Ave, Campus Town, ST 12345',
    40.7128,
    -74.0060,
    '(555) 123-4567',
    '{
        "monday": {"open": "11:00", "close": "22:00"},
        "tuesday": {"open": "11:00", "close": "22:00"},
        "wednesday": {"open": "11:00", "close": "22:00"},
        "thursday": {"open": "11:00", "close": "22:00"},
        "friday": {"open": "11:00", "close": "23:00"},
        "saturday": {"open": "11:00", "close": "23:00"},
        "sunday": {"open": "12:00", "close": "21:00"}
    }',
    'American',
    15,
    '/images/venues/campus-burger-co.jpg'
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'Panda Express',
    'Fast, fresh Chinese-American cuisine. Perfect for a quick meal between classes.',
    '456 Student Center Dr, Campus Town, ST 12345',
    40.7130,
    -74.0058,
    '(555) 234-5678',
    '{
        "monday": {"open": "10:30", "close": "21:30"},
        "tuesday": {"open": "10:30", "close": "21:30"},
        "wednesday": {"open": "10:30", "close": "21:30"},
        "thursday": {"open": "10:30", "close": "21:30"},
        "friday": {"open": "10:30", "close": "22:00"},
        "saturday": {"open": "10:30", "close": "22:00"},
        "sunday": {"open": "11:00", "close": "21:00"}
    }',
    'Chinese',
    10,
    '/images/venues/panda-express.jpg'
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    'Healthy Bites',
    'Nutritious salads, wraps, and smoothies. Fuel your body and mind.',
    '789 Health Way, Campus Town, ST 12345',
    40.7125,
    -74.0062,
    '(555) 345-6789',
    '{
        "monday": {"open": "07:00", "close": "20:00"},
        "tuesday": {"open": "07:00", "close": "20:00"},
        "wednesday": {"open": "07:00", "close": "20:00"},
        "thursday": {"open": "07:00", "close": "20:00"},
        "friday": {"open": "07:00", "close": "20:00"},
        "saturday": {"open": "08:00", "close": "19:00"},
        "sunday": {"open": "09:00", "close": "18:00"}
    }',
    'Healthy',
    8,
    '/images/venues/healthy-bites.jpg'
);

-- Insert sample menu items for Campus Burger Co.
INSERT INTO menu_items (venue_id, name, description, price_cents, category, dietary_tags, prep_time_minutes, calories, image_path) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Classic Cheeseburger', 'Juicy beef patty with American cheese, lettuce, tomato, and our special sauce', 1299, 'Burgers', '{}', 12, 650, '/images/menu/classic-cheeseburger.jpg'),
('550e8400-e29b-41d4-a716-446655440001', 'Veggie Burger', 'House-made black bean patty with avocado, sprouts, and chipotle mayo', 1199, 'Burgers', '{vegetarian}', 10, 480, '/images/menu/veggie-burger.jpg'),
('550e8400-e29b-41d4-a716-446655440001', 'BBQ Bacon Burger', 'Double beef patty with crispy bacon, BBQ sauce, and onion rings', 1599, 'Burgers', '{}', 15, 850, '/images/menu/bbq-bacon-burger.jpg'),
('550e8400-e29b-41d4-a716-446655440001', 'Crispy Fries', 'Golden crispy fries seasoned with sea salt', 499, 'Sides', '{vegan}', 5, 320, '/images/menu/crispy-fries.jpg'),
('550e8400-e29b-41d4-a716-446655440001', 'Sweet Potato Fries', 'Crispy sweet potato fries with honey mustard dip', 599, 'Sides', '{vegetarian}', 7, 280, '/images/menu/sweet-potato-fries.jpg'),
('550e8400-e29b-41d4-a716-446655440001', 'Chocolate Milkshake', 'Rich chocolate milkshake topped with whipped cream', 699, 'Beverages', '{vegetarian}', 3, 420, '/images/menu/chocolate-milkshake.jpg');

-- Insert sample menu items for Panda Express
INSERT INTO menu_items (venue_id, name, description, price_cents, category, dietary_tags, prep_time_minutes, calories, image_path) VALUES
('550e8400-e29b-41d4-a716-446655440002', 'Orange Chicken', 'Crispy chicken pieces in sweet and tangy orange sauce', 1099, 'Entrees', '{}', 8, 490, '/images/menu/orange-chicken.jpg'),
('550e8400-e29b-41d4-a716-446655440002', 'Honey Walnut Shrimp', 'Lightly battered shrimp with candied walnuts and mayo sauce', 1399, 'Entrees', '{}', 10, 370, '/images/menu/honey-walnut-shrimp.jpg'),
('550e8400-e29b-41d4-a716-446655440002', 'Vegetable Spring Rolls', 'Crispy rolls filled with fresh vegetables', 599, 'Appetizers', '{vegetarian}', 5, 190, '/images/menu/vegetable-spring-rolls.jpg'),
('550e8400-e29b-41d4-a716-446655440002', 'Fried Rice', 'Wok-fried rice with eggs, peas, and carrots', 799, 'Sides', '{vegetarian}', 6, 520, '/images/menu/fried-rice.jpg'),
('550e8400-e29b-41d4-a716-446655440002', 'Chow Mein', 'Stir-fried noodles with cabbage and celery', 799, 'Sides', '{vegan}', 7, 510, '/images/menu/chow-mein.jpg');

-- Insert sample menu items for Healthy Bites
INSERT INTO menu_items (venue_id, name, description, price_cents, category, dietary_tags, prep_time_minutes, calories, image_path) VALUES
('550e8400-e29b-41d4-a716-446655440003', 'Mediterranean Bowl', 'Quinoa, grilled chicken, feta, olives, and tzatziki', 1399, 'Bowls', '{gluten_free}', 8, 520, '/images/menu/mediterranean-bowl.jpg'),
('550e8400-e29b-41d4-a716-446655440003', 'Vegan Power Bowl', 'Kale, chickpeas, avocado, hemp seeds, and tahini dressing', 1299, 'Bowls', '{vegan, gluten_free}', 6, 480, '/images/menu/vegan-power-bowl.jpg'),
('550e8400-e29b-41d4-a716-446655440003', 'Caesar Wrap', 'Grilled chicken, romaine, parmesan, and caesar dressing in a whole wheat wrap', 1099, 'Wraps', '{}', 5, 420, '/images/menu/caesar-wrap.jpg'),
('550e8400-e29b-41d4-a716-446655440003', 'Green Goddess Smoothie', 'Spinach, banana, mango, coconut milk, and chia seeds', 699, 'Smoothies', '{vegan, gluten_free}', 3, 280, '/images/menu/green-goddess-smoothie.jpg'),
('550e8400-e29b-41d4-a716-446655440003', 'Acai Bowl', 'Acai puree topped with granola, berries, and coconut flakes', 999, 'Bowls', '{vegan, gluten_free}', 5, 350, '/images/menu/acai-bowl.jpg');

-- Update venue ratings based on sample data
UPDATE venues SET 
    rating_average = 4.5,
    rating_count = 127
WHERE id = '550e8400-e29b-41d4-a716-446655440001';

UPDATE venues SET 
    rating_average = 4.2,
    rating_count = 89
WHERE id = '550e8400-e29b-41d4-a716-446655440002';

UPDATE venues SET 
    rating_average = 4.7,
    rating_count = 156
WHERE id = '550e8400-e29b-41d4-a716-446655440003';