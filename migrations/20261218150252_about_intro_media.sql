DO $$ BEGIN
  CREATE TYPE public.enum_pages_about_intro_media AS ENUM ('images', 'video');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE TYPE public.enum__pages_v_version_about_intro_media AS ENUM ('images', 'video');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.pages
  ADD COLUMN IF NOT EXISTS about_intro_media public.enum_pages_about_intro_media DEFAULT 'images',
  ADD COLUMN IF NOT EXISTS about_intro_video_url varchar;
ALTER TABLE public._pages_v
  ADD COLUMN IF NOT EXISTS version_about_intro_media public.enum__pages_v_version_about_intro_media DEFAULT 'images',
  ADD COLUMN IF NOT EXISTS version_about_intro_video_url varchar;
