CREATE TABLE company(id INTEGER PRIMARY KEY,settings TEXT NOT NULL,rev INTEGER DEFAULT 1);
--> statement-breakpoint
CREATE TABLE staff(id INTEGER PRIMARY KEY,name TEXT NOT NULL,dept TEXT,title TEXT,role TEXT,manager INTEGER REFERENCES staff(id),active INTEGER DEFAULT 1,profile TEXT,keyhash TEXT UNIQUE);
--> statement-breakpoint
CREATE TABLE sessions(hash TEXT PRIMARY KEY,person INTEGER REFERENCES staff(id),expires INTEGER);
--> statement-breakpoint
CREATE TABLE attempts(ip TEXT PRIMARY KEY,n INTEGER,expires INTEGER);
--> statement-breakpoint
CREATE TABLE shifts(person INTEGER REFERENCES staff(id),day TEXT,events TEXT,mode TEXT,PRIMARY KEY(person,day));
--> statement-breakpoint
CREATE TABLE records(id INTEGER PRIMARY KEY,kind TEXT,person INTEGER REFERENCES staff(id),day TEXT,status TEXT,data TEXT,updated INTEGER);
--> statement-breakpoint
CREATE INDEX record_lookup ON records(person,kind,day);
--> statement-breakpoint
CREATE TABLE audit(id INTEGER PRIMARY KEY,actor INTEGER REFERENCES staff(id),action TEXT,ref TEXT,at INTEGER);
--> statement-breakpoint
CREATE TABLE revisions(v INTEGER PRIMARY KEY);
