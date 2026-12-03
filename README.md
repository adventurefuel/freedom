# Freedom Ministries — welcome2freedom.com

Static site for Freedom Ministries (Garden City, MI). Built and hosted by Adventure Fuel.

- `index.html`: homepage (welcome, what to expect, service times, pastor, resources teaser, prayer and visit forms)
- `resources/index.html`: Freedom Family Resources directory (search and category filters)
- `css/site.css`, `js/site.js`: shared styles and behavior
- `js/config.js`: Supabase URL and publishable key for the forms. While empty, the forms open an email to freedom.ministries4you@gmail.com.
- `supabase/schema.sql`: tables for prayer and visit requests (insert-only for the public key)

## Hosting

Render static site. No build step; publish path is the repo root. Every push to `main` deploys.

## To do

- Create the `freedom-ministries` Supabase project, run `supabase/schema.sql`, put the URL and key in `js/config.js`.
- Point welcome2freedom.com at Render (moving off Squarespace), then regenerate the QR code in `img/fm-resources-qr.svg` to `https://www.welcome2freedom.com/resources/`.
