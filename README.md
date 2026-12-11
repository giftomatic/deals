# Giftomatic Spotlight Deals

Web component that embeds the Giftomatic Spotlight Deals.

It defines the element: `<giftomatic-deals>`.

| Attribute  | Description                                                               |
| ---------- | ------------------------------------------------------------------------- |
| `dataset`  | The dataset to show the deals for                                         |
| `endpoint` | URL of the Giftomatic service to embed, e.g. `https://www..giftomatic.io` |

## Plain HTML (CDN)

```html
<script src="https://cdn.jsdelivr.net/npm/@giftomatic/deals"></script>

<giftomatic-deals dataset="GIFTOMATIC"></giftomatic-deals>
```

## With a bundler

```bash
npm add @giftomatic/deals
```

```js
import "@giftomatic/deals";
```

## Development

```bash
pnpm install
pnpm dev    # https://localhost:5173 with index.html
pnpm test
pnpm build  # dist/giftomatic-deals.esm.js and dist/giftomatic-deals.browser.js
```

The dev server uses HTTPS with a self-signed certificate (accept the browser
warning once), as the embed page can only be framed by HTTPS pages
(`frame-ancestors 'self' https:`).
