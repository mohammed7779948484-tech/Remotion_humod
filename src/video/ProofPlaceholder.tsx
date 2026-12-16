import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_FAMILY} from '../tokens';

/**
 * Generates the sample's PLACEHOLDER proof screenshot (a phone-sized CV page). Not real proof:
 * the sample script marks it `placeholder: true`, which renders «صورة تجريبية» on screen.
 * Render: npx remotion still ProofPlaceholder public/episodes/0001-arabic-cv/proof.png
 */
export const ProofPlaceholder: React.FC = () => (
	<AbsoluteFill dir="rtl" style={{background: '#E9EDF2', fontFamily: FONT_FAMILY, padding: 40, boxSizing: 'border-box'}}>
		<div style={{background: '#fff', borderRadius: 12, padding: 56, height: '100%', boxSizing: 'border-box', color: '#14202E', boxShadow: '0 4px 20px rgba(0,0,0,0.08)'}}>
			<div style={{fontSize: 64, fontWeight: 900}}>أحمد علي</div>
			<div style={{fontSize: 34, color: '#0F766E', fontWeight: 700}}>محاسب · خريج جديد</div>
			<div style={{height: 3, background: '#0F766E', margin: '28px 0'}} />
			{[
				['نبذة', 'خريج محاسبة، دقيق ومنظم، أتعامل مع Excel وأتعلم بسرعة، وأبحث عن أول فرصة عمل.'],
				['التعليم', 'بكالوريوس محاسبة · 2026'],
				['المهارات', 'Excel متقدم · القوائم المالية · إدخال البيانات · العمل ضمن فريق'],
				['الدورات', 'محاسبة مالية · أساسيات التحليل المالي'],
				['اللغات', 'العربية (الأم) · الإنجليزية (جيد)'],
			].map(([h, b]) => (
				<div key={h} style={{marginBottom: 34}}>
					<div style={{fontSize: 38, fontWeight: 800, marginBottom: 8}}>{h}</div>
					<div style={{fontSize: 30, lineHeight: 1.6, color: '#3A4A5E'}}>{b}</div>
				</div>
			))}
		</div>
	</AbsoluteFill>
);
