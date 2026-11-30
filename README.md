# Nithin Kumar — 3D Portfolio

A static, no-build portfolio: a Three.js WebGL scene (shader orb, particle galaxy, bloom), GSAP ScrollTrigger animations, and Lenis smooth scrolling.

## Run locally

The 3D scene loads as an ES module, so the page must be served over HTTP. Opening `index.html` directly from disk won't work.

```bash
npx serve .
# or use the VS Code "Live Server" extension
```

## Deploy

Upload the folder as-is to Vercel, Netlify, GitHub Pages or any static host. No build step or config is needed.

## Edit content

All text, links and lists live in **`js/data.js`**: projects, internships, certifications, publications, achievements, services and skills. The page renders from that file. The hero and About copy are in `index.html`.

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `css/style.css` | All styles and responsive rules |
| `js/data.js` | Portfolio content |
| `js/main.js` | Rendering, scroll animations, tilt, skill sphere, chatbot, contact form |
| `js/scene.js` | WebGL background |
| `assets/img`, `assets/docs` | Photos, certificate images and PDFs (including `resume.pdf`) |

## Notes

- The contact form opens the visitor's email app with the message filled in. It needs no backend or API keys.
- Low-power devices automatically get fewer particles and no bloom.
- `prefers-reduced-motion` is respected.
