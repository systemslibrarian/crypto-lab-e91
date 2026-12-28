// data.ts — copy/content for the E91 demo. No physics here; the engine owns
// the math. Everything below is rendered by ui.ts.

import type { ScenarioId } from './engine.ts';

export interface CompareRow {
	aspect: string;
	bb84: string;
	e91: string;
}

export interface ConceptCard {
	title: string;
	body: string;
}

export interface ProtocolStep {
	step: number;
	title: string;
	detail: string;
}

export interface RealWorldNote {
	year: string;
	title: string;
	body: string;
}

export interface ScenarioCopy {
	id: ScenarioId;
	emoji: string;
	intro: string; // one-line label for the chip
	story: string; // 1–2 sentence physical description
	expectation: string; // what should happen to |S| and key agreement
	knob?: {
		label: string;
		field: 'noiseP' | 'misalignRad' | 'lossEta';
		min: number;
		max: number;
		step: number;
		unit: string;
		toDisplay: (v: number) => string;
		fromDisplay: (v: number) => number;
	};
}

export interface Reference {
	tag: string; // e.g., 'Ekert 1991'
	authors: string;
	title: string;
	venue: string;
	year: string;
	url?: string;
}

// --- BB84 vs E91 -----------------------------------------------------------
// The sibling demo is crypto-lab-bb84. The two protocols solve the same
// problem (key distribution with an eavesdropper alarm built into physics)
// but lean on fundamentally different principles.
export const E91_VS_BB84: CompareRow[] = [
	{
		aspect: 'Year & author',
		bb84: 'Bennett & Brassard, 1984',
		e91: 'Artur Ekert, 1991',
	},
	{
		aspect: 'Mechanism',
		bb84: 'Prepare-and-measure: Alice sends single photons, Bob measures in a random basis.',
		e91: 'Entanglement-based: a source distributes singlet pairs, both parties measure.',
	},
	{
		aspect: 'Security argument',
		bb84:
			'No universal perfect copying of arbitrary unknown quantum states; a simple intercept-resend Eve guesses the basis. Full security needs a specified device and protocol model.',
		e91:
			"A Bell violation tests nonlocal correlations under the stated sampling assumptions. The modeled full intercept-resend attack loses it; a violation alone does not certify a secret key.",
	},
	{
		aspect: 'Eavesdropper signal',
		bb84: 'QBER (quantum bit-error rate) on sampled sifted bits; noise can raise it too.',
		e91:
			"Drop in the CHSH parameter |S| below the quantum value 2√2. The intercept-resend attack modeled here leaves √2 ≈ 1.414, below the classical bound 2. Noise can lower |S| too.",
	},
	{
		aspect: 'Trusted source?',
		bb84: "Trusts Alice's preparation device.",
		e91: 'A suitable device-independent protocol can relax source trust under additional assumptions. This simulator assumes an ideal source and fair sampling.',
	},
	{
		aspect: 'Sibling demo',
		bb84: 'crypto-lab-bb84 (live in the suite).',
		e91: 'This demo.',
	},
];

// --- Bell concepts: cards rendered in "The Bell test explained" -----------
export const BELL_CONCEPTS: ConceptCard[] = [
	{
		title: 'Entanglement and the singlet state',
		body:
			"A polarization-entangled photon pair in the singlet state |Ψ⁻⟩ = (|HV⟩ − |VH⟩)/√2 has no definite polarization for either photon — only the relationship is defined. Measure one in any basis and the other instantly correlates: at aligned analyzers the outcomes are perfectly anti-correlated.",
	},
	{
		title: 'Local hidden variables and |S| ≤ 2',
		body:
			'A "local hidden-variable" theory says each photon already carries the answers to all measurements before it is measured, and no signal travels faster than light. Bell (1964) and CHSH (1969) showed that for any such theory the combination S = E(a₁,b₁) + E(a₁,b₂) + E(a₂,b₁) − E(a₂,b₂) must satisfy |S| ≤ 2.',
	},
	{
		title: "Tsirelson's bound: 2√2 ≈ 2.828",
		body:
			"Quantum mechanics breaks the inequality. For the singlet at the right angles the correlation is E(a,b) = −cos(2(a−b)) and |S| reaches 2√2 — Tsirelson's bound. This is the maximum any quantum theory can achieve; observing it is evidence that the world is not locally classical.",
	},
	{
		title: 'Why these angles?',
		body:
			'Alice picks from {0°, 45°} and Bob from {22.5°, −22.5°} because plugging those into E(a,b) = −cos(2(a−b)) gives four values of ±1/√2 that combine into |S| = 2√2. Any rotation of all four settings together gives the same |S|; the specific choice is conventional but the differences are not.',
	},
	{
		title: 'Full intercept-resend in this model',
		body:
			"In this simulator, Eve measures before Alice and Bob and resends product states. The modeled attack destroys the Bell violation. Other attacks need not have this signature, and a low |S| alone does not identify an eavesdropper.",
	},
	{
		title: 'Noise and misalignment look similar',
		body:
			'In a real experiment, a missing 2√2 is not by itself proof of an eavesdropper — depolarizing noise or analyzer misalignment also lowers |S|. The lesson is that a Bell test answers a precise statistical question, not a binary one. Rotating Bob’s analyzer changes the measurement orientation. In a quantum-dot source, fine-structure splitting can instead change the relative phase of the emitted state. The simulator models analyzer rotation and leaves that source effect outside the model.',
	},
];

