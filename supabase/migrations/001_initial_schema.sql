-- ============================================
-- ETHEREAL VAULT — Database Schema
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- ============================================
-- PROFILES: Data profil user
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  currency TEXT DEFAULT 'IDR',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ACCOUNTS: Akun keuangan (Kas, Bank, E-wallet, dll)
-- ============================================
CREATE TABLE IF NOT EXISTS accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('cash', 'bank', 'e-wallet', 'credit-card', 'investment')),
  balance DECIMAL(15,2) DEFAULT 0,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CATEGORIES: Kategori transaksi
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  color TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TRANSACTIONS: Transaksi keuangan
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  amount DECIMAL(15,2) NOT NULL,
  description TEXT,
  notes TEXT,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source TEXT CHECK (source IN ('manual', 'chat', 'photo', 'voice')),
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('draft', 'confirmed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TRANSACTION_ATTACHMENTS: Lampiran (foto struk)
-- ============================================
CREATE TABLE IF NOT EXISTS transaction_attachments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AI_EXTRACTION_LOGS: Log parsing AI
-- ============================================
CREATE TABLE IF NOT EXISTS ai_extraction_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
  source TEXT NOT NULL CHECK (source IN ('chat', 'photo', 'voice')),
  raw_input TEXT,
  ai_response JSONB,
  model_used TEXT,
  confidence DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_extraction_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Accounts
CREATE POLICY "Users can CRUD own accounts" ON accounts FOR ALL USING (auth.uid() = user_id);

-- Categories
CREATE POLICY "Users can CRUD own categories" ON categories FOR ALL USING (auth.uid() = user_id);

-- Transactions
CREATE POLICY "Users can CRUD own transactions" ON transactions FOR ALL USING (auth.uid() = user_id);

-- Attachments
CREATE POLICY "Users can CRUD own attachments" ON transaction_attachments FOR ALL
  USING (EXISTS (
    SELECT 1 FROM transactions WHERE transactions.id = transaction_attachments.transaction_id
    AND transactions.user_id = auth.uid()
  ));

-- AI Logs
CREATE POLICY "Users can CRUD own ai logs" ON ai_extraction_logs FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Seed default categories (Bahasa Indonesia)
CREATE OR REPLACE FUNCTION seed_default_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO categories (user_id, name, icon, type, is_default) VALUES
    (NEW.id, 'Gaji', 'payments', 'income', true),
    (NEW.id, 'Freelance', 'work', 'income', true),
    (NEW.id, 'Investasi', 'trending_up', 'income', true),
    (NEW.id, 'Lainnya', 'more_horiz', 'income', true),
    (NEW.id, 'Makanan & Minuman', 'restaurant', 'expense', true),
    (NEW.id, 'Transportasi', 'directions_car', 'expense', true),
    (NEW.id, 'Belanja', 'shopping_bag', 'expense', true),
    (NEW.id, 'Tagihan', 'receipt_long', 'expense', true),
    (NEW.id, 'Hiburan', 'sports_esports', 'expense', true),
    (NEW.id, 'Kesehatan', 'health_and_safety', 'expense', true),
    (NEW.id, 'Pendidikan', 'school', 'expense', true),
    (NEW.id, 'Rumah Tangga', 'home', 'expense', true);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION seed_default_categories();

-- Seed default accounts
CREATE OR REPLACE FUNCTION seed_default_accounts()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO accounts (user_id, name, type, icon) VALUES
    (NEW.id, 'Kas', 'cash', 'account_balance_wallet'),
    (NEW.id, 'Bank Utama', 'bank', 'account_balance');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created_accounts ON profiles;
CREATE TRIGGER on_profile_created_accounts
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION seed_default_accounts();

-- ============================================
-- STORAGE: Buat bucket receipts 
-- (Jalankan terpisah di Supabase Dashboard > Storage)
-- ============================================
-- Bucket name: receipts
-- Public: false
-- Allowed MIME types: image/jpeg, image/png, image/webp
-- Max file size: 5MB

-- Storage RLS:
-- CREATE POLICY "Users can upload receipts" ON storage.objects
--   FOR INSERT WITH CHECK (bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]);
-- CREATE POLICY "Users can view own receipts" ON storage.objects
--   FOR SELECT USING (bucket_id = 'receipts' AND auth.uid()::text = (storage.foldername(name))[1]);
