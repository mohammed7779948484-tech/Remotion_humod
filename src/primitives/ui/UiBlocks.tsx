import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {UiBlock} from '../../templates/walkthrough/schema';
import {COLORS, FONT_FAMILY, RADIUS, TYPE} from '../../tokens';
import {TapFinger} from './Finger';

export const resolveAsset = (src: string) => (/^https?:\/\//.test(src) ? src : staticFile(src));

const FILE_COLORS = {pdf: '#E5484D', docx: '#2F6FEB', xlsx: '#1F9D55', pptx: '#E5743A', image: '#8E4EC6', link: '#5B6B80'} as const;

/** Chat-bubble tails: CSS adapted from the official Remotion Element "On-Screen Messages", mirrored for RTL. */
const bubbleCss = `
.hm-bubble-user::after, .hm-bubble-ai::after { bottom: 0; content: ''; height: 26px; position: absolute; width: 26px; }
.hm-bubble-user::after { background-color: ${COLORS.phoneBubbleUser}; clip-path: path('M0 0h16v13c0 6.5 3.2 10.5 10 13C11.4 26 0 20.3 0 13Z'); right: -10px; }
.hm-bubble-ai::after { background-color: ${COLORS.phoneBubbleAi}; clip-path: path('M26 0H10v13c0 6.5-3.2 10.5-10 13 14.6 0 26-5.7 26-13Z'); left: -10px; }
`;

const typedText = (text: string, frame: number, perWordFrames = 4) => {
	const words = text.split(/(\s+)/);
	const n = Math.floor(frame / perWordFrames);
	let shown = 0;
	return words.filter((w) => (/\s+/.test(w) ? true : shown++ < n)).join('');
};

const Block: React.FC<{block: UiBlock; appColor: string; frame: number}> = ({block, appColor, frame}) => {
	const base: React.CSSProperties = {fontFamily: FONT_FAMILY, color: COLORS.phoneInk, fontSize: TYPE.ui.size, fontWeight: TYPE.ui.weight, lineHeight: TYPE.ui.lineHeight};
	switch (block.type) {
		case 'appBar':
			return (
				<div style={{...base, background: appColor, color: '#fff', padding: '18px 28px', display: 'flex', flexDirection: 'column'}}>
					<span dir="auto" style={{fontSize: 40, fontWeight: 800}}>{block.title}</span>
					{block.subtitle ? <span style={{fontSize: 24, opacity: 0.85}}>{block.subtitle}</span> : null}
				</div>
			);
		case 'chat':
			return (
				<div style={{display: 'flex', justifyContent: block.from === 'user' ? 'flex-start' : 'flex-end', padding: '0 28px'}}>
					<div
						dir="auto"
						className={block.from === 'user' ? 'hm-bubble-user' : 'hm-bubble-ai'}
						style={{
							...base,
							position: 'relative',
							maxWidth: '82%',
							padding: '14px 22px',
							borderRadius: 30,
							background: block.from === 'user' ? COLORS.phoneBubbleUser : COLORS.phoneBubbleAi,
							boxShadow: block.from === 'ai' ? '0 2px 10px rgba(14,27,44,0.08)' : undefined,
							fontSize: TYPE.ui.size,
							whiteSpace: 'pre-wrap',
						}}
					>
						{block.text}
					</div>
				</div>
			);
		case 'input': {
			const shown = block.typing ? typedText(block.text, frame) : block.text;
			const caret = Math.floor(frame / 15) % 2 === 0;
			return (
				<div style={{padding: '0 24px'}}>
					<div dir={block.dir} style={{...base, minHeight: 84, padding: '18px 26px', borderRadius: RADIUS.md, background: '#fff', border: `3px solid ${appColor}`, fontSize: TYPE.ui.size, whiteSpace: 'pre-wrap'}}>
						{shown.length > 0 ? shown : <span style={{color: COLORS.phoneMuted}}>{block.placeholder ?? ''}</span>}
						{block.typing ? <span style={{opacity: caret ? 1 : 0, color: appColor}}>|</span> : null}
					</div>
				</div>
			);
		}
		case 'button':
			return (
				<div style={{padding: '0 24px', display: 'flex', justifyContent: 'center'}}>
					<div style={{...base, padding: '18px 56px', borderRadius: RADIUS.pill, background: block.primary ? appColor : '#fff', color: block.primary ? '#fff' : appColor, border: `3px solid ${appColor}`, fontWeight: 800}}>{block.label}</div>
				</div>
			);
		case 'card':
			return (
				<div style={{padding: '0 24px'}}>
					<div dir="auto" style={{...base, padding: '20px 26px', borderRadius: RADIUS.md, background: '#fff', boxShadow: '0 2px 12px rgba(14,27,44,0.08)', whiteSpace: 'pre-wrap'}}>
						{block.title ? <div style={{fontWeight: 800, marginBottom: 6}}>{block.title}</div> : null}
						<div style={{fontSize: TYPE.uiSmall.size, fontWeight: 500, color: '#24364D'}}>{block.body}</div>
					</div>
				</div>
			);
		case 'list':
			return (
				<div style={{padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 10}}>
					{block.items.map((it, i) => (
						<div key={i} dir="auto" style={{...base, display: 'flex', gap: 14, alignItems: 'center', padding: '14px 22px', borderRadius: RADIUS.sm, background: '#fff', fontSize: TYPE.uiSmall.size}}>
							<span style={{width: 30, height: 30, borderRadius: 8, flexShrink: 0, background: block.checked ? appColor : 'transparent', border: `3px solid ${appColor}`, color: '#fff', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{block.checked ? '✓' : ''}</span>
							<span>{it}</span>
						</div>
					))}
				</div>
			);
		case 'file':
			return (
				<div style={{padding: '0 24px'}}>
					<div style={{...base, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 22px', borderRadius: RADIUS.md, background: '#fff', boxShadow: '0 2px 12px rgba(14,27,44,0.08)'}}>
						<span style={{width: 64, height: 76, borderRadius: 10, background: FILE_COLORS[block.kind], color: '#fff', fontSize: 20, fontWeight: 900, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8, boxSizing: 'border-box', direction: 'ltr'}}>{block.kind.toUpperCase()}</span>
						<span dir="auto" style={{fontSize: TYPE.uiSmall.size, fontWeight: 700}}>{block.name}</span>
					</div>
				</div>
			);
		case 'image':
			return (
				<div style={{padding: '0 24px'}}>
					<Img src={resolveAsset(block.src)} style={{width: '100%', height: block.height, objectFit: 'cover', borderRadius: RADIUS.md, display: 'block'}} />
				</div>
			);
	}
};

/**
 * Renders the app screen as a vertical stack of blocks. Each block pops in with a small stagger.
 * `tap.target` = index of the block that gets the finger + ripple at `tap.atFrame`.
 */
export const UiBlocks: React.FC<{blocks: UiBlock[]; appColor?: string; tap?: {target: number; atFrame: number}; scroll?: number; startFrame?: number}> = ({
	blocks,
	appColor = '#0F766E',
	tap,
	scroll = 0,
	startFrame = 0,
}) => {
	const frame = useCurrentFrame() - startFrame;
	const hasBar = blocks[0]?.type === 'appBar';
	return (
		<div dir="rtl" style={{position: 'absolute', inset: 0, background: '#EEF2F6'}}>
			<style>{bubbleCss}</style>
			<div style={{display: 'flex', flexDirection: 'column', gap: 22, paddingBottom: 40, translate: `0px ${-scroll}px`}}>
				{blocks.map((b, i) => {
					const at = i * 4;
					const p = interpolate(frame, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					const isBar = hasBar && i === 0;
					return (
						<div key={i} style={{position: 'relative', opacity: isBar ? 1 : p, translate: isBar ? undefined : `0px ${(1 - p) * 26}px`, marginTop: isBar ? 0 : i === 1 && hasBar ? 6 : 0}}>
							<Block block={b} appColor={appColor} frame={frame} />
							{tap && tap.target === i ? <TapFinger atFrame={tap.atFrame + startFrame} /> : null}
						</div>
					);
				})}
			</div>
		</div>
	);
};
