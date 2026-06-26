# sawirstudio.com

Landing site for **Sawir Studio** — an AI & automation studio that untangles messy
business operations and sets them running on their own.

One page, no build step, no framework. Just HTML, CSS, and a little JavaScript.

## Run it

Open `index.html` directly in a browser, or serve it so the fonts and graph behave
exactly as in production:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What's here

- `index.html` — the page and all copy
- `styles.css` — design tokens + all styling
- `main.js` — the hero node-graph signature + scroll reveals
- `images/projects/` — case-study screenshots (3 live captures + 5 from the old site's archive)

## The signature

The hero shows a tangle of labels (`email`, `spreadsheet`, `support`, `Slack`…)
that untangles itself into a clean pipeline when the page loads — the value prop,
visualized. It respects `prefers-reduced-motion` (shows the finished state),
re-triggers on hover to highlight a node's connections, and degrades to a static
diagram if JS is off.

## Customize

- **Email / contact:** every CTA points at `mailto:ricardo@sawirstudio.com`.
- **Copy:** all text lives inline in `index.html`.
- **Palette & type:** edit the `:root` tokens at the top of `styles.css`.
- **The graph:** node labels and positions are defined in the `NODES` / `EDGES`
  arrays at the top of `main.js`.
- **Proof:** a "Work" section lists 8 real shipped projects — the three current
  ones (`hob.my.id`, `finance.hob.my.id`, `dbtv.my.id`) plus five from the old
  sawirstudio.com portfolio (PeopleBond HCMS, Kantong Sayur, TaniMilenial,
  Vivaldy Skin Clinic, Astra International), with an "also from the archive"
  line for the rest. Client quotes and outcome metrics can be added later;
  don't fabricate them.

## Deploy

It's static — drop these three files on any host (Netlify, Vercel, Cloudflare
Pages, GitHub Pages, S3). Point the domain `sawirstudio.com` at it.
