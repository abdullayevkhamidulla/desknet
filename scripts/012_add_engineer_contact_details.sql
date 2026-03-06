-- Add phone number and country code to engineer_profiles
ALTER TABLE public.engineer_profiles
ADD COLUMN phone_number text,
ADD COLUMN phone_country_code text,
ADD COLUMN whatsapp_number text,
ADD COLUMN whatsapp_country_code text,
ADD COLUMN contact_details jsonb DEFAULT '{}'::jsonb;

-- contact_details will store:
-- {
--   "facebook": {"username": "string", "url": "string"},
--   "linkedin": {"username": "string", "url": "string"}
-- }

-- Create indexes for easier querying
CREATE INDEX idx_engineer_profiles_phone ON public.engineer_profiles(phone_number);
CREATE INDEX idx_engineer_profiles_whatsapp ON public.engineer_profiles(whatsapp_number);
