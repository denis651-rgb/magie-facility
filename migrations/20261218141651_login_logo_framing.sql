ALTER TABLE public.media
  ADD COLUMN IF NOT EXISTS login_focal_x numeric,
  ADD COLUMN IF NOT EXISTS login_focal_y numeric,
  ADD COLUMN IF NOT EXISTS login_zoom numeric,
  ADD COLUMN IF NOT EXISTS login_circular boolean DEFAULT true;
