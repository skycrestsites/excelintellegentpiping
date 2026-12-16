# Excel Loading — Intelligent Piping Division

A hand-coded static rebuild of the Squarespace site at excelintelligentpiping.com. It keeps the same pages, URLs, copy, images, fonts and colours.

## Run it locally

```bash
npm run dev        # builds, then serves at http://localhost:8080
```

Or run `node build.mjs` and serve the folder with any static server. Pages use clean folder URLs (`/about/`), so open them through a server, not by double-clicking the files.

## Editing

| What | Where |
| --- | --- |
| Header, nav, mobile menu | `_src/partials/header.html` |
| Footer | `_src/partials/footer.html` |
| Shared sections (icon band, "Have a Question?", social strip, hero video) | `_src/partials/*.html` |
| Page content | `_src/pages/<page>.html` |
| Page titles and meta descriptions | `pages` array in `build.mjs` |
| Styles and design tokens | `assets/css/styles.css` (the `:root` variables at the top) |
| Menu, hero text fitting, video, forms | `assets/js/main.js` |

After you edit anything in `_src/` or `build.mjs`, run `node build.mjs`. It regenerates `index.html`, `<page>/index.html`, `sitemap.xml` and `robots.txt`. Never edit the generated HTML files directly, because the next build overwrites them.

## Before going live

1. **Connect the forms.** Set `FORM_ENDPOINT` at the top of `assets/js/main.js` to a form backend (Formspree, Basin, Getform, or your own API). Until you do, the Send button opens the visitor's email app with the message already filled in, addressed to info@excelloading.com.
2. Deploy the whole folder to any static host (Netlify, Vercel, Cloudflare Pages, S3 and so on). The `_src/`, `build.mjs` and `package.json` files can stay. They are harmless.

## Design reference (measured from the original)

- **Fonts:** Anton for headings (uppercase). Montserrat for body text (16px, line-height 1.5). Buttons use Montserrat 800 italic in uppercase.
- **Colours:** green `#5ca60c`, active-nav green `#0ca623`, dark olive `#1d231c`, beige `#e1dfd9`
- **Header:** fixed, white at 85% opacity with a 6px blur, and a green glow shadow
- **Hero:** welding video at 40% opacity over dark olive (desktop only; mobile shows a still image). Each headline line is scaled to fill its column. The first line has an animated green/white shimmer that loops every 7 seconds.
- **Dividers:** the hero and the icon band have a bottom edge that slopes up 1vw from left to right
- **Overlays:** icon band and social strip use 90% green, "Who We Serve" uses 75% dark, "Have a Question?" uses 90% beige
- **Layout:** a 24-column grid with 4vw side padding, the same as Squarespace's fluid engine