// --- The protocol, step by step -------------------------------------------
export const PROTOCOL_STEPS: ProtocolStep[] = [
	{
		step: 1,
		title: 'Source emits entangled pairs',
		detail:
			"A central source (Alice's lab, Bob's lab, or a satellite) emits polarization-entangled photon pairs in the singlet state and sends one photon of each pair to Alice and one to Bob.",
	},
	{
		step: 2,
		title: 'Choose the measurement settings',
		detail:
			"The simulator assigns each detected pair to a key round or a CHSH test with equal probability. On key rounds both use 45°. On test rounds Alice and Bob independently choose between their two test angles. Each records a +1 or −1 outcome.",
	},
	{
		step: 3,
		title: 'Public setting announcement',
		detail:
			'This model assigns each round to a shared 45° key setting or one of four CHSH-test setting pairs before measurement. After the run, Alice and Bob announce settings, not outcomes, over a channel that real QKD must authenticate. The two piles remain separate.',
	},
	{
		step: 4,
		title: 'Bell test on the CHSH pile',
		detail:
			'They combine the four CHSH correlations into S. A 95% interval entirely above 2 is evidence of a Bell violation under this simulator\'s independent-trial and fair-sampling assumptions. Below 2 can mean noise or misalignment as well as the modeled Eve; neither outcome alone proves key security.',
	},
	{
		step: 5,
		title: 'Candidate bits from the key-setting pile',
		detail:
			'At the shared 45° setting, ideal singlet outcomes are anti-correlated: Alice records her bit and Bob flips his. This demo displays candidate sifted bits and their agreement. A real protocol also needs error reconciliation, privacy amplification from a proved entropy bound, finite-key analysis, and authenticated discussion before treating bits as a secret key.',
	},
];

// --- Real-world context ----------------------------------------------------
export const REAL_WORLD: RealWorldNote[] = [
	{
		year: '1964',
		title: "Bell's theorem",
		body:
			'John Bell shows mathematically that any local hidden-variable theory must obey an inequality (later refined as CHSH, 1969) that quantum mechanics violates. The disagreement is testable in principle.',
	},
	{
		year: '1982',
		title: 'Aspect experiments',
		body:
			"Alain Aspect and collaborators perform the first convincing Bell tests with entangled photons, observing violations consistent with quantum mechanics. The result is statistically clean but leaves \"loopholes\" (locality, detection).",
	},
	{
		year: '1991',
		title: "Ekert's E91 proposal",
		body:
			'Artur Ekert proposes Bell-inequality testing in entanglement-based key distribution. This lab shows how a modeled intercept-resend attack lowers |S|; a changed statistic alone cannot identify an eavesdropper or prove a secret key.',
	},
	{
		year: '2015',
		title: 'Loophole-free Bell tests',
		body:
			'Three independent teams (Hensen et al. with NV centres in Delft; the NIST and Vienna photon experiments) close the locality and detection loopholes simultaneously, ruling out local hidden-variable theories with high confidence.',
	},
	{
		year: '2017',
		title: 'Micius satellite entanglement distribution',
		body:
			'Yin et al. distribute entangled photon pairs from the Micius satellite to two ground stations in China 1,203 km apart, and the pairs violate a Bell inequality by 2.37 ± 0.09 — real photons, real losses, a real Bell test, but no key. Entanglement-based QKD between Micius ground stations 1,120 km apart was reported in 2020 (Yin et al., Nature 582).',
	},
	{
		year: '2022',
		title: 'Device-independent QKD',
		body:
			'Two groups (Nadlinger et al.; Zhang et al.) report device-independent QKD demonstrations. Their key claims depend on loophole-aware Bell tests, protocol assumptions, finite-key analysis and post-processing; a Bell-test result by itself does not certify this simulator\'s candidate bits.',
	},
];

