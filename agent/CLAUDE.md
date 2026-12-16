# agent/ — the agent workspace map

Read only the folder your task needs (routing table in [AGENTS.md](../AGENTS.md)).

| Folder | Kind | Holds |
|---|---|---|
| [01-philosophy](01-philosophy/CLAUDE.md) | factory | channel rules that constrain every video (summary of «فلسفة حمّودي v2») |
| [02-make-a-video](02-make-a-video/CLAUDE.md) | stage | Hamoudi's script → MP4 with the tools (the normal path) |
| [03-template-catalog](03-template-catalog/CLAUDE.md) | shelf (generated) | every template and look: props, defaults, example, stills |
| [04-custom-shots](04-custom-shots/CLAUDE.md) | stage | the extension point for one-off coded shots |
| [05-reuse-first](05-reuse-first/CLAUDE.md) | factory | never-build-from-scratch rule + ledger of every reused source and licence |
| [06-production](06-production/CLAUDE.md) | factory | render speed: draft, chunk cache, concurrency, Lambda / GPU fast path |
| `_templates/` | templates | `episode-script.ts` (new episode), `x-shot/` (new custom shot) — the CLI copies these |
