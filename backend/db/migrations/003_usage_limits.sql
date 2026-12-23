-- Counts AI requests separately, so deleting chat history does not reset the hourly limit.
CREATE TABLE ai_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ai_requests_user_time ON ai_requests (user_id, created_at);

CREATE INDEX login_attempts_email_time ON login_attempts (email, created_at);
