# Freedom Ministries — welcome2freedom.com

Static site for Freedom Ministries (Garden City, MI). Built and hosted by Adventure Fuel.

- `index.html`: homepage (welcome, what to expect, service times, pastor, resources teaser, prayer and visit forms)
- `resources/index.html`: Freedom Family Resources directory (search and category filters)
- `about/`, `groups/`, `give/`, `contact/`: inner pages (rebuilt from the old Squarespace site)
- Online giving: paste the link into `giveUrl` in `js/config.js`
- `css/site.css`, `js/site.js`: shared styles and behavior
- `js/config.js`: Supabase URL and publishable key for the forms. While empty, the forms open an email to freedom.ministries4you@gmail.com.
- `supabase/schema.sql`: tables for prayer and visit requests (insert-only for the public key)

## Hosting

Render static site (service `freedom-ministries`). No build step; publish path is the repo root. Every push to `main` deploys.

## To do

- Create the `freedom-ministries` Supabase project, run `supabase/schema.sql`, put the URL and key in `js/config.js`.
- welcome2freedom.com points at Render (DNS on GoDaddy/NS1). The QR code in `img/fm-resources-qr.svg` goes to https://www.welcome2freedom.com/resources/.
