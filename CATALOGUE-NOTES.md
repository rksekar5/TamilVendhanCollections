## What changed

| Area | Result |
|---|---|
| Prices | Devotional “From ₹299” recovered from all three original devotional posters. Clearly identified as a catalogue starting price, not an item-specific final quote. Christmas, everyday and bulk prices remain unconfirmed. |
| Sharing | 1200×630 brand preview, per-design Share button, native sharing with clipboard/manual fallback, direct product links and `?design=` support. |
| Search / names | Descriptive devotional names and relevant tags based on the visible artwork. Search supports Murugan/Muruga, Krishna and the divine-family design through Ganesh/Ganesha aliases. Some ambiguous pictures retain neutral descriptive names; owner should review identities. |
| Duplicate | X5-05 is consolidated under X2-02. Its code remains searchable and its direct link redirects. 89 active designs. |
| Personalisation | Six designs with visible sample names have a Personalisable badge/filter and a separate child-name field. Sample names are removed from product titles and enquiry defaults. Availability/extra charges still require confirmation. |
| Sizing | Everyday cotton shows sizes 20–34 with ages; size 26 is paired with 3–4 years. Chest is labelled flat armpit-to-armpit width. Collection age bands are preserved and differences explained. |
| Mobile | Product imagery appears before the long hero description; popup controls use one column; the enquiry button remains visible outside the scrolling content; card buttons are full-width; floating chat overlap removed. |
| Images | More restrained display sizes and adjusted CSS crops for devotional/everyday previews. Artwork-only devotional previews are labelled. Source quality is not upgraded; no real garment or customer photos were fabricated. |
| Content | One tagline, proper collection names in enquiries, SVG utility icons, lining numerals, clickable bulk links, darker footer text, GSM/Biowash explanations, general care advice and About/order-information section. |
| Search engines | 89 static product pages, crawlable links, canonical metadata, Organization/Product JSON-LD, sitemap, robots and genuine 404 responses. No invented stock, reviews or specific-price Offers were added. |
| Analytics | Remains off. No tracking script was added and the privacy note remains accurate for the shipped package. |

## Business input still needed

Edit `src/catalogue.json` only with owner-confirmed details, then rebuild:

- `pricing.christmas` / `pricing.essentials`: `{"from": 299, "currency": "INR"}` is the shape; **299 here is only an example and must not be copied as an unconfirmed price**. Current values remain null.
- `pricing.bulkTiers`: list of `{"category": "christmas", "quantity": "confirmed quantity band", "price": confirmed_number}`. Decide minimum quantity, whether prices include delivery/tax and whether personalisation costs extra. The bulk table appears only when tiers are supplied.
- `business.location`, `about`, `instagram`, `paymentMethods` (array), `dispatchTime`, `exchangePolicy`, `christmasCutoff`, `printMethod`, `careInstructions`. Null / empty fields are hidden. The About text currently describes the catalogue; it does not invent a founder story or business history.
- Instagram must be the full actual https://instagram.com/... URL.
- Before changing devotional pricing, also update the price FAQ in `src/index.html` so the written answer remains consistent.

The Christmas source charts disagree with the everyday chart: the printed size labels for older ages are inconsistent. The Christmas dropdown therefore retains approximate ages until the owner confirms the correct numbers. Devotional catalogues provide age bands only; no garment measurements were invented. Age gaps need fit guidance, not invented stock sizes.

## Photo brief

Request 800–1000 px or larger originals for each design: a complete front view, print close-up, and actual fabric/colour examples. For devotional items, include the finished print on white and black tees so the print background is unambiguous. Add real customer photos/reviews only with permission. Keep the existing design IDs when replacing assets; remove `crop` for standalone images and retain the original catalogue links.

## Seasonal plan

- Now through Christmas: confirm dispatch capacity and a real delivery cut-off by destination before publishing one.
- Early January: feature a supplied and approved Pongal collection; verify designs, stock and fulfilment details first. No Pongal merchandise is currently claimed on the site.
- Then feature suitable Murugan designs for Thaipusam, with domestic/overseas dispatch guidance. Confirm the campaign dates and destination-specific lead times before scheduling.
- If analytics is enabled later, update the privacy note and verify what the chosen service measures. Do not assume page-view analytics can count WhatsApp enquiries or completed orders.

## Validation performed

- Desktop browser: loaded catalogue, Murugan search, product dialog, readable collection name, price display and clipboard share link.
- Browser frames at 390×844 and 320×640: hero, full-width card buttons, personalisation fields, full-width colour/age dropdowns and enquiry button visible while scrolling the popup. This is viewport testing, not physical iPhone/Safari testing.
- Node tests: every active product page and Product schema; no invented Offers; runtime origin replacement; query and duplicate redirects; unknown route 404s; robots/sitemap; HEAD/POST handling; catalogue integrity; WhatsApp chosen values, defaults, name field, catalogue title, link and encoding. No messages sent.
- Shared image confirmed 1200×630.

Not verified: production cache behavior, WhatsApp crawler caching/preview, physical devices, real stock/prices beyond supplied catalogue evidence, domain availability, owner policies, improved original photo quality.
