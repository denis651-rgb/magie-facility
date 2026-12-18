ALTER TABLE public.media
  ADD COLUMN IF NOT EXISTS mobile_focal_x numeric,
  ADD COLUMN IF NOT EXISTS mobile_focal_y numeric,
  ADD COLUMN IF NOT EXISTS mobile_zoom numeric,
  ADD COLUMN IF NOT EXISTS category_focal_x numeric,
  ADD COLUMN IF NOT EXISTS category_focal_y numeric,
  ADD COLUMN IF NOT EXISTS category_zoom numeric,
  ADD COLUMN IF NOT EXISTS circle_focal_x numeric,
  ADD COLUMN IF NOT EXISTS circle_focal_y numeric,
  ADD COLUMN IF NOT EXISTS circle_zoom numeric;
