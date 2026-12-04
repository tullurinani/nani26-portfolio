# NANI26 Portfolio

Personal portfolio of Nani Tulluri — Trainee Software Engineer focused on Identity and Access Management, Saviynt, SailPoint, Java, SQL and application integrations.

**Live website:** https://nani26.shop/

## Website sections

- **About:** professional introduction and education.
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

## JSON API practice

Use the live [JSON API Lab](https://json-api-lab-production.up.railway.app/) with the [Postman collection and exercises](projects/json-api-lab/README.md).

## Run locally

Use Node.js 22.12 or newer. Run `npm ci` followed by `npm run dev` to serve the React source. Run `npm run build` and `npm test` before pushing. GitHub Pages serves the root HTML and the committed production bundles in `assets/build/`. Include updated bundles alongside source changes.

The application is in `ui/`. Its 3D scene loads on demand, and the note search ranks the 14 notes locally. The contact form opens the visitor’s email client. Project source and independent demos are in `projects/`.

## Updating content

Edit the relevant section in index.html. To update the learning notes, edit the learningNotes array in assets/js/app.js. Contact details are configured near the top of that file and are also shown in the homepage markup as fallback links.

This is a static portfolio hosted with GitHub Pages. It does not include a server-side admin system or a shared content database.
