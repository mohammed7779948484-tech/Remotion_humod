# 03-template-catalog — every template, its props and a still (generated shelf)

One job: answer "which template, which props?" without reading code.

## Inputs
- Reference: [catalog.md](catalog.md) (generated) and `stills/*.jpg`.
- Live preview: `npm run studio` → folder **Templates** (each example, editable props on the right).

## Process
Read the section for the template you need; copy its example into your scene and change the content.

## Outputs / regeneration
`catalog.md` and `stills/` are built by `npm run catalog` from `src/templates/*/schema.ts` and `src/templates/*/example.ts`. Never edit them by hand; after changing a schema or example, run `npm run catalog` (and `npm run schema` for the JSON Schema).

## Check
`npm run catalog` runs clean and every still shows the template on brand.
