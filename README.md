# crypto-lab-e91

## What It Is

An interactive simulation of **E91 (Ekert 1991)**, the entanglement-based quantum key distribution protocol. A source emits polarization-entangled photon pairs in the singlet state; the simulator assigns detected pairs with equal probability to a shared 45° key setting or to a Bell test with independently chosen analyzer angles; the joint statistics are checked against the **CHSH form of Bell's inequality**. Quantum mechanics allows |S| to reach the **Tsirelson bound 2√2 ≈ 2.828**, while any classical (local hidden-variable) theory is stuck at |S| ≤ 2. The modeled intercept-resend attack destroys the violation; observing or losing a violation alone is not a secret-key security verdict.

The protocol is the cousin of BB84 in the sibling [`crypto-lab-bb84`](https://systemslibrarian.github.io/crypto-lab-bb84/) demo. This page contrasts their tests: BB84 estimates bit errors; E91 estimates a Bell statistic. The engine is implemented from scratch in TypeScript using the standard textbook quantum-mechanical predictions for the singlet state, plus three additional channel models (depolarizing noise, analyzer misalignment, photon loss) so the demo can show **that a missing 2√2 is not by itself proof of an eavesdropper** — noise and calibration error can produce the same signature.

This is an **idealized educational simulation**, not a model of real photon-counting hardware. There is no detector dark-count model, no finite-key correction, no decoy-state analysis, no side-channel attacks. The math you see is the standard textbook math, decorated with sample-size-aware statistics (descriptive plug-in standard errors and conservative joint confidence bounds on |S|) so the Bell-test outcome depends on the data rather than a hard-coded threshold.

## When to Use It

- **Teaching how entanglement detects eavesdroppers** — the singlet's correlation exceeds anything a classical theory can produce, and Eve's measurement drags it back to classical.
- **Comparing E91 and BB84** — both distribute candidate key bits and sample correlations or errors. BB84 uses QBER to test disturbance; E91 tests CHSH correlations. Neither statistic by itself establishes a secret key.
- **Introducing CHSH, Tsirelson's bound, and Bell-test statistics** — including the lesson that the answer is a confidence interval, not a single number.
- **Distinguishing attack from ordinary degradation** — noise and misalignment can reduce |S| without Eve; independent, fair loss retains the expected correlation while reducing the sample and widening its interval.
- **Setting up device-independent QKD intuition** — DI-QKD descends directly from E91, but a Bell violation alone is insufficient for the key-security guarantee of a specific protocol.
- **Do NOT** use this as a model of a real quantum channel. It is faithful to the textbook idealization, not to lab hardware.
- **Do NOT** confuse QKD with post-quantum cryptography. QKD addresses *key distribution* over a quantum channel; it does not replace the larger PQC migration story (see the rest of the suite for that).

## Live Demo

**[systemslibrarian.github.io/crypto-lab-e91](https://systemslibrarian.github.io/crypto-lab-e91/)**

Inside the page:

- **Scenario chip strip** — five channel models you can flip between: ideal, intercept-resend Eve, depolarizing noise, misaligned analyzer, lossy channel. Each scenario has a one-line story and an expectation for |S| and key agreement; the parameterised ones (noise level, misalignment angle, detection efficiency) expose a slider.
- **Selective detection** — a separate exact eight-instruction local classical model compares all emitted rounds (|S| = 2) with a biased two-click sample (apparent |S| = 4, with only 25% of each setting pair retained). The detector gates use only local settings and a shared preassigned instruction. It illustrates the fair-sampling assumption, not a real-device attack or a QKD security proof.
- **Statistical Bell-test panel** — Bell violation observed / below classical bound / inconclusive, with the 95% interval for |S| spelled out. These labels classify the modeled Bell test, not a key.
- **CHSH gauge with confidence band** — visual marker for the measured |S|, dashed CI box, and labelled ticks at the classical bound (2) and Tsirelson's bound (2√2).
- **Expected vs measured correlation table** — the four E(aᵢ,bⱼ) with their theoretical value, measured value, simultaneous confidence bounds, descriptive plug-in standard error, and sample size. A `!` badge marks a model expectation outside the simultaneous bounds.
- **Candidate sifted-bit panel** — Alice / Bob bit strings from the dedicated 45° key setting, per-bit agreement coloring, measured vs expected agreement percentage. The bits are not a final secret key.
- **Round-by-round transcript (optional)** — first 50 rounds with bucket (CHSH / key), analyzer indices, angles in degrees, ±1 outcomes, and the product A·B.
- **The Bell test explained** — concept cards, the singlet correlation curve E(Δ) = −cos(2Δ) with CHSH points marked, and the five-step protocol flow.
- **E91 vs BB84** — six-row comparison table linking the sibling demo.
- **In the real world** — Bell (1964), Aspect (1982), Ekert (1991), loophole-free Bell (2015), Micius (2017), device-independent QKD (2022).
- **Sources & further reading** — primary references with DOIs, plus a "what this simulation does and does not model" caveat box.
- **[Challenge](#challenge-what-is-left-of-s)** — write a Python program that predicts |S| for six disturbed streams, and measure it over fresh games.

**Shareable runs**: the rounds, scenario, scenario knob value, seed, and transcript flag are mirrored to the URL hash. The "Copy link to this run" button gives you a deterministic URL that reproduces the exact run; "Copy results (CSV)" exports the summary and transcript to clipboard.

## Challenge: What Is Left of S?

The [Challenge panel](https://systemslibrarian.github.io/crypto-lab-e91/#challenge) lets students write and run Python in the page. It has one exercise, at advanced level.

| The program receives | It must return |
| --- | --- |
| six streams of entangled pairs, each with its channel (Eve, lost photons, noise, or a turned analyzer) and the strength of it | a list of six numbers: the size of the CHSH value S that Alice and Bob measure in each stream |

A game is won only when all answers agree with the lab. The lab computes no outcome before it has the answers. It then measures 200,000 pairs in each stream with the same engine as the exhibits. A prediction is right when it is at most 0.1 from the measured size and on the same side of 2, so that it says correctly whether the Bell check passes.

| Program | Predicted wins | Why |
| --- | --- | --- |
| The worked solution | every game | Eve leaves the square root of 2 at every angle, lost pairs change nothing, noise takes away its share, and a turned analyzer counts with twice its angle. |
| The starter | none | It knows only the undisturbed value, which is wrong for Eve in every game. |
| A program that says 2 for Eve, the classical limit | none | The limit is what a classical theory can reach at most. Eve's photons stay far below it. |
| The best guess from the names of the channels | about 1 in 3,200 | The strengths of the noise and the angles are new in every game. |

The page counts wins over 10 to 20 fresh games and shows the success rate with a 95% interval. An exception, a wrong return type or a timeout stops the run as an error and is never counted as a win. A right formula does not lose by bad luck: 0.1 is more than six standard deviations of the measured value.

The rules of the game are in `src/challenge/bell-value.ts`. Python runs in the browser with Pyodide, which is served from this site and is loaded only after the first run.

**Python kit.** The panel links to `e91-python-kit.zip`, which plays the same game on your own computer. It needs Python 3.10 or newer and nothing else. Its source is in [`python/`](python/), with its own [README](python/README.md).

## What Can Go Wrong

- **Source phase and analyzer angle are different.** Fine-structure splitting in an entangled-photon source can change the relative phase of the emitted state. Here the misalignment control rotates Bob’s analyzer. Candidate-bit agreement is the fraction of matching sifted bits in this model. [E91 source and orientation study](https://arxiv.org/abs/2412.03753).
- **A missing 2√2 is ambiguous.** Eavesdropping, noise and misalignment can reduce the expected |S| in this model. Independent loss leaves the expectation unchanged but can make the evidence inconclusive. The simulator reports a Bell-test outcome and displays candidate bits. Acceptance or rejection of a final key requires a separate protocol rule.
- **A Bell pass is not a key.** The five-step panel displays candidate sifted bits from a preselected shared 45° setting and tests separate CHSH rounds. Its confidence interval addresses the modeled correlations under independent-trial and fair-sampling assumptions; it neither certifies an untrusted source nor establishes a finite-key secret. Real QKD needs authenticated public discussion, error reconciliation, privacy amplification with an entropy bound, and a security proof for its devices and protocol.
- **Finite-key effects.** Real E91 needs finite-key security corrections and enough rounds for the CI to tighten; a small sample can leave the verdict inconclusive or misleading (this demo models the statistics but not full finite-key proofs).
- **Detector side-channels (real hardware).** Physical implementations face detector-blinding, timing, and efficiency-loophole attacks that an idealized simulation does not capture.
- **Unauthenticated classical channel.** The public discussion/sifting channel must be authenticated; without it, a man-in-the-middle can defeat QKD regardless of the Bell test.
- **The detection-efficiency (loss) loophole.** Low detection efficiency can let a local hidden-variable model fake a Bell violation, so loss must be accounted for in any real security claim.
- **Fair loss and selective loss differ.** The channel slider discards pairs independently of settings and outcomes, which leaves expected |S| unchanged. The separate exact classical model filters coincidences by local detector rules and can fake an apparent violation on a biased subset. See [Larsson, *Loopholes in Bell Inequality Tests of Local Realism* (2014)](https://arxiv.org/abs/1407.0363); a loophole-aware protocol must handle missing rounds, and real device-independent QKD needs much more than this comparison.

## Real-World Usage

- **Device-independent QKD.** E91 is a conceptual ancestor of DI-QKD. Formal security also depends on the protocol, observed errors, reconciliation, finite-key bounds and physical assumptions; a violation by itself is not sufficient.
- **Entanglement-based QKD experiments.** Laboratory and field demonstrations distribute entangled photon pairs. In protocols that use CHSH, the statistic supplies evidence for a protocol-specific security analysis.
- **Satellite QKD.** In 2017 the Micius satellite distributed entangled photon pairs to two ground stations in China 1,203 km apart, where the pairs violated a Bell inequality by 2.37 ± 0.09 under strict Einstein locality conditions; that experiment distributed entanglement, not a key ([Yin et al., *Science* 356, 1140](https://doi.org/10.1126/science.aan3211)). Entanglement-based QKD between two Micius ground stations 1,120 km apart followed in 2020, at a finite secret-key rate of 0.12 bits per second ([Yin et al., *Nature* 582, 501](https://doi.org/10.1038/s41586-020-2401-y)). The intercontinental 2018 link was not entanglement-based: Micius acted as a trusted relay, XORing two decoy-state prepare-and-measure keys to join ground stations 7,600 km apart in China and Austria ([Liao et al., *PRL* 120, 030501](https://doi.org/10.1103/PhysRevLett.120.030501)).
- **Loophole-free Bell tests.** Experiments such as Hensen et al. (2015) closed the detection and locality loopholes, underpinning the security argument E91 relies on.
- **Bell-test-certified randomness.** The same Bell-violation certificate used in E91 is used to certify randomness in device-independent randomness expansion.

## How to Run Locally

```bash
git clone https://github.com/systemslibrarian/crypto-lab-e91
cd crypto-lab-e91
npm install
npm run dev
```

## Statistical interpretation of S

The CHSH parameter `S = E(a₁,b₁) + E(a₁,b₂) + E(a₂,b₁) − E(a₂,b₂)` combines four sample means. Each ±1 product becomes a Bernoulli observation via `X = (A·B + 1)/2`. Hoeffding's inequality gives `P(|p̂ − p| > ε) ≤ 2 exp(−2nε²)`. Allocate `.05/4` error to each setting, choose `ε = √(ln(160)/(2n))`, and transform `p̂ ± ε` back to correlation bounds, intersected with the known domain `[-1,1]`.

The union bound gives **at least 95% simultaneous coverage** of all four correlations. Add the first three lower/upper endpoints and subtract the fourth upper/lower endpoints to get signed S bounds; then map that whole interval through absolute value, using zero as the lower bound if it crosses zero. This is a conservative finite-sample interval, not a clipped Wald approximation or a claim of exactly 95% coverage. All-identical finite samples keep nonzero width. An unobserved setting retains `[-1,1]`; its measured value and standard error are unobserved, exported as empty CSV cells, and the verdict is inconclusive. With zero sifted bits the key-agreement fraction also has no measurement. Its CSV field is empty and the model expectation remains visible. The gauge spans the algebraic bound 4, so a sparse estimate above the expected quantum bound remains visible.

The Bell-test outcome compares these bounds with 2: “Bell violation observed” requires the lower bound above 2, “Below classical bound” the upper bound below 2, and “Inconclusive” otherwise or whenever a setting is missing. Noise and misalignment can lose the violation too; this does not identify Eve. The engine retains legacy internal identifiers `secure` and `compromised` for compatibility; they mean only the stated interval comparison. CSV exports use `bell_test_outcome` and scoped values. The retained plug-in `SE(E) = √((1 − E²)/n)` and root-sum-square `SE(S)` are descriptive, never confidence radii. A zero plug-in SE is not certainty.

Coverage assumes independent observations in a **fixed run**, conditioned on setting counts with the simulator's setting/outcome-independent loss. It does not apply to arbitrary detector selection, adversarial device memory, or repeatedly testing until a favorable result appears. The seed makes a run repeatable. A physical Bell test also requires measurement settings independent of the source and its hidden variables. Deterministic replay cannot certify this measurement independence. [Randomness requirements for CHSH tests](https://arxiv.org/abs/1409.7875). This remains a teaching model, not a finite-key or device-independent QKD security proof. See [Bartlett's lecture 12, §4.2](https://people.eecs.berkeley.edu/~bartlett/courses/281b-sp08/12.pdf) for the concentration bound.

## Testing

`scripts/engine.test.mjs` is the source of truth for the engine. It covers:

- The singlet correlation function returns textbook values.
- The theoretical S for each scenario matches the textbook closed form (`2√2`, `√2` under intercept-resend at π/8, `(1−p)·2√2` under depolarizing noise, `2√2·cos(2δ)` under misalignment, and unchanged under loss).
- The theoretical key agreement at aligned bases matches its closed form per scenario.
- `runE91` converges to the predicted |S| within 0.05 for 30k seeded rounds across all five scenarios.
- The confidence-aware Bell-test outcome classifies seeded runs on opposite sides of the classical bound, and the legacy `eve: true / false` flag still selects the right scenario.
- The transcript respects its cap, labels CHSH vs key buckets, and records consistent product = A·B.
- Joint confidence bounds stay nondegenerate at finite all-identical samples; missing/partial settings and the supported sparse-loss example are inconclusive. Exact binomial enumeration checks the per-setting noncoverage budget over small sample sizes; this numerical control supplements the Hoeffding/union-bound derivation. Impossible counts are rejected.
- Per-correlation descriptive standard errors and S confidence bounds are populated; browser controls check table/verdict/gauge/CSV agreement, algebraic limits and model-discrepancy badges.
- `effectiveRounds` for the lossy channel matches `rounds · η²` to within sampling noise.
- `resolveScenario` accepts both ID strings and partial-override objects.

The Challenge adds:

- 11 unit tests: scenarios worked out by hand and run with the lab's own code, the win and lose check, fresh scenarios, and every refused answer.
- 15 tests of the Python kit, which run with `npm test` and need only Python 3.10 or newer.
- 13 browser tests that run real Python in the page, with an axe check of the finished panel at three widths.
- `npm run test:challenge-mutations`, which makes 5 deliberate mistakes in the rules, one at a time, and requires a named test to fail for each. The record is `mutation-evidence-challenge.json`.

One workflow does both. `.github/workflows/deploy.yml` has a `build` job that runs `npm test`, `npm run build` and the Chromium accessibility gate on every push and pull request, and a `deploy` job that ships `dist/` to GitHub Pages on push to `main` and names `build` in `needs:`. The Dependabot auto-merge names the same job, so a bump cannot merge against a lighter gate than the one the deploy runs.

## Sources

Primary references are also listed on the live page with DOIs. The most load-bearing:

- J. S. Bell. *On the Einstein Podolsky Rosen paradox.* Physics 1, 195 (1964).
- J. F. Clauser, M. A. Horne, A. Shimony, R. A. Holt. *Proposed experiment to test local hidden-variable theories.* PRL 23, 880 (1969).
- B. S. Cirel'son. *Quantum generalizations of Bell's inequality.* Lett. Math. Phys. 4, 93 (1980).
- A. K. Ekert. *Quantum cryptography based on Bell's theorem.* PRL 67, 661 (1991).
- B. Hensen et al. *Loophole-free Bell inequality violation.* Nature 526, 682 (2015).
- J. Yin et al. *Satellite-based entanglement distribution over 1200 km.* Science 356, 1140 (2017).
- S.-K. Liao et al. *Satellite-relayed intercontinental quantum network.* PRL 120, 030501 (2018).
- J. Yin et al. *Entanglement-based secure quantum cryptography over 1,120 kilometres.* Nature 582, 501 (2020).
- D. P. Nadlinger et al. *Experimental QKD certified by Bell's theorem.* Nature 607, 682 (2022).
- W. Zhang et al. *A device-independent QKD system for distant users.* Nature 607, 687 (2022).

Standard textbook treatment: Nielsen & Chuang, *Quantum Computation and Quantum Information* (Cambridge), Chapters 2 and 12. For QKD security proofs beyond the idealization, see Renner's 2005 thesis [`arxiv.org/abs/quant-ph/0512258`](https://arxiv.org/abs/quant-ph/0512258).

For why nonlocality alone does not imply a key from standard device-independent protocols, see Farkas et al., [*Bell Nonlocality Is Not Sufficient for the Security of Standard Device-Independent Quantum Key Distribution Protocols*](https://doi.org/10.1103/PhysRevLett.127.050503), *Physical Review Letters* 127, 050503 (2021). Their result is conditional on the protocols and reconciliation studied; it does not say that all DI-QKD is impossible.

---

*Part of the [Crypto Lab](https://crypto-lab.systemslibrarian.dev/) suite.*

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

The research papers and specifications behind this lab: where each construction comes from, the attacks and analyses that test it, and the standards it follows. Each note says what that source adds to this lab.

- **E91 protocol paper.** Artur K. Ekert. Quantum cryptography based on Bell’s theorem. Physical Review Letters 67, 1991, pp. 661-663. [doi:10.1103/physrevlett.67.661](https://doi.org/10.1103/physrevlett.67.661). The original 1991 journal paper introducing the protocol modeled by the lab.
- **BB84 comparison protocol.** Charles H. Bennett, Gilles Brassard. Quantum cryptography: Public key distribution and coin tossing. Theoretical Computer Science 560, pp. 7–11, 2014. [doi:10.1016/j.tcs.2014.05.025](https://doi.org/10.1016/j.tcs.2014.05.025). The BB84 paper supplies the prepare-and-measure comparison to the lab’s entanglement-based protocol. This citation uses the 2014 journal edition of the earlier contribution.
- **Two-state QKD comparison.** Charles H. Bennett. Quantum cryptography using any two nonorthogonal states. Physical Review Letters 68, pp. 3121–3124, 1992. [doi:10.1103/PhysRevLett.68.3121](https://doi.org/10.1103/PhysRevLett.68.3121). B92 is the original two-state QKD construction, useful for comparing protocol families and state choices. It is not the entanglement/Bell-test protocol simulated here.
- **BB84 security-proof model.** Peter W. Shor, John Preskill. Simple Proof of Security of the BB84 Quantum Key Distribution Protocol. Physical Review Letters 85, pp. 441–444, 2000. [doi:10.1103/PhysRevLett.85.441](https://doi.org/10.1103/PhysRevLett.85.441). The BB84 proof is comparison reading for the assumptions and classical postprocessing needed in a complete QKD security argument. It is not a proof of this E91 simulator or of security with untrusted devices.
- **Original CHSH criterion.** John F. Clauser, Michael A. Horne, Abner Shimony, Richard A. Holt. Proposed Experiment to Test Local Hidden-Variable Theories. Physical Review Letters 23, pp. 880–884, 1969. [doi:10.1103/PhysRevLett.23.880](https://doi.org/10.1103/PhysRevLett.23.880). The original CHSH criterion is component reading for the Bell test displayed by the lab. A correlation criterion by itself is distinct from a complete secret-key security proof.
- **Eavesdropping on E91 in the laboratory.** D. S. Naik, C. G. Peterson, A. G. White, A. J. Berglund, P. G. Kwiat. Entangled State Quantum Cryptography: Eavesdropping on the Ekert Protocol. Physical Review Letters 84, pp. 4733–4736, 2000. [doi:10.1103/PhysRevLett.84.4733](https://doi.org/10.1103/PhysRevLett.84.4733). Runs Ekert’s protocol on polarization-entangled photons and tries several eavesdropper strategies against its Bell-inequality check, which made each one readily apparent: the check that the lab’s intercept-resend Eve scenario models.
- **Faking a Bell violation with classical light.** Jonathan Jogenfors, Ashraf Mohamed Elhassan, Johan Ahrens, Mohamed Bourennane, Jan-Åke Larsson. Hacking the Bell test using classical light in energy-time entanglement–based quantum key distribution. Science Advances 1(11), e1500793, 2015. [doi:10.1126/sciadv.1500793](https://doi.org/10.1126/sciadv.1500793). Shows that, with standard avalanche photodetectors, tailored pulses of classical light can fake a Bell value of up to 3.63, above the quantum bound, in energy-time entanglement QKD without leaving a trace: a hardware counterpart to the lab’s selective-detection example, where a biased sample shows |S| = 4.
- **Device-independent security from the Bell violation.** Antonio Acín, Nicolas Brunner, Nicolas Gisin, Serge Massar, Stefano Pironio, Valerio Scarani. Device-Independent Security of Quantum Cryptography against Collective Attacks. Physical Review Letters 98, 230501, 2007. [doi:10.1103/PhysRevLett.98.230501](https://doi.org/10.1103/PhysRevLett.98.230501). Finds the optimal collective attack when nothing is assumed about how the devices work and bounds the eavesdropper’s information by the size of the Bell violation: the step from the |S| this lab measures to a security statement, which the simulator does not take.

<!-- END GENERATED FURTHER READING -->

## Related demos

<!-- BEGIN GENERATED RELATED DEMOS -->

- [BB84](https://systemslibrarian.github.io/crypto-lab-bb84/)
- [Shor](https://systemslibrarian.github.io/crypto-lab-shor/)
- [Grover](https://systemslibrarian.github.io/crypto-lab-grover/)
- [PQ Families](https://systemslibrarian.github.io/crypto-lab-pq-families/)

<!-- END GENERATED RELATED DEMOS -->

The page and these two lists share `src/reading.json` and `src/related.json`. Run `npm run reading:write` in the application directory after editing either; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.
