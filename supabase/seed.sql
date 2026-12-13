-- =============================================================================
-- Jagruti Tiffin Service — 8 sample menu items
--
-- How to run: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Run schema.sql first. Running this file twice adds the items twice.
--
-- Prices are in rupees (e.g. 150.00 = ₹150).
-- image_url is empty for now — the app shows a 🍱 placeholder instead.
-- Add photo links later from Table Editor > menu_items.
-- =============================================================================

insert into public.menu_items (name, description, price, is_available) values
  ('Full Gujarati Thali',
   '4 rotli, dal, bhaat, 2 shaak, kathol, salad, papad and a sweet',
   150.00, true),

  ('Half Gujarati Thali',
   '2 rotli, dal, bhaat, 1 shaak, salad and papad',
   100.00, true),

  ('Dal-Roti Tiffin',
   '5 phulka rotli with fresh tuvar dal and a seasonal shaak',
   90.00, true),

  ('Kadhi Khichdi',
   'Soft moong dal khichdi with sweet-and-sour Gujarati kadhi, papad and pickle',
   110.00, true),

  ('Paneer Special Thali',
   '4 rotli, paneer butter masala, dal fry, jeera rice, salad and gulab jamun',
   180.00, true),

  ('Jain Thali',
   'No onion, no garlic, no root vegetables — 4 rotli, dal, bhaat, 2 shaak and salad',
   150.00, true),

  ('Thepla Combo',
   '4 methi thepla with chhundo, dahi and aloo sukhi bhaji',
   80.00, true),

  ('Mini Snack Box',
   'Khaman dhokla, handvo slice and green chutney — perfect for the evening',
   60.00, true);
