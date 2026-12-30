/**
 * Local MCP server (stdio) exposing the motion agent's tools, so an agent can call them as tools
 * instead of shell commands. Registered in .mcp.json as "hamoudi". Logs go to stderr only (stdout is the protocol).
 */
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {importScript, readiness, describeTemplate, listTemplates, newEpisode, newShot, previewScene, render, report, validate, describeComponent, listComponents, listSounds} from './tools';

const text = (x: unknown) => ({content: [{type: 'text' as const, text: typeof x === 'string' ? x : JSON.stringify(x, null, 2)}]});
const guard = async (fn: () => unknown) => {
	try {
		return text(await fn());
	} catch (e) {
		return {...text(`error: ${(e as Error).message}`), isError: true};
	}
};
const log = (s: string) => process.stderr.write(`${s}\n`);

const server = new McpServer({name: 'hamoudi', version: '2.0.0'});

server.registerTool('list_templates', {description: 'List every registered template and custom shot with summary, when to use it, and its looks (visual variants).', inputSchema: {}}, () => guard(() => listTemplates()));
server.registerTool('describe_template', {description: 'Full contract of one template: props JSON Schema, looks, min/max seconds, a complete example scene and the catalog still path.', inputSchema: {id: z.string().describe('template id, e.g. walkthrough')}}, ({id}) => guard(() => describeTemplate(id)));
server.registerTool('list_components', {description: 'Layer 2: list every library component (text, ui, data, fx, camera, media, overlay) the agent can place on a scene as a layer anchored to a word of the voice-over.', inputSchema: {}}, () => guard(() => listComponents()));
server.registerTool('describe_component', {description: 'Full contract of one library component: props JSON Schema, anchor syntax, default length, plane, source project and licence, and an example layer.', inputSchema: {id: z.string().describe('component id, e.g. prompt-pill')}}, ({id}) => guard(() => describeComponent(id)));
server.registerTool('list_sounds', {description: 'Every sound-effect id usable in a layer (`sfx: "<id>"`).', inputSchema: {}}, () => guard(() => listSounds()));
server.registerTool(
	'new_episode',
	{description: 'Create episodes/<slug>/script.ts from the starter template and its public/episodes/<slug>/ asset folder.', inputSchema: {slug: z.string().describe('NNNN-short-name'), kind: z.enum(['mission', 'discovery', 'diary']).default('mission'), title: z.string().optional()}},
	({slug, kind, title}) => guard(() => newEpisode(slug, {kind, title})),
);
server.registerTool(
	'import_script',
	{description: 'Draft episodes/<slug>/script.ts from a script written on the ideas branch (03_scripts/output/*.md): one scene per shot with voice-over, screen text, face and look; template props are left to fill.', inputSchema: {file: z.string().describe('path to the ideas-branch script .md'), slug: z.string().describe('NNNN-short-slug')}},
	({file, slug}) => guard(() => importScript(file, slug)),
);
server.registerTool(
	'readiness',
	{description: 'Readiness board for a folder of ideas-branch scripts (03_scripts/output): per script, the template props an import-script draft still lacks and how many real results Mohammed must supply.', inputSchema: {dir: z.string().describe('folder of ideas-branch scripts'), out: z.string().optional().describe('write the board as markdown here')}},
	({dir, out}) => guard(() => readiness(dir, out)),
);
server.registerTool('new_shot', {description: 'Create a one-off custom shot folder src/custom-shots/<x-name>/ (schema.ts + index.tsx) that registers itself.', inputSchema: {id: z.string().describe('x-short-name')}}, ({id}) => guard(() => newShot(id)));
server.registerTool('validate', {description: 'Validate a script file and estimate scene durations. No audio, no render.', inputSchema: {script: z.string().describe('path, e.g. episodes/0002-x/script.ts')}}, ({script}) => guard(() => validate(script)));
server.registerTool(
	'preview_scene',
	{description: 'Render one scene as a still (default) or a short draft clip, into out/<episode>/preview/. Returns the file path.', inputSchema: {script: z.string(), sceneId: z.string(), clip: z.boolean().default(false)}},
	({script, sceneId, clip}) => guard(() => previewScene(script, sceneId, {clip})),
);
for (const [name, mode, description] of [
	['qa', 'qa', 'Voice + every QA step + contact sheet + philosophy review, without rendering. Returns the report.'],
	['draft', 'draft', 'Fast half-resolution render with cached chunks, then QA. Returns the report (status DRAFT).'],
	['final', 'final', 'Full-quality render + QA. status READY / READY (with warnings) = hand off; BLOCKED = fix the errors.'],
] as const) {
	server.registerTool(name, {description, inputSchema: {script: z.string(), noVoice: z.boolean().default(false), review: z.boolean().default(true)}}, ({script, noVoice, review}) => guard(() => render(script, mode, {noVoice, review, log})));
}
server.registerTool('report', {description: 'The last report.json of an episode (status, durations, errors, warnings, review).', inputSchema: {episode: z.string()}}, ({episode}) => guard(() => report(episode)));

await server.connect(new StdioServerTransport());
log('hamoudi MCP server ready (stdio)');
