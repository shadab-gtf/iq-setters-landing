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
| `thank-you.html` | Confirmation page shown after a demo request is sent |
| `styles.css` | Design tokens, components and breakpoints |
| `script.js` | Feature tabs, mobile menu, demo form and timed popup |
| `motion.js` | Chart, counters, live map, voice wave and testimonial carousel |
| `scroll.js` | Smooth scrolling, text reveals and scroll animations. Loads GSAP and Lenis after the page is ready |
| `assets/vendor/` | Self-hosted libraries: Embla Carousel 8.6.0 (MIT), Lenis 1.3.32 (MIT), GSAP 3.15.1 with ScrollTrigger and SplitText (GSAP standard licence, free) |
| `assets/fonts/` | Self-hosted Plus Jakarta Sans and Figtree |
| `assets/team/` | Photos used in the product previews |
| `assets/customers/` | Testimonial avatars |

## Before going live

- Set `FORM_ENDPOINT` in `script.js` to the URL that receives demo requests. Until then, submitting on localhost opens `thank-you.html` as a preview, and on a live domain visitors are asked to call instead.
- The popup delay is `POPUP_DELAY` in `script.js`. The popup copies the contact form, so change fields only in `index.html`.
- The last four testimonials (Karan, Pooja, Imran, Sneha) are sample copy. Replace them with real customer quotes.
- Confirm the testimonials and result figures, and replace the illustrated avatars with real customer photos.
- Add the canonical URL and social share image once the domain is known.

## Credits

Icons: Lucide (ISC) and Simple Icons (CC0). Fonts: SIL Open Font License. Team photos: Unsplash.
