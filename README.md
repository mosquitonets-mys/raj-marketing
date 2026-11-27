# Raj Marketing Mysore — Website Foundation

A responsive, static website foundation for Raj Marketing Mysore.

## Included
- Home, About, Products, Gallery, FAQ, Contact and Estimate pages
- Shared header/footer components
- Responsive white-first design with blue accents
- Product catalogue data for eight mosquito-net categories
- Working client-side measurement calculator (no prices are fabricated)
- Enquiry form validation and WhatsApp handoff when a number is configured

## Run locally
Because shared components are loaded with `fetch()`, do not open `index.html` directly using `file://`.

From this directory run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Configure business contact
Edit `assets/js/config.js`. Replace `TODO_CONFIRM_WHATSAPP` with the business WhatsApp number in international digits-only format, e.g. `91XXXXXXXXXX`. Until configured, WhatsApp buttons show a clear setup message.

## Configure pricing
Edit `assets/js/config.js` and add confirmed prices under `pricing`. The calculator deliberately refuses to calculate a selling amount if a rate is missing. No price is assumed.

## Images
Replace the SVG placeholders in `assets/images/` with genuine Raj Marketing product photographs. Keep filenames or update `assets/js/products.js`.

## Deployment
Upload the complete contents of this folder to the document root of your hosting account. If deploying under a repository subpath (GitHub Pages project site), set `window.RM_BASE_PATH` in `assets/js/config.js` to the repository path, such as `/raj-marketing`.

## Important
This is the Stage 1 frontend foundation. It does not yet include Firebase, authentication, database persistence, admin CRM or dealer/customer portals. Do not treat the enquiry form as a database-backed form. It opens WhatsApp after validation when a WhatsApp number is configured.
