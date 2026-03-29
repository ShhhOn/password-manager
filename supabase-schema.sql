-- Users table
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  two_fa_method text DEFAULT 'email',
  phone_number text,
  created_at timestamptz DEFAULT now()
);

-- OTP codes table
CREATE TABLE otp_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  code text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Vault entries table
CREATE TABLE vault_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  service_name text NOT NULL,
  service_username text NOT NULL,
  encrypted_password text NOT NULL,
  iv text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  status text DEFAULT 'active'
);

-- Pending rotations table
CREATE TABLE pending_rotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_entry_id uuid REFERENCES vault_entries(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  new_encrypted_pass text NOT NULL,
  new_iv text NOT NULL,
  generated_at timestamptz DEFAULT now(),
  approved_at timestamptz,
  status text DEFAULT 'pending'
);

-- Indexes
CREATE INDEX idx_vault_entries_user_id ON vault_entries(user_id);
CREATE INDEX idx_vault_entries_status ON vault_entries(status);
CREATE INDEX idx_vault_entries_expires_at ON vault_entries(expires_at);
CREATE INDEX idx_pending_rotations_user_id ON pending_rotations(user_id);
CREATE INDEX idx_pending_rotations_status ON pending_rotations(status);
CREATE INDEX idx_otp_codes_user_id ON otp_codes(user_id);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_rotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;
