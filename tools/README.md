# Publishing Sourmimosa
GitHub Pages serves the generated HTML directly from the root of main. The published index.html is generated. Change tools/layout.txt for the shell, app.js for renderers and interactions, and the JSON source files for the archive. Preserve existing story identifiers and redirect any renamed pages.

After changing the portfolio, stories, landing pages, shared template or guide data, run the build at the repository root with Node 22+, Playwright 1.62.1 and Chromium installed.

    node tools/build.cjs

Set CHROME_BIN for a local Chromium executable if needed. OUTPUT can point to a fresh staging directory for preview. It also writes audit.json there for testing. Do not publish audit.json. The renderer runs only against local data. Preview with a local static server at the root. Review the diff and commit generated HTML, assets and sitemap together. The build leaves old files intact so check removed URLs and provide redirects before retiring them.

For future Journal features, publish each new article as journal/slug/index.html with a unique canonical URL, title, description, contextual links, sharing image, truthful author and date, and Article JSON-LD. Link it from the journal index and the homepage. The build includes existing Journal pages in the sitemap. Do not include draft pages in the published directory. Keep analytics behind site-metrics.js consent.

Check old /# links, direct links, search and filtering, mobile navigation, cookie preferences and Search Console after publication.

## The Journal

Keep articles in tools/journal.json, with their original publication dates, precise story keys, primary reference links and an image approved for the named location. The Journal index leads with the newest publication date, preserving the source order for ties. Three large cards follow the lead, then the remaining articles appear as thumbnail rows. The homepage still features the first three entries in the source. Reuse an existing category for the same topic. The index builds its tag menu and search terms from the article data and linked places. Check /journal/?sort=group and /journal/?tag=Itinerary after rebuilding. The index uses journal-index.css and journal-index.js. Update the matching version strings in tools/journal.cjs when these assets change. The renderer in tools/journal.cjs writes the index, individual articles, the homepage shelf and sitemap entries in the same build as the rest of the site. Check global navigation and current main before committing. Avoid duplicate articles by checking existing slugs and topics.

The full build updates “Featured in The Journal” on property pages using each article’s section and film keys. For a Journal-only update, run `node tools/story-features.cjs` at the site root after generating the articles. Include the changed story pages with the Journal changes. Use the complete published article list and check the reciprocal links.

For photography, leave a story without a lead when no original is strong enough. Prefer sharp full-size carousel or review photos. Inspect at reading size and avoid video screenshots, text overlays, low-resolution previews or a generic shot of a neighbouring venue. A distinctive dish is a good lead for a restaurant.
