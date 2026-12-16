import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraRig, COLORS, Hamoudi, idle, Studio} from '../hamoudi';
import type {Expression, HamoudiProps, Stage} from '../hamoudi';
import {FONT} from './font';

const CELL_W = 520;
const CELL_H = 420;

const Cell: React.FC<{title: React.ReactNode; sub?: string; text: string; props: HamoudiProps; seed: number; tilt?: number}> = ({title, sub, text, props, seed, tilt = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const flying = (props.stage ?? 1) >= 5;
	return (
		<div style={{background: COLORS.card, borderRadius: 28, padding: '8px 22px 22px', textAlign: 'center'}}>
			<ThreeCanvas width={CELL_W} height={CELL_H} style={{margin: '0 auto', display: 'block'}} camera={{fov: 30, position: [0, 0.75, 7.6]}} gl={{alpha: true}}>
				<CameraRig position={flying ? [0, 0.9, 9.4] : [0, 0.75, 7.6]} target={flying ? [-0.3, 0.2, 0] : [0, 0.25, 0]} />
				<Studio>
					<Hamoudi {...props} rotation={[0.05, -0.62, tilt]} time={frame / fps + seed} pose={{...idle(0, fps, seed), blink: 0, lookX: 0, lookY: 0, ...props.pose}} />
				</Studio>
			</ThreeCanvas>
			<div style={{fontSize: 36, fontWeight: 900, color: 'white', marginTop: 6}}>{title}</div>
			{sub ? <div style={{color: '#9FB0C6', fontSize: 22}}>{sub}</div> : null}
			<div style={{fontSize: 23, color: '#DCE6F2', lineHeight: 1.6, marginTop: 4}}>{text}</div>
		</div>
	);
};

const Sheet: React.FC<{title: string; sub: string; note: React.ReactNode; children: React.ReactNode}> = ({title, sub, note, children}) => (
	<AbsoluteFill style={{background: COLORS.navy, fontFamily: FONT, direction: 'rtl', color: 'white'}}>
		<h1 style={{textAlign: 'center', fontSize: 58, margin: '38px 0 0', fontWeight: 900}}>{title}</h1>
		<div style={{textAlign: 'center', color: '#9FB0C6', fontSize: 25, margin: '0 0 22px'}}>{sub}</div>
		<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, padding: '0 40px 24px'}}>{children}</div>
		<div style={{margin: '0 40px', background: COLORS.card, borderRadius: 22, padding: '18px 26px', fontSize: 23, lineHeight: 1.7, color: '#DCE6F2'}}>{note}</div>
	</AbsoluteFill>
);

const T = ({children}: {children: React.ReactNode}) => <b style={{color: COLORS.teal}}>{children}</b>;

const EXPRS: {e: Expression; n: string; t: string; tilt: number}[] = [
	{e: 'neutral', n: 'عادي', t: 'يسمع طلبك', tilt: 0},
	{e: 'cocky', n: 'أبشر!', t: 'واثق، وحاجب مرفوع', tilt: 0.08},
	{e: 'think', n: 'يفكر', t: 'شغّال على المهمة', tilt: 0.05},
	{e: 'oops', n: 'خربتها', t: 'غلط، ويعترف', tilt: -0.08},
	{e: 'happy', n: 'فرحان', t: 'خلّص المهمة وكسب مهارة', tilt: 0},
	{e: 'smug', n: 'يمزح عليك', t: '«محمد كان بيقعد ساعة!»', tilt: 0.06},
];

export const ExpressionsSheet: React.FC = () => (
	<Sheet
		title="وجه شاشة يعبّر · ستة تعابير"
		sub="نسخة ثلاثية الأبعاد مبنية بالكود (React Three Fiber) · نفس التصميم المعتمد"
		note={
			<>
				<T>الفم:</T> كل تعبير يقدر يتكلم. فتحة الفم رقم من ٠ لـ ١ ينربط بعدين بصوتك.
				<br />
				<T>التنقل:</T> أي تعبيرين يندمجون بسلاسة، والعيون تلاحق أي نقطة، ويرمش لحاله.
				<br />
				<T>الفشل:</T> في «خربتها» يتحول لون الوجه للمرجاني ويرجع.
			</>
		}
	>
		{EXPRS.map((x, i) => (
			<Cell key={x.e} title={x.n} text={x.t} seed={i + 1} tilt={x.tilt} props={{stage: 1, expression: x.e, pose: x.e === 'oops' ? {fail: 0} : {}}} />
		))}
	</Sheet>
);

const STAGES: {s: Stage; n: string; r: string; t: string; e: Expression; extra?: HamoudiProps}[] = [
	{s: 0, n: '٠ – نسخة تجريبية', r: 'قبل أول مهمة', t: 'شاشته مكسّرة وترمش، وبدون فم. يتكلم بكتابة بس.', e: 'neutral'},
	{s: 1, n: '١ – أول كلمة', r: 'المهام ١ – ١٠', t: 'الشاشة تصفى ويطلع له فم. أول كلمة: «أبشر».', e: 'cocky'},
	{s: 2, n: '٢ – يدين', r: 'المهام ١١ – ٣٠', t: 'تطلع له يدين صغار، ويضغط ويسحب بنفسه.', e: 'neutral', extra: {pose: {handR: {offset: [0.1, 0.25, 0.1], point: 1, scale: 1}}}},
	{s: 3, n: '٣ – شنطة أدوات', r: 'المهام ٣١ – ٥٠', t: 'على ظهره خانات، كل أداة كسبها تنوّر بلونها.', e: 'happy', extra: {skills: ['study', 'work', 'design']}},
	{s: 4, n: '٤ – يشتغل لحاله', r: 'المهام ٥١ – ٨٠', t: 'شاشته تعرض شغله وهو يسويه.', e: 'neutral', extra: {skills: ['study', 'work', 'design', 'media', 'business', 'code'], work: 0.68}},
	{s: 5, n: '٥ – النسخة الكاملة', r: 'المهمة ١٠٠', t: 'يطير، وشاشته ملوّنة، ومعه مساعد صغير.', e: 'happy', extra: {skills: ['study', 'work', 'design', 'media', 'business', 'code']}},
];

export const StagesSheet: React.FC = () => (
	<Sheet
		title="مراحل النمو الست"
		sub="نفس الشخصية في كل المراحل. يكسب إضافات، وجسمه ووجهه ما يتغيرون"
		note={
			<>
				<T>المرحلة:</T> رقم واحد (٠ – ٥) يضيف الإضافات تلقائياً.
				<br />
				<T>الشنطة:</T> قائمة المهارات المكتسبة تنوّر الخانات بألوانها.
				<br />
				<T>الترقية:</T> حركة ٤ ثواني (تجميع، شحن، انفجار، تشكّل، صحوة، استقرار) تنقله للمرحلة الجاية.
			</>
		}
	>
		{STAGES.map((x, i) => (
			<Cell key={x.s} title={x.n} sub={x.r} text={x.t} seed={i + 3} props={{stage: x.s, expression: x.e, ...x.extra}} />
		))}
	</Sheet>
);
