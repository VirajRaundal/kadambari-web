-- Run once in Cloudflare Dashboard → D1 → your database → Console
-- Stores only daily aggregate counts: no IPs, no cookies, no user IDs.
CREATE TABLE IF NOT EXISTS stats (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Unknown',
  region TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, event, country, region)
);
