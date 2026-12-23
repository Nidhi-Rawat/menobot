-- First-time setup answers. Flow uses one scale everywhere: 1 none, 2 spotting, 3 light, 4 medium, 5 heavy.
ALTER TABLE users
  ADD COLUMN typical_period_length SMALLINT CHECK (typical_period_length BETWEEN 1 AND 30),
  ADD COLUMN usual_flow SMALLINT CHECK (usual_flow BETWEEN 2 AND 5),
  ADD COLUMN avoid_foods TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN allergies TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN setup_done_at TIMESTAMPTZ;
ALTER TABLE users DROP CONSTRAINT users_diet_check;
ALTER TABLE users ADD CONSTRAINT users_diet_check CHECK (diet IN ('veg', 'vegan', 'egg', 'nonveg'));
UPDATE users SET setup_done_at = now() WHERE is_demo;

-- Earlier consent was only about chat. AI now also suggests dishes and explains numbers, so ask again.
UPDATE users SET ai_consent_at = NULL;

-- One row per day holds everything logged that day. A day can now have flow without pain scores,
-- but the three pain scores are still saved together.
ALTER TABLE symptom_logs
  ALTER COLUMN cramps DROP NOT NULL,
  ALTER COLUMN mood DROP NOT NULL,
  ALTER COLUMN fatigue DROP NOT NULL,
  ADD CONSTRAINT pain_scores_together CHECK (num_nulls(cramps, mood, fatigue) IN (0, 3));

-- Dishes suggested by AI for one day, so the AI is asked once and not on every page load.
CREATE TABLE meal_ideas (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan_key TEXT NOT NULL,
  dishes JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
