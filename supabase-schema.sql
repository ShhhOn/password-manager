-- Users table
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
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

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vault_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_rotations ENABLE ROW LEVEL SECURITY;

-- RLS Policies: users can only access their own rows
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can view own vault entries"
  ON vault_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own vault entries"
  ON vault_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vault entries"
  ON vault_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own vault entries"
  ON vault_entries FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own pending rotations"
  ON pending_rotations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own pending rotations"
  ON pending_rotations FOR UPDATE
  USING (auth.uid() = user_id);
