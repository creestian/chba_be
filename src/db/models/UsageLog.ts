export interface UsageLog {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD format
  usedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUsageLogData {
  userId: string;
  date: string;
  usedCount?: number;
}

export interface UpdateUsageLogData {
  usedCount: number;
}

// SQL Schema for reference:
/*
CREATE TABLE usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  date DATE NOT NULL,
  used_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT uq_usage_user_date UNIQUE (user_id, date)
);

CREATE INDEX idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX idx_usage_logs_date ON usage_logs(date);
CREATE INDEX idx_usage_logs_user_date ON usage_logs(user_id, date);

-- Add foreign key constraint if users table exists
-- ALTER TABLE usage_logs ADD CONSTRAINT fk_usage_logs_user_id 
-- FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
*/