# 03-template-catalog — every template, look and prop (generated shelf)

One job: answer "which template, which look, which props?" without reading code.

## Inputs
- Reference: [catalog.md](catalog.md) (generated) and `stills/<template>-<look>.jpg`.
- Same data live: `npx hamoudi describe-template <id>` (or MCP `describe_template`); `npm run studio` → folders **Templates** and **Looks**.

## Process
Read the section of the template you need; copy its example into your scene, set `props.look`, change the content.

## Outputs / regeneration
`npm run catalog` rebuilds `catalog.md` and the stills from the registry (each template folder's `schema.ts`). Never edit by hand.

## Check
`npm run catalog` runs clean; every still shows its template on brand.
