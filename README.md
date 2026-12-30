# David-Ioan Munteanu

A static Astro holding page. The profile, icon links and status are in `src/pages/index.astro`. The downloadable CV is `src/media/cv.pdf`.

Run `npm ci` and `npm run dev` for local development. Run `npm run build` for the offline page in `dist/index.html`. The images, CV, script and font are embedded. Include the Source Sans 3 license from `dist/fonts` when distributing the site.

Run `npm test` to build and check the page with Chrome. Set `CHROME_PATH` to use another Chromium executable.

Cloudflare Workers builds and deploys `./dist` via `wrangler.jsonc` (`npx wrangler deploy`).
