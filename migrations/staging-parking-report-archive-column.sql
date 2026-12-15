-- Existing Staging D1 only. Inspect PRAGMA table_info(parking_accuracy_reports)
-- first and apply only if the table exists and archived_at is missing.
-- Skip when the previous admin handler has already added the column.
ALTER TABLE parking_accuracy_reports ADD COLUMN archived_at TEXT;
