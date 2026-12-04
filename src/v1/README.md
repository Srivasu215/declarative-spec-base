# Declarative Spec V7

V7 preserves all V6 specifications and adds `bootstrapHeader`.

`bootstrapHeader` models the Bootstrap navigation header from the Monaco V2 example. Inline SVG elements have been replaced with Bootstrap Icons class-based `<i>` elements:

- Brand: `bi bi-bootstrap-fill`
- Home: `bi bi-house`
- Render: `bi bi-table`

The Render anchor retains `id="renderId"` for the existing JavaScript binding contract.

See [`samples/bootstrap-header/v7`](../../samples/bootstrap-header/v7/) for a runnable sample.
