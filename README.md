# Bohdan Sydorenko | Senior QA Automation Engineer (SDET)

Personal resume / portfolio website: a single static page, "Aurora Glass" design, with a text-based print stylesheet and an ATS-friendly document structure.

Live: [bsydorenko.github.io](https://bsydorenko.github.io)

Contact: [bhdnsyd@gmail.com](mailto:bhdnsyd@gmail.com)

## Stack

- Plain HTML, CSS and JavaScript. No framework and no build step.
- Google Fonts (Sora, DM Sans)
- GitHub Pages (`.nojekyll`, served as-is)
- JSON-LD `ProfilePage` + `Person` structured data, Open Graph and Twitter cards

## Project structure

- `index.html` - page content, meta tags and structured data.
- `style.css` - design tokens, layout, glass cards, motion and the `@media print` resume layout.
- `app.js` - theme toggle, nav (active pill and smooth scroll), skills marquee, pointer effects.
- `favicon.svg` - site icon.
- `og-image.png` - social sharing banner (1200x630).
- `Bohdan-Sydorenko-Resume.pdf` - downloadable A4 PDF, generated from the print stylesheet.
- `robots.txt`, `sitemap.xml`, `googled73e800cc17541c6.html` - SEO and Search Console files.

## Local development

```bash
npx serve
```

Then open `http://localhost:3000`.

## Regenerating the PDF

The PDF is the page printed with the `@media print` rules (2 A4 pages, plain black text). With the site running locally:

```bash
chrome --headless=new --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf=Bohdan-Sydorenko-Resume.pdf http://localhost:3000/
```

Regenerate it after any content change.

## Features

- Aurora Glass visual direction: dark indigo canvas, drifting aurora light, frosted glass cards, floating pill navigation (bottom dock on phones).
- Scroll-driven reveals, cursor spotlight, tilt and magnetic buttons, skills marquee, and a circular View Transition when switching theme. All of it is progressive enhancement and switches off with `prefers-reduced-motion`.
- Light and dark themes that follow the system until the visitor chooses, with no flash of the wrong theme.
- Single reading column in the DOM, one `h1`, standard section names, plain-text contacts, and lists instead of visual widgets.
- Print stylesheet: "Print -> Save as PDF" gives a clean, text-based, one-column resume.
- Accessible: skip link, visible focus, 44px touch targets, keyboard-friendly navigation.

## License

The code is open-source and reusable as a portfolio template. The text content and personal data are not licensed for reuse.
