# agent/ — the agent workspace map

Read only the folder your task needs (see the routing table in [AGENTS.md](../AGENTS.md)).

| Folder | Kind | Holds |
|---|---|---|
| [01-philosophy](01-philosophy/CLAUDE.md) | factory | the channel rules that constrain every video (summary of «فلسفة حمّودي v2») |
| [02-make-a-video](02-make-a-video/CLAUDE.md) | stage | how to turn Hamoudi's script into an MP4 (the normal path) |
| [03-template-catalog](03-template-catalog/CLAUDE.md) | shelf (generated) | every template: props, defaults, example, still |
| [04-custom-shots](04-custom-shots/CLAUDE.md) | stage | the extension point for one-off coded shots |
| [05-reuse-first](05-reuse-first/CLAUDE.md) | factory | the never-build-from-scratch rule and the ledger of every reused source |
| `_templates/` | templates | `episode-script.ts`: copy it to start a new episode |
