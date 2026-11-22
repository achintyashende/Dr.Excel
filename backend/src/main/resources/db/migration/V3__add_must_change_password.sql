-- Add must_change_password column to users table
ALTER TABLE users ADD COLUMN must_change_password BOOLEAN DEFAULT FALSE;

-- Existing doctor users will be required to change password on first login
UPDATE users SET must_change_password = TRUE WHERE role = 'DOCTOR';
