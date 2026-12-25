CREATE TABLE IF NOT EXISTS community_report_quota (account_hash TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS community_report_quota_account_time ON community_report_quota(account_hash,created_at);
CREATE INDEX IF NOT EXISTS community_report_quota_expiry ON community_report_quota(created_at);
