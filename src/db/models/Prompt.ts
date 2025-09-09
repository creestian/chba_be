export interface Prompt {
  id: string;
  title: string;
  promptText: string;
  preview: string;
  category: string;
  month: string; // YYYY-MM format
  isPremium: boolean;
  trending: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePromptData {
  title: string;
  promptText: string;
  preview: string;
  category: string;
  month: string;
  isPremium?: boolean;
  trending?: boolean;
}

export interface UpdatePromptData {
  title?: string;
  promptText?: string;
  preview?: string;
  category?: string;
  isPremium?: boolean;
  trending?: boolean;
  active?: boolean;
}

// SQL Schema for reference:
/*
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  preview TEXT NOT NULL,
  category TEXT NOT NULL,
  month TEXT NOT NULL, -- YYYY-MM format
  is_premium BOOLEAN DEFAULT FALSE,
  trending BOOLEAN DEFAULT FALSE,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_prompts_month ON prompts(month);
CREATE INDEX idx_prompts_trending ON prompts(trending) WHERE trending = true;
CREATE INDEX idx_prompts_category ON prompts(category);
CREATE INDEX idx_prompts_active ON prompts(active) WHERE active = true;

-- Insert sample data
INSERT INTO prompts (title, prompt_text, preview, category, month, is_premium, trending) VALUES
('Netflix Character Reveal', 'Transform the uploaded image into a Netflix character reveal style with dramatic lighting, title card overlay, and cinematic composition.', 'Transform into a Netflix series character with dramatic reveal', 'Entertainment', '2025-01', false, true),
('90s Rom-Com Poster', 'Create a 90s romantic comedy movie poster featuring the uploaded image with soft lighting, pastel colors, and romantic typography overlay.', 'Classic romantic comedy movie poster style transformation', 'Movies', '2025-01', false, true),
('Anime Character', 'Convert the uploaded image to anime art style with large expressive eyes, colorful hair, and detailed shading in Japanese animation style.', 'Transform into a beautiful anime character', 'Animation', '2025-01', true, true);
*/