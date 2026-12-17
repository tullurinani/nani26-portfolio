# SST People | Demo operations guide

[Main portal](https://nani26.shop/sst/) · [Independent portal and API host](https://sst-people.safegrackle5.chatgpt.site/) · [Development branch](https://github.com/tullurinani/nani26-portfolio/tree/feature/sst-people)

The company logo comes from the supplied SecureSpunk image. The interface uses a system font, a green and teal palette and original illustrations. This environment is for fictional records. Never enter actual HR, salary, medical, contact or identity data. The organization has not verified the example shift, policies, holidays or payroll calculations.

## Walkthrough

1. Use the access key for the relevant fictional user from the private handover file. Open different browser profiles to compare roles. The employee Anika Sen reports to Ishaan Das and then Rohan Iyer. Kavya Reddy handles HR. Sara Ali handles payroll. Aditi Shah administers the demo. Refresh to see other sessions' changes. Sign out revokes all sessions belonging to that account.
2. **Employee.** Choose a work mode and check in. Start and end breaks individually. Check out after resuming. The shift closes for the day. For missed punches request regularization with IST times and a reason. Approval replaces the day's punches with one continuous interval, so do not use this for split shifts. Leave shows annual sample quotas. Choose working days in this calendar year. Cancel pending or future approved leave from the list. For remote work request Remote leave and use Remote on check-in.
3. **Weekend work.** Request comp off for an unused weekend or holiday. A supervisor authorizes work. Record and close the shift. HR reviews again after verifying hours. The minimum scales by credit fraction. Apply under Leave using Comp off. Credit expires on the date shown. Default maximum is five days.
4. **Work updates.** Enter a project, hours, progress and blockers. Save a draft or submit. Use Copy update for Teams. No external messages are sent. Open records for comments. Use Helpdesk for a ticket and check the inbox for responses. Mark read acknowledges individual changes.
5. **Manager or lead.** Open My team and Approvals. Check the request in Open, then Review. Reject with a reason or approve. HR can require a second leave review. Approvers cannot review their own requests. Use Performance for goals and assessments and comments for follow-up. Managers can see their reporting subtree. Staff directory and org chart expose basic workplace information to all signed-in roles.
6. **HR.** Directory → Add employee generates a one-time display of a reusable key. Deliver it privately. Edit a profile to assign a manager, change department or disable access. Saving revokes that employee's sessions. Founder can replace another user's key. Never lose the founder key. Settings controls company name, ID prefix, shift, weekly offs, grace, break guidance, daily target, leave quotas and comp-off caps. Use comma-separated name:days pairs with no space after commas. Quotas and shift changes affect calculated history. Published holidays can be withdrawn and re-entered. Export the calendar as ICS. Add one Lifecycle task per checklist item and mark it complete. Manage assets by assignment and return. Use Notices with an optional department and publication day.
7. **Finance.** Select Payroll and a new month per person. Enter sample earnings, deductions and any LOP amount manually. Net equals earnings less all deductions. Approve, then lock to prevent attendance changes in that month. No payment rails, statutory engine or automatic LOP. Employee payslips appear after approval. Open a record and use Print / PDF to save it. Use Reports for search by employee or department text, date bounds, CSV, Excel XML and browser print. Export files may contain sensitive demo information.
8. **Documents.** Upload a fictional TXT, PDF or PNG up to 1 MiB. Private downloads require the owner or HR. Sample joining letters are generated at download. Other documents are stored in R2. Keep all keys off public sites. Revoking an account cannot recall files already downloaded.

## Deployment and ownership

GitHub Pages serves the standalone index under sst on main. The frontend uses HTML, CSS and JavaScript with fragment navigation such as /sst/#Leave. Direct arbitrary subpaths are unsupported. No DNS or root routing changes. The recovery branch backup/pre-sst-20261217 preserves the original website. Revert only the SST commits to remove the portal. Do not reset unrelated work.

The separate Sites project SST People in the owner's ChatGPT account runs a Cloudflare Worker with D1 and private R2. The worker hosts the same UI and handles POST /api. Only the two deployed web origins receive cross-origin access. The data region, provider retention, hard limits, costs and service guarantees are unverified. No paid plan, upgrade or new external account was purchased. Railway refused another free resource. Its existing services were unchanged. No Supabase, SMTP, Entra, payroll provider or direct Cloudflare credentials are configured. Manage the project and inspect tables using the owner's authenticated Sites database tools. Never publish a raw database interface.

## Storage and relationships

One organization per database. SQL keys and indexes are in the ordered drizzle migrations. Organization settings and module-specific attributes use JSON. Access is enforced by Worker code rather than database policies.

```mermaid
erDiagram
    staff o|--o{ staff : supervises
    staff ||--o{ sessions : authenticates
    staff ||--o{ shifts : punches
    staff ||--o{ records : owns
    staff ||--o{ audit : acts
    staff ||--o{ notes : comments
    staff ||--o{ receipts : reads
    records ||--o{ notes : has
    records ||--o{ receipts : tracks
    company ||..o{ revisions : serializes
    attempts {
        text ip PK
        integer expires
    }
```

| Store | Contents |
| --- | --- |
| company, revisions | Single settings row and optimistic write guards. Concurrent users may need to refresh and retry. |
| staff | Profile, role, manager, active flag and digest of random demo key |
| sessions, attempts | Hashed bearer sessions expiring in eight hours and IP digest rate counters |
| shifts | One employee and day with ordered server timestamps and mode |
| records | Leave, corrections, comp credits, daily updates, payroll, holidays, notices, tickets, performance, lifecycle, assets and private object references |
| notes, receipts | Review and discussion history and read timestamps |
| audit | Actor, action, reference and timestamp. UI displays latest 150 entries by scope. |
| BUCKET | Random object names and base64 content for uploaded documents |

## Maintenance and recovery

The executable backend source, migration files, tests and build commands belong to the Sites checkout. The GitHub mirror under sst/backend is for review. Copy sst/index.html to the Site root and the corresponding backend files into the checkout, keeping the project manifest and platform scripts. Use Node 24, run node test.mjs, bash scripts/build.sh, then node scripts/validate-artifact.mjs. Publish the Worker through Sites before fast-forwarding the portfolio branch. Apply additive migrations only. The build appends the frontend to the Worker. Replace the embedded logo data URL and CSS variables in index.html to rebrand. Adjust API host and origin allowlist together for migrations.

For a company migration provision a separate company-owned stack. Set up an identity provider and encrypted storage, recreate the schema with migrations, then configure verified policies and provision new users. Never copy demo keys or sample records into production. For demo recovery obtain a consistent D1 export and matching R2 object copies via authorized provider access, encrypt them separately from code, record checksums, and verify restoration on an isolated database and bucket before cutover. Revoke sessions, rotate keys and verify counts, attachments and access boundaries. If provider export is unavailable, request it before migration. CSV reports omit credentials, files and some history and cannot restore the database. No scheduled backup or restore drill was configured. Code rollback does not undo database changes.

## Verification and remaining work

- [x] Portfolio regression suite, 6 Python and 20 Node checks. Public HTTPS on root, /amulya/ and /sst/. Browser sign-in page verified.
- [x] Local API integration checks with Node SQLite, covering six role categories, punch order, leave review and cancellation, comp-off, corrections, staff changes, file access, comments, logout and rejected operations.
- [x] Hosted role login, punch sequence, duplicate rejection, leave approval and reversal, R2 round trip and cross-user denial. Test records remain in the fictional dataset.
- [ ] Full interactive desktop and mobile regression, export fidelity, accessibility, date boundaries, concurrent load, 500-user performance, dependency and penetration testing.
- [ ] Production identity provider, email verification, invitations, MFA, password recovery, secure cookie isolation, stronger CSP, scoped rate limiting, access reviews and independent security review. Demo session tokens live in tab session storage. Other scripts on the portfolio origin are part of the trust boundary.
- [ ] Automated accrual, carry-forward, encashment, probation rules, delegation, bulk operations, file attachments to requests, payroll integrations, fully versioned documents, malware scanning, signed URLs, email delivery, notification scheduling and retention enforcement.
- [ ] Detailed employee self-service, bulk CSV import, dedicated project timesheets, editable drafts, detailed performance cycles, payroll revisions, asset maintenance, ticket routing and multi-step exit processes. Current modules provide simpler record-based workflows.
- [ ] Pagination, normalized production schema, database row policies, multi-tenant isolation, provider region and cost review, tested disaster recovery and company privacy approval. No surveillance or real salary processing.
