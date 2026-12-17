# SST People · Company workspace

[Open workspace](https://nani26.shop/sst/) · [Direct application](https://sst-workspace.safegrackle5.chatgpt.site/) · [Separate fictional demo](https://sst-people.safegrackle5.chatgpt.site/)

## Owner setup

Use the company key in the owner's private saved files. The previous demo keys work exclusively on the demo. The new D1 database starts with a single Workspace Owner and zero employee records beyond that administrator. No demo data is imported. For now use approved test data only.

1. Open **Admin centre → My profile**. Set the administrator's name, employee code, contact information and department. Your own admin role and enabled status are protected.
2. Open **Edit company**. Set the company name, contact, address, primary button colour, shift, grace minutes, breaks, weekly offs (0 is Sunday), quota defaults, second review option and compensatory time rules. These are starting values requiring HR review. Enter annual quotas as Casual:12,Sick:10,Earned:15 with commas. Policy changes can affect historical calculations.
3. Use **Add employee** to create reporting managers first, then team leads and employees. Enter an optional unique employee code or leave it blank for automatic assignment. Assign a role and manager. Individual quota overrides replace the entire annual list. Save the generated login key immediately and deliver it privately. Reset key in Directory if lost. Do not share the owner key. Edit an employee to disable login or change their role. Their sessions will end. Reassign reports before disabling a supervisor.
4. Open a module from Admin centre. Choose Edit on an unlocked row, review the existing values, enter a reason and save. Refresh if someone else has updated the database. Archive removes the row from current results and keeps the history. Review previous values in Admin centre → Change history. The latest 200 changes are displayed. Audit events are read-only.
5. Use **Attendance → Add / correct shift** for missed shifts or Correct on an existing row. Enter complete IST punch pairs such as 11:00,13:30,14:30,20:00. This closes the selected shift. Employees use Check in, Break, Resume and Check out. Managers review outstanding requests in Approvals. Use refresh to see work from other accounts.
6. Editing leave, timesheets, payroll or request data restarts review. Reviewers cannot approve their own requests. Earned comp-off credits and approved regularizations are protected. Correct actual attendance separately. Payroll locks protect financial rows and attendance. Document edits change metadata. To replace the content upload a new file and archive the previous one. No permanent deletion or automated payments.
7. Use Reports for CSV, Excel XML and print/PDF. Treat reports as confidential. Sign out revokes all sessions for the login. Access keys are high-entropy bearer credentials. A user must protect their copy.

## Architecture and operation

The portfolio serves sst/index.html from GitHub Pages with hash navigation. The separately deployed Cloudflare Worker handles JSON POST /api, D1 relational storage and private R2 file content. The worker also serves a standalone copy. The source lives in the SST People Company workspace Site. The portfolio repository mirrors its service under sst/backend. No keys are in source.

D1 staff holds profiles, manager references and role assignments. Sessions and attempts track hashed tokens and IP rate limits. Shifts holds attendance pairs. Records holds module data and approval states. Notes and receipts link to records and staff. Company and revisions coordinate policy and write transactions. Audit and changes preserve actor history and previous values. Files use opaque bucket paths. Both D1 and R2 are distinct from the demo.

Run node test.mjs with Node 24 from the Site checkout. To test the GitHub mirror, copy the sibling index.html into an isolated copy of the backend directory. Site build uses bash scripts/build.sh and node scripts/validate-artifact.mjs with the original .openai manifest. Keep the Site ID and storage bindings. Apply additive migrations, publish the service first, then update the portfolio branch. Backup branch backup/sst-demo-v2 preserves the old portal. Code rollback does not restore records.

## Before actual staff use

This is a restricted pilot. There is no independent production sign-off. Use a company-controlled origin and identity provider with MFA and secure session handling. Current tab session storage shares the portfolio trust boundary. Verify access and recovery, retention of prior values, payroll and leave policies, privacy, file scanning, backups, data region and hosting costs. Test a consistent encrypted database and object backup and an isolated restore before migration. No automatic backups or recovery tests were configured. Do not use this system to process real payroll. No automatic leave accrual or statutory tax calculations. Manual administrator review is required. The original company logo is embedded, and is not an editable image field.

Local tests exercise API permissions and record updates and simulate UI rendering. They do not replace interactive mobile, browser, concurrency and security testing.