// --- Scenarios ------------------------------------------------------------
// One copy block per scenario, used by the chip strip and the active-scenario
// description card.
export const SCENARIO_COPY: Record<ScenarioId, ScenarioCopy> = {
	ideal: {
		id: 'ideal',
		emoji: '✨',
		intro: 'Pristine entangled channel',
		story:
			'The source emits a perfect singlet pair, the channel adds no noise, both analyzers are aligned and lossless. This is the textbook reference case.',
		expectation: 'Expected |S| ≈ 2√2 ≈ 2.828; key agreement = 100%. Bell violation expected under this ideal model; no secret-key security proof.',
	},
	eve: {
		id: 'eve',
		emoji: '🎧',
		intro: 'Intercept-resend eavesdropper',
		story:
			'Eve sits in the middle of the channel and measures each photon in a fixed basis (π/8) before resending product states. Her measurement collapses the entanglement.',
		expectation:
			'Expected |S| ≈ √2 ≈ 1.414 — below the classical bound of 2; key agreement drops to ≈ 75%. This modeled attack loses the violation.',
	},
	noisy: {
		id: 'noisy',
		emoji: '🌫️',
		intro: 'Noisy channel (depolarizing)',
		story:
			'A depolarizing channel: with probability p the entangled pair is replaced by independent uniform outcomes; with probability 1−p it arrives intact. No eavesdropper — just an imperfect channel.',
		expectation:
			'Expected |S| = (1−p)·2√2. Above ≈0.293 the violation is lost: noise alone can look like an eavesdropper. Verdict depends on p and rounds.',
		knob: {
			label: 'Depolarizing probability p',
			field: 'noiseP',
			min: 0,
			max: 0.5,
			step: 0.01,
			unit: '',
			toDisplay: (v) => v.toFixed(2),
			fromDisplay: (v) => v,
		},
	},
	misaligned: {
		id: 'misaligned',
		emoji: '📐',
		intro: 'Misaligned analyzer',
		story:
			"Bob's analyzer is rotated by a fixed offset δ relative to the design. The entanglement is intact; the angles just no longer maximize the violation.",
		expectation:
			'Expected |S| = 2√2 · cos(2δ). At δ = 22.5° the violation drops exactly to 2; beyond that it falls into the classical region — calibration error looking like an attack.',
		knob: {
			label: "Bob's analyzer offset δ",
			field: 'misalignRad',
			min: 0,
			max: (30 * Math.PI) / 180,
			step: (1 * Math.PI) / 180,
			unit: '°',
			toDisplay: (v) => `${Math.round((v * 180) / Math.PI)}°`,
			fromDisplay: (v) => (v * Math.PI) / 180,
		},
	},
	lossy: {
		id: 'lossy',
		emoji: '💨',
		intro: 'Lossy channel (photon loss)',
		story:
			'Each photon arrives independently with probability η. Only coincidences (both photons detected) contribute, at rate η². The underlying entanglement is intact when both arrive.',
		expectation:
			'Expected |S| ≈ 2√2 — but with fewer samples, so the 95% confidence interval is wider. Demonstrates how sample size, not just |S|, drives the verdict.',
		knob: {
			label: 'Detection efficiency η',
			field: 'lossEta',
			min: 0,
			max: 1,
			step: 0.05,
			unit: '',
			toDisplay: (v) => v.toFixed(2),
			fromDisplay: (v) => v,
		},
	},
};

export const SCENARIO_ORDER: ScenarioId[] = ['ideal', 'eve', 'noisy', 'misaligned', 'lossy'];

