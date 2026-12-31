# Greece Confidential — Loom Collection
Bilingual Cloudflare Worker preview at https://loom-collection.andreas-8e1.workers.dev
Edit published stays at https://greece-confidential-loom.sanity.studio/ (project o8xljw50, production). Keep slug unchanged. First gallery image is the cover. Booking and direct fields hold the final hotel identifier without extensions or query parameters. The Worker reads published content on request with a local snapshot fallback. schema.js mirrors the deployed type.

Use Node 22+ and run node preview.mjs then open http://127.0.0.1:4185/ . Run node build.mjs to generate bundle.mjs. Deploy this ES module as the entry point of loom-collection using Cloudflare Workers. GitHub is a source snapshot, no automatic deployment. No credentials are required by the Worker.

The preview uses noindex. No domains have been moved. The four hosts listed in stays.json would redirect their root to the respective detail path on that host with HTTP 302. /collection opens all stays. Before launch choose a collection host, review original paths, canonical links and redirects, confirm booking destinations, legal notices and accommodation registration numbers. Keep the existing Greece Confidential corporate site intact.
