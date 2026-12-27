CREATE TABLE IF NOT EXISTS otp_preflight_quota (ip_hash TEXT NOT NULL,email_hash TEXT NOT NULL,created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS otp_preflight_ip_time ON otp_preflight_quota(ip_hash,created_at);
CREATE INDEX IF NOT EXISTS otp_preflight_email_time ON otp_preflight_quota(email_hash,created_at);
CREATE INDEX IF NOT EXISTS otp_preflight_expiry ON otp_preflight_quota(created_at);
