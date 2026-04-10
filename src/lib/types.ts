// ============================================
// TypeScript Types for Ethereal Vault
// ============================================

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: 'cash' | 'bank' | 'e-wallet' | 'credit-card' | 'investment';
  balance: number;
  icon: string | null;
  color: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  type: 'income' | 'expense';
  color: string | null;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string | null;
  category_id: string | null;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string | null;
  notes: string | null;
  date: string;
  source: 'manual' | 'chat' | 'photo' | 'voice' | null;
  status: 'draft' | 'confirmed';
  created_at: string;
  updated_at: string;
  // Joined fields
  category?: Category;
  account?: Account;
}

export interface TransactionAttachment {
  id: string;
  transaction_id: string;
  file_url: string;
  file_type: string | null;
  created_at: string;
}

export interface AIExtractionLog {
  id: string;
  user_id: string;
  transaction_id: string | null;
  source: 'chat' | 'photo' | 'voice';
  raw_input: string | null;
  ai_response: Record<string, unknown> | null;
  model_used: string | null;
  confidence: number | null;
  created_at: string;
}

// Draft transaction from AI parsing
export interface TransactionDraft {
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category_name: string;
  category_icon: string;
  date: string;
  notes?: string;
  confidence: number;
  source: 'chat' | 'photo' | 'voice';
}

// Navigation items
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  iconFilled?: string;
}
