-- Fixed categories. The m1/ client prefix marks one-minute UTC buckets with a 24h lifetime.
CREATE TABLE IF NOT EXISTS counts (
  bucket INTEGER NOT NULL,
  surface TEXT NOT NULL,
  action TEXT NOT NULL,
  verb TEXT NOT NULL,
  client TEXT NOT NULL,
  status INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (bucket, surface, action, verb, client, status)
) WITHOUT ROWID;
