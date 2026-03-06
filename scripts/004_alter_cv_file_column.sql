-- Alter cv_file column to TEXT type to support full base64 data URLs
ALTER TABLE users ALTER COLUMN cv_file TYPE TEXT;

-- Also alter photo_file to TEXT in case it needs to store base64 images
ALTER TABLE users ALTER COLUMN photo_file TYPE TEXT;
