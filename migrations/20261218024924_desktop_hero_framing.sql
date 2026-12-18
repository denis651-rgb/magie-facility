ALTER TABLE public.media
  ADD COLUMN IF NOT EXISTS desktop_focal_x numeric,
  ADD COLUMN IF NOT EXISTS desktop_focal_y numeric,
  ADD COLUMN IF NOT EXISTS desktop_zoom numeric;
