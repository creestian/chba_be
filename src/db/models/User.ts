export interface User {
  id: string;
  token: string;
  isPremium: boolean;
  subscriptionData?: {
    productId: string;
    platform: 'ios' | 'android';
    transactionId: string;
    purchaseDate: Date;
    expiryDate?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  token: string;
  isPremium?: boolean;
}

export interface UpdateUserData {
  isPremium?: boolean;
  subscriptionData?: User['subscriptionData'];
}

// SQL Schema for reference:
/*
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT UNIQUE NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE,
  subscription_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_token ON users(token);
CREATE INDEX idx_users_is_premium ON users(is_premium);
*/