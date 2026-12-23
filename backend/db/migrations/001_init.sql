-- One row per person. Everything else points back to this table.
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  region TEXT NOT NULL DEFAULT 'india' CHECK (region IN ('india', 'us', 'europe')),
  diet TEXT NOT NULL DEFAULT 'veg' CHECK (diet IN ('veg', 'nonveg')),
  typical_cycle_length SMALLINT CHECK (typical_cycle_length BETWEEN 15 AND 90),
  ai_consent_at TIMESTAMPTZ,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cycle_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE CHECK (end_date >= start_date),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, start_date)
);

-- 1 = minimal, 5 = severe, for all four scores.
CREATE TABLE symptom_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  cramps SMALLINT NOT NULL CHECK (cramps BETWEEN 1 AND 5),
  mood SMALLINT NOT NULL CHECK (mood BETWEEN 1 AND 5),
  fatigue SMALLINT NOT NULL CHECK (fatigue BETWEEN 1 AND 5),
  flow SMALLINT NOT NULL CHECK (flow BETWEEN 1 AND 5),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, log_date)
);

CREATE TABLE pcos_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  irregular_cycles BOOLEAN NOT NULL,
  missed_periods BOOLEAN NOT NULL,
  persistent_acne BOOLEAN NOT NULL,
  weight_changes BOOLEAN NOT NULL,
  excess_facial_hair BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX pcos_user_time ON pcos_assessments (user_id, created_at DESC);

CREATE TABLE chat_messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('user', 'ai', 'safety')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX chat_user_time ON chat_messages (user_id, id DESC);
