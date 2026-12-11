-- Non-destructive upgrade: inspections, notifications, Inspected issue status

CREATE TABLE IF NOT EXISTS inspections (
    inspection_id   SERIAL PRIMARY KEY,
    issue_id        INTEGER NOT NULL REFERENCES issues(issue_id) ON DELETE CASCADE,
    inspected_by    INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    findings        TEXT NOT NULL,
    repair_required BOOLEAN DEFAULT TRUE,
    inspected_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
    notification_id   SERIAL PRIMARY KEY,
    user_id           INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title             VARCHAR(200) NOT NULL,
    message           TEXT,
    type              VARCHAR(50) CHECK (type IN ('issue','inspection','repair','status')) DEFAULT 'issue',
    related_issue_id  INTEGER REFERENCES issues(issue_id) ON DELETE CASCADE,
    is_read           BOOLEAN DEFAULT FALSE,
    created_at        TIMESTAMP DEFAULT NOW()
);

DO $$
DECLARE
  conname text;
BEGIN
  FOR conname IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    WHERE t.relname = 'issues'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE issues DROP CONSTRAINT %I', conname);
  END LOOP;
END $$;

ALTER TABLE issues
  ADD CONSTRAINT issues_status_check
  CHECK (status IN ('Submitted','Inspected','In Progress','Resolved','Closed'));
