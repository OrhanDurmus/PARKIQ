CREATE TABLE IF NOT EXISTS parking_shield_receipts(
 operation_id TEXT PRIMARY KEY NOT NULL,
 fingerprint TEXT NOT NULL CHECK(length(fingerprint)=64),
 audit_id INTEGER NOT NULL UNIQUE REFERENCES parking_report_review_audit(id)
);
