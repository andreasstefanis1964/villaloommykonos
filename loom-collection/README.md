# Greece Confidential — Loom Collection
Bilingual Cloudflare Worker preview at https://loom-collection.andreas-8e1.workers.dev
Edit published stays at https://greece-confidential-loom.sanity.studio/ (project o8xljw50, production). Keep slug unchanged. First gallery image is the cover. Room Panda uses the stable property slug with adults=2. The old booking and direct fields are ignored. The Worker reads published content on request with a local snapshot fallback. schema.js mirrors the deployed type.

Use Node 22+ and run node preview.mjs then open http://127.0.0.1:4185/ . Run node build.mjs to generate bundle.mjs. Cloudflare Workers Builds runs node build.mjs, checks the bundle and runs node deploy.mjs for pushes to preview/loom-collection touching loom-collection/*. The deployment updates only the loom-collection Worker script. Credentials are managed in Cloudflare. No credentials are required by the Worker.

The preview uses noindex. No domains have been moved. The four hosts listed in stays.json would redirect their root to the respective detail path on that host with HTTP 302. /collection opens all stays. Before launch choose a collection host, review original paths, canonical links and redirects, confirm booking destinations, legal notices and accommodation registration numbers. Keep the existing Greece Confidential corporate site intact.
