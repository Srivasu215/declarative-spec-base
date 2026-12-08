# declarative-spec-base

> **Zero-dependency declarative UI component blueprints (`{ tagName, attributes, children }`) and assembly contracts for JSON-to-DOM compilers.**

Instead of hardcoding UI markup inside JavaScript renderers, `declarative-spec-base` separates **structure from execution**: every table, form field, card, accordion, list, menu, and Bootstrap navigation header is stored as pure JSON in `spec.json` and consumed by downstream transformers and renderers.

---

## Architecture & Data Flow

```text
src/v2/spec.json (92 component blueprints)
   ├── src/index.js ──▶ ESM export (`spec`, `meta`) + `globalThis.ks.declarative.spec.base`
   ├── npm run build ──▶ docs/dist/min.js & docs/dist/v2/min.js (browser bundles)
   ├── npm run build:json ──▶ docs/json/v2/spec.json (published raw JSON contract)
   └── docs/monaco/ ──▶ Interactive 4-per-row Monaco Gallery (V1: 6 styles · V2: 12 styles)
```

### Versions
- **`src/v1/`**: Initial blueprint catalog (`93` keys).
- **`src/v2/`** *(active)*: Streamlined catalog (`92` keys; removes `buildHeaderNavItemTemplate`), exported by default from [`src/index.js`](./src/index.js).

---

## Blueprint Families (`v2/spec.json` — 92 Specs)

| Category | Example Blueprints |
| :--- | :--- |
| **Tables & Search** | `tableSimple`, `tableWithSearch`, `tableWithFooter`, `tableWithSearchAndFooter`, `buildHeader`, `buildBodyTr`, `buildBodyCell`, `buildColGroup`, `tableSearchBar`, `searchToolbar` |
| **Forms & Native Controls** | `formBase`, `formSimple`, `buildFormField`, `buildSelect`, `buildDataList`, `buildOption`, plus 22 `buildFormFieldNative_*` specs (`text`, `email`, `date`, `checkbox`, `radio`, `file`, `submit`, etc.) |
| **Cards & Accordions** | `cardSimple`, `cardWithHeader`, `cardWithFooter`, `cardImageTop`, `accordionSimple`, `accordionFlush`, `buildAccordionItem` |
| **Lists, Menus & Headers** | `listSimple`, `listGroup`, `listOrdered`, `menuSimple`, `menuCardsBase`, `bootstrapHeader`, `headerBase` |

---

## Usage

### ES Module
```js
import spec, { meta } from "declarative-spec-base";

console.log(meta.version, Object.keys(spec).length); // "1.8.1", 92
```

### Browser Bundle
Include [`docs/dist/v2/min.js`](./docs/dist/v2/min.js) (or [`docs/dist/min.js`](./docs/dist/min.js)); [`src/v2/register.js`](./src/v2/register.js) registers:
```js
window.ks.declarative.spec.base // { meta, data: spec }
```

### Build & Sync Scripts
```bash
# Build browser bundles and sync latest spec.json into docs/json/
npm run build

# Sync only the latest src/vN/*.json into docs/json/vN/
npm run build:json
```

---

## Documentation & Interactive Galleries

- **[Docs Home](./docs/index.html)** — Overview, architecture, and resource links.
- **[Monaco Spec Gallery](./docs/monaco/index.html)** — Choose between:
  - **[V1](./docs/monaco/v1/index.html)** — 4-per-row gallery across 6 standalone card styles (`style1.css`–`style6.css`).
  - **[V2](./docs/monaco/v2/index.html)** — 4-per-row gallery across **12 standalone card styles** (`style1.css`–`style12.css`), live key search, and one-click JSON copy for all 92 `v2/spec.json` entries.
- **[Raw JSON Contract (`v2/spec.json`)](./docs/json/v2/spec.json)**

