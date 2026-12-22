-- One row per combination in a five-minute UTC bucket. No unbounded input fields.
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
