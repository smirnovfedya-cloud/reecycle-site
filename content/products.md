# Updating the product catalogue

Edit `content/products.json`. It supplies the catalogue cards, category filters, product pages, related products, enquiry choices, SEO metadata and sitemap entries.

Each product needs a permanent `slug`, `name`, `category`, `summary`, `description`, `useCase` heading, `image`, `imageAlt`, `specs`, `minimumOrder`, `seoTitle` and `seoDescription`. Category IDs must match `categories`. Keep prices on request unless a separately approved pricing feature is added. Use `On request` for an unconfirmed minimum order; do not substitute a guessed number.

Place compressed product images in `public/assets/products/`, then reference them as `products/filename.webp`. Use catalogue imagery as product references, without presenting it as photographs of a completed client job. Keep private source records outside the repository.

For a new product, copy a data entry, choose a unique slug beginning `recycled-plastic-`, add its image and write product-specific copy. Keep an existing product's slug when changing its name. A public URL change needs a separate redirect decision.

Run `npm run build:pages` and `npm test`. The build generates `static-site/<slug>/index.html`, pre-renders the full React page and updates the sitemap. It removes previously generated product shells for entries deleted from the catalogue. Review generated shell changes with the data changes; never commit `pages-dist/`.

The shared product benefits and enquiry form live in `app/ProductCatalog.tsx`. The form opens a pre-filled WhatsApp draft for the visitor to review and send; it does not store a lead or send an email. Without JavaScript, direct contact links remain available. The Product Ideas concept is not rendered; a separate pilot is required before adding it to the page.

Portfolio projects live in `content/product-cases.json`. Each entry supplies one gallery slide and its own pre-rendered case page, metadata and sitemap URL. Use a permanent `project-` slug, verified project details and actual project photography. Keep evidence records and commercial documents outside the repository. `relatedProduct` must match a catalogue slug. The gallery supports native scrolling and anchor links without JavaScript; buttons and arrow keys enhance navigation after hydration.

`app/ProductProcess.tsx` contains an illustrative conference gift-set brief, design options and a finished-product concept. The example budget of AED 30 is part of the visitor's fictional brief, not an advertised price or a confirmed quote. The three generated images in `public/assets/process/` are illustrations, not client case photography. Keep them separate from portfolio evidence. All three frames and the message ship in HTML; a no-script fallback displays the frames in sequence. Rotation runs only while the section is visible, with an icon pause control, manual stage selection and respect for reduced-motion preferences.

Validate the relevant desktop and mobile views before any separately authorised release.
