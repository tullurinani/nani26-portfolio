CREATE TABLE notes(id INTEGER PRIMARY KEY,record INTEGER REFERENCES records(id),author INTEGER REFERENCES staff(id),body TEXT,at INTEGER);
--> statement-breakpoint
CREATE TABLE receipts(record INTEGER REFERENCES records(id),reader INTEGER REFERENCES staff(id),at INTEGER,PRIMARY KEY(record,reader));
--> statement-breakpoint
CREATE INDEX notes_record ON notes(record);
