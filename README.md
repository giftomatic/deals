# Giftomatic Spotlight Deals

[![NPM Version](https://img.shields.io/npm/v/%40giftomatic%2Fdeals)](https://www.npmjs.com/package/@giftomatic/deals)
[![test](https://github.com/giftomatic/deals/actions/workflows/test.yml/badge.svg)](https://github.com/giftomatic/deals/actions/workflows/test.yml)
[![Bundle size](https://img.shields.io/bundlephobia/minzip/%40giftomatic%2Fdeals)](https://bundlephobia.com/package/@giftomatic/deals)
[![License](https://img.shields.io/npm/l/%40giftomatic%2Fdeals)](LICENSE)

<p align="center">
<strong>Web component that embeds the Giftomatic Spotlight Deals.</strong>
</p>

It defines the element: `<giftomatic-deals>`.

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

// example react component
export function Deals() {
  return <giftomatic-deals dataset="GIFTOMATIC"></giftomatic-deals>;
}
```

or directly in HTML (e.g. when using Vite):

```html
<script type="module">
  import "@giftomatic/deals";
</script>

<giftomatic-deals dataset="GIFTOMATIC"></giftomatic-deals>
```

## Options

| Attribute  | Description                                                               |
| ---------- | ------------------------------------------------------------------------- |
| `dataset`  | The dataset to show the deals for                                         |
| `endpoint` | URL of the Giftomatic service to embed, e.g. `https://www..giftomatic.io` |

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
