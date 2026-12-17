# NANI26 Portfolio

Personal portfolio of Nani Tulluri — Trainee Software Engineer focused on Identity and Access Management, Saviynt, SailPoint, Java, SQL and application integrations.

**Live website:** https://nani26.shop/

## Website sections

- **About:** professional introduction and education.
- **IAM lab** follows a fictional employee through twelve decisions. Try allowing competing payment roles, then block the conflict.
- **Experience:** current Trainee Software Engineer role and IAM learning focus.
- **Skills:** IAM / IGA, Java, integration, database and development tools.
- **Projects:** academic projects and hands-on IAM labs.
- **Learning notes:** short, visitor-readable explainers on IAM and integration concepts.
- **Contact:** working email, phone, WhatsApp, LinkedIn and GitHub links.


## Learning library

The [IAM & Software Engineering Learning Library](docs/learning/README.md) contains study notes and practice exercises covering:

- IGA lifecycle, identity/account/entitlement concepts, access requests, certifications and SoD.
- Saviynt identity data flow, rule-engineering concepts, application onboarding and analytics.
- SailPoint IdentityIQ onboarding, Active Directory / LDAP, Java collections, JDBC, REST APIs and SQL.

These are learning resources, not claims of vendor certification or production implementation. Product-specific behaviour should be checked against the relevant version's official documentation.

## Run locally

Use Node.js 22.12 or newer. Run `npm ci` followed by `npm run dev` to serve the React source. Run `npm run build` and `npm test` before pushing. GitHub Pages serves the root HTML and the committed production bundles in `assets/build/`. Include updated bundles alongside source changes.

The application is in `ui/`. Its 3D scene loads on demand, and the note search ranks the 14 notes locally. The contact form opens the visitor’s email client. Project source and independent demos are in `projects/`.

## Updating content

Edit the React components in `ui/`. The contact profile and navigation live in `ui/main.jsx`, projects in `ui/Projects.jsx`, and learning content in `ui/notes-data.js`. Keep the fallback links in `index.html` aligned with the app.

After building, run `python -m http.server 8000` from the repository root and open [the responsive checks](http://localhost:8000/tests/responsive.html). Select each page and run the checks. Repeat with **Double text size in preview** to catch clipped controls inside the simulator and project cards. Use the viewport buttons to inspect menus, dialogs and long text. Check light and dark themes and keyboard navigation separately.

This is a static portfolio hosted with GitHub Pages. It does not include a server-side admin system or a shared content database.

## Testing visitor features

The default palette is dark. A saved light preference takes precedence. Audio cues start disabled each visit. Use the numbered controls at `/#atlas` to jump between decisions. The browser tests check that the public page never requests the optional personal gallery. A static site cannot restrict access to deployed media with a client-side prompt. Keep confidential data out of the published tree.

- Open [the JML note](https://nani26.shop/#notes/jml) directly and close it to return to the notes section. Use **Copy note link** to share a note without query parameters. When adding notes, keep existing IDs and bookmarks aligned in `ui/notes-data.js` and `ui/NoteLinks.js`.
- Use **Ctrl+K** or **Cmd+K** to find a project by technology. Try `resume` to find the PDF.
- **Download JSON** saves the finished simulator example locally. **Copy email draft** puts the visitor’s message on their clipboard. Neither contact action sends a message by itself.
- On a desktop with WebGL 2, open the Network panel and reload the homepage. The Three.js files should first appear after **Play 3D**. Select **Stop 3D** to return to the static diagram. With reduced motion enabled, check that the portrait appears without a play control.

## Keyboard and reading checks

- Search the notes for `#JDBC`. Open the first match, step through the filtered notes with **Next note**, then press Escape. Focus should return to the row you opened and the filter should remain.
- In the command palette, press Up to reach the final result and Down to return to the search field. Type a different query and confirm the first visible result matches the action Enter runs.
- With JavaScript disabled, reload the homepage. Check that each project has a fallback link and that the résumé downloads. The fallback currently includes three project overviews and two IAM lab notes. The driver project overview links to the live demo, which requires JavaScript.

## Verification before publishing

Build before running the suite after source changes. The release tests compare the two cache keys in `index.html` with the generated files and check module imports from the entry point. If they fail, rebuild and review the output before committing. A successful hash check alone cannot detect unbuilt source changes.

- Run `npm test` with Python 3 and Node.js 22.12 or newer. The tests resolve local links, check sitemap pages and exercise note search and the demo with simulated camera streams. No hardware or model downloads are required.
- After the production build, run `npm run test:browser`. Set `CHROME_PATH` to the absolute path of a local Chrome or Chromium executable, or install the bundled browser with `npx playwright-core install chromium`. The test serves files from the checkout inside Chromium, blocks external requests and uses synthetic contact fields. It opens each note and architecture dialog and tests mobile keyboard navigation without sending email.
- For React or bundled CSS changes, build with `npm run build` and review the generated files in `assets/build/`. The postbuild script hashes each entry file and updates its version in `index.html` automatically. It also regenerates `amulya/index.html` with the same asset versions, root-relative resolution, no indexing and no analytics. Include both HTML files and any new hashed JavaScript and CSS chunks in the release. Commit the updated HTML with the bundles. Keep old imports working until the new assets are available.
- The project overviews, demo and error page are served directly from the repository. Test those files with the static server. Check the site after publishing, including a direct visit to a project URL and a return to the homepage.
