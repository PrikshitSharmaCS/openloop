# OpenLoop storefront preview

The frontend uses six sample products and a browser-local guest session. Use fictional contact details. No payments, messages or shipments leave the browser. See the [backend plan](backend-flow.md) for the proposed transition to Medusa.

## Run and check

Use Node 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

The production script uses Webpack because the original workspace had a Turbopack cache write failure. For local development run `npm run dev`. To exercise the running site, install Python Playwright and Chromium in your development environment, then run the browser suite in a second terminal.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/storefront.py
```

The suite uses localhost on port 3000 by default. Set `BASE_URL` to check another instance. It exercises the sticky header, inline search, hero, horizontal products, quick add, wishlist, guest checkout and returns at desktop and mobile widths. It also checks every forward and backward step in the product row at six intermediate widths where grid columns can have fractional pixel sizes.

On `PrikshitSharmaCS/openloop`, pushes to `storefront-refresh` trigger [Storefront preview checks](../.github/workflows/storefront-refresh.yml) when GitHub Actions is enabled. The workflow runs the logic tests, production build and Chromium suite with read-only repository access. It does not deploy the store.

## Interaction notes

- Use the OpenLoop logo to return to the start. The sticky header shows Shop all, Men, Women and Accessories under the logo on desktop. On phones, open the hamburger menu for these links and My account. Search stays beside the menu button.
- Search slides down from the header and starts at the left page margin. Type “sage” or “men's knit”, use the arrow keys to focus a match, and press Escape to dismiss. Reduced motion is respected. The old `/search` address still works.
- The campaign only changes on user input. The edit begins in view. Its next item extends past the edge to show that the row scrolls. Swipe, drag, use a trackpad or choose previous and next. Collection pages have an alternate grid.
- On product pages, click or tap the photo to magnify the selected area. With the keyboard, focus the photo and press Enter to zoom in the centre. Escape resets the zoom.
- Quick add opens a size and quantity selector. The bag keeps sizes separate, merges matching variants, and supports undo. OPEN10 discounts the items by 10% before express delivery is added. The review step precedes simulated order placement.
- Cart and checkout totals are illustrative. A live backend must validate stock, discounts, pricing, shipping and payment before accepting orders.

## Design references

[W3C carousel controls](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/), [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [modal dialog behaviour](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed the navigation and bag interactions. [MDN scroll snapping](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap/Basic_concepts) guided the horizontal product rows. The [GOV.UK review pattern](https://design-system.service.gov.uk/patterns/check-answers/) informed the editable order review. [Next.js image guidance](https://nextjs.org/docs/app/api-reference/components/image) informed responsive image sizing and lazy loading.
