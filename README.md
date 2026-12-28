# IQ Setters landing page

Static landing page for IQ Setters, a CRM for real estate lead management and field teams. Plain HTML, CSS and JavaScript with no build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Structure

| Path | Contents |
| --- | --- |
| `index.html` | Page markup and the inline SVG icon sprite |
| `styles.css` | Design tokens, components and breakpoints |
| `script.js` | Feature tabs, mobile menu and demo form |
| `assets/fonts/` | Self-hosted Plus Jakarta Sans and Figtree |
| `assets/team/` | Photos used in the product previews |
| `assets/customers/` | Testimonial avatars |

## Before going live

- The demo form is not connected to a backend yet. The submit handler is at the end of `script.js`.
- Confirm the testimonials and result figures, and replace the illustrated avatars with real customer photos.
- Add the canonical URL and social share image once the domain is known.

## Credits

Icons: Lucide (ISC) and Simple Icons (CC0). Fonts: SIL Open Font License. Team photos: Unsplash.