// --- References / further reading ----------------------------------------
export const REFERENCES: Reference[] = [
	{
		tag: 'Bell 1964',
		authors: 'J. S. Bell',
		title: 'On the Einstein Podolsky Rosen paradox',
		venue: 'Physics 1, 195–200',
		year: '1964',
	},
	{
		tag: 'CHSH 1969',
		authors: 'J. F. Clauser, M. A. Horne, A. Shimony, R. A. Holt',
		title: 'Proposed experiment to test local hidden-variable theories',
		venue: 'Physical Review Letters 23, 880',
		year: '1969',
		url: 'https://doi.org/10.1103/PhysRevLett.23.880',
	},
	{
		tag: 'Tsirelson 1980',
		authors: "B. S. Cirel'son",
		title: "Quantum generalizations of Bell's inequality",
		venue: 'Letters in Mathematical Physics 4, 93–100',
		year: '1980',
		url: 'https://doi.org/10.1007/BF00417500',
	},
	{
		tag: 'Aspect 1982',
		authors: 'A. Aspect, J. Dalibard, G. Roger',
		title: "Experimental test of Bell's inequalities using time-varying analyzers",
		venue: 'Physical Review Letters 49, 1804',
		year: '1982',
		url: 'https://doi.org/10.1103/PhysRevLett.49.1804',
	},
	{
		tag: 'Ekert 1991',
		authors: 'A. K. Ekert',
		title: "Quantum cryptography based on Bell's theorem",
		venue: 'Physical Review Letters 67, 661–663',
		year: '1991',
		url: 'https://doi.org/10.1103/PhysRevLett.67.661',
	},
	{
		tag: 'Hensen 2015',
		authors: 'B. Hensen et al.',
		title: 'Loophole-free Bell inequality violation using electron spins separated by 1.3 km',
		venue: 'Nature 526, 682–686',
		year: '2015',
		url: 'https://doi.org/10.1038/nature15759',
	},
	{
		tag: 'Yin 2017',
		authors: 'J. Yin et al.',
		title: 'Satellite-based entanglement distribution over 1200 kilometres',
		venue: 'Science 356, 1140–1144',
		year: '2017',
		url: 'https://doi.org/10.1126/science.aan3211',
	},
	{
		tag: 'Yin 2020',
		authors: 'J. Yin et al.',
		title: 'Entanglement-based secure quantum cryptography over 1,120 kilometres',
		venue: 'Nature 582, 501–505',
		year: '2020',
		url: 'https://doi.org/10.1038/s41586-020-2401-y',
	},
	{
		tag: 'Nadlinger 2022',
		authors: 'D. P. Nadlinger et al.',
		title: "Experimental quantum key distribution certified by Bell's theorem",
		venue: 'Nature 607, 682–686',
		year: '2022',
		url: 'https://doi.org/10.1038/s41586-022-04941-5',
	},
	{
		tag: 'Zhang 2022',
		authors: 'W. Zhang et al.',
		title: 'A device-independent quantum key distribution system for distant users',
		venue: 'Nature 607, 687–691',
		year: '2022',
		url: 'https://doi.org/10.1038/s41586-022-04891-y',
	},
];

export const FURTHER_READING: { label: string; url: string; note: string }[] = [
	{
		label: 'Nielsen & Chuang, Quantum Computation and Quantum Information',
		url: 'https://www.cambridge.org/9781107002173',
		note: 'Standard reference — Chapters 2 and 12 cover the CHSH inequality and QKD.',
	},
	{
		label: 'Renner, Security of QKD (2005 PhD thesis)',
		url: 'https://arxiv.org/abs/quant-ph/0512258',
		note: 'Information-theoretic security proofs for QKD beyond the textbook idealization.',
	},
	{
		label: 'Acín et al., Device-independent security of QKD against collective attacks',
		url: 'https://arxiv.org/abs/quant-ph/0702152',
		note: 'The theoretical lineage from E91 to modern device-independent QKD.',
	},
	{
		label: 'Farkas et al., Bell nonlocality is not sufficient for standard DI-QKD protocols (2021)',
		url: 'https://doi.org/10.1103/PhysRevLett.127.050503',
		note: 'A Bell violation alone need not yield a key with the standard reconciliation studied; this is a protocol-specific limit, not an impossibility result for all DI-QKD.',
	},
];
