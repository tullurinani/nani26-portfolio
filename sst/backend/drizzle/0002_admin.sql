CREATE TABLE changes(id INTEGER PRIMARY KEY, actor INTEGER NOT NULL REFERENCES staff(id), target TEXT NOT NULL, reason TEXT NOT NULL, before_json TEXT NOT NULL, at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX changes_by_target ON changes(target,at);
