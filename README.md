# ConceptLens

**Know which idea went wrong.**

ConceptLens is a static, offline-first web app that diagnoses the likely misconception behind a student's wrong answer or reasoning. It shows the prerequisite concept map with the weak link in red, explains why the wrong idea feels right, and gives a 2-minute fix-it lesson with a re-check question.

Built by **Udipta Patgiri** (high school student, Kolkata, India) for **ConstructEd 2026**, track **"Understand and Diagnose"**.

- No backend, no paid API, no build step.
- Pure vanilla HTML, CSS and JavaScript.
- A real scikit-learn model, exported to JSON and run fully in the browser.
- Works offline as a PWA after the first load.
- Explanations in **English** or **Hinglish** (one toggle).

---

## What it does

1. **Pick a topic.** Eight CBSE Class 6–10 topics: Fractions, Integers, Algebraic expressions, Ratio and proportion, Force and motion, Light, Electricity, Acids and bases.
2. **Answer 6 diagnostic MCQs per topic.** Every wrong option is tagged with one specific misconception. A free-text "Explain your reasoning" box asks for one line, in English or Hinglish.
3. **Get a diagnosis.** A real TF-IDF + logistic regression model reads the reasoning text. ConceptLens shows:
   - the likely misconception name and a **confidence percentage** (the model's probability),
   - why the wrong idea feels right,
   - the **trigger words** highlighted in the student's own reasoning,
   - an **SVG prerequisite concept map** with the weak node and weak edge in red,
   - a **2-minute fix-it micro lesson** with worked example and tip,
   - a **re-check question** to confirm the fix.
4. **Track progress locally.** Per-topic mastery, daily streak, mastered vs weak topics, recent sessions, and a re-check result. Everything is stored in `localStorage`.
5. **Teacher view.** A table of common misconceptions across all sessions on the device, with topic filter and CSV export.
6. **How it works page.** Explains the model, the diagnosis rules, privacy and offline use, and shows the real per-concept test scores from the exported model.

---

## Run it

The app is fully static. From the project folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly with `file://` mostly works, but browsers block `fetch()` of `js/model.json` and disable service workers on `file://`. Use a local server (or any static host) for the full experience.

**Install / offline:** serve over `https://` or `localhost`, open the app once, then use the browser's install prompt. `sw.js` caches the app shell, all scripts, styles, icons and `js/model.json`, so later visits work with no internet. The app also works when opened from the browser cache in offline mode.

**Tests:**

```bash
node tests/node.test.js          # Node runner, no dependencies
# browser runner: serve the folder, then open http://localhost:8000/tests/tests.html
```

**Retrain the model (optional):**

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt      # scikit-learn==1.10.0
.venv/bin/python tools/train_model.py
node tests/node.test.js
```

`tools/train_model.py` regenerates three files from `data/*.csv`:

- `js/model.json` — weights, vocabularies, IDF vectors, metrics and metadata for the browser,
- `docs/MODEL_REPORT.md` — the evaluation report (fully generated, never hand-edited),
- `tests/parity_fixtures.js` — 40 held-out examples with the Python probabilities, used by both test runners to verify that the JavaScript inference matches scikit-learn.

**Regenerate icons (optional):** `python3 tools/make_icons.py` (standard library only).

---

## Project layout

```
index.html                  single-page app shell
manifest.webmanifest        PWA manifest
sw.js                       service worker (offline cache)
css/styles.css              mobile-first light/dark accessible styles
icons/                      generated PWA icons (PNG + SVG)
js/
  model.json                exported scikit-learn model (883 KB)
  inference.js              pure JS TF-IDF + softmax inference (no deps)
  content-*.js              10 misconceptions: why, triggers, fix-it lesson, re-check, map links (EN + Hinglish)
  topics-*.js               8 topics, concept-map labels, 48 diagnostic questions
  strings.js                English / Hinglish interface strings
  conceptmap.js             SVG prerequisite map with weak link
  diagnose.js               diagnosis rules + trigger-word highlighting
  store.js                  localStorage progress, mastery, streak, teacher stats
  app-core.js               router, home, dashboard, teacher, how-it-works, summary
  app-quiz.js               quiz flow, diagnosis panel, re-check, session finish
data/
  maths_reasoning.csv       360 hand-written reasoning examples (6 misconceptions)
  science_reasoning.csv     240 hand-written reasoning examples (4 misconceptions)
tools/
  train_model.py            scikit-learn training + export + report generator
  make_icons.py             PNG icon generator (stdlib only)
docs/MODEL_REPORT.md        generated evaluation report (real numbers only)
tests/
  test-suite.js             shared assertions (36 tests)
  node.test.js              Node runner
  tests.html                browser runner
  parity_fixtures.js        generated Python predictions for parity checks
README.md · SUBMISSION.md · DEMO_SCRIPT.md · LICENSE · requirements.txt
```

---

## Topics and misconceptions

| Topic | Misconception IDs |
|---|---|
| Fractions | `frac_add_across` (adds numerators and denominators straight across), `frac_bigger_den` (bigger denominator means bigger fraction) |
| Integers | `integer_sign_rules` (treats minus as "take away", ignores sign rules) |
| Algebraic expressions | `algebra_unlike_terms` (combines unlike terms), `algebra_minus_distribution` (multiplies only the first term / drops the minus) |
| Ratio and proportion | `ratio_additive` (changes a ratio by adding the same number to both parts) |
| Force and motion | `force_continuous_force` (thinks motion needs a continuous force) |
| Light | `light_eye_emission` (thinks eyes send out light to see) |
| Electricity | `current_used_up` (thinks current is used up in a circuit) |
| Acids and bases | `acid_strong_concentrated` (confuses strong acid with concentrated acid) |

Each topic has 6 diagnostic questions with 3–4 options: one correct option and every wrong option tagged with a misconception of that topic. Each misconception also has its own re-check question.

---

## The model (real ML, not a lookup table)

- **Data:** 600 hand-written short student-reasoning examples, 60 per misconception, in English, Hinglish or a mix. Source files: `data/maths_reasoning.csv`, `data/science_reasoning.csv`. A keyword heuristic counts 385 of 600 examples (64.2%) as containing at least one Roman-Hindi word.
- **Features:** TF-IDF over word unigrams + bigrams (`ngram_range=(1, 2)`, `sublinear_tf=True`, 3,338 terms) plus TF-IDF over character 2–5-grams with the `char_wb` analyser (`min_df=2`, 5,071 terms). Each block is L2-normalised separately.
- **Classifier:** multinomial logistic regression (`solver="lbfgs"`). Regularisation `C` is chosen from `[0.25, 0.5, 1, 2, 4, 8, 16]` by 4-fold stratified cross-validation **on the training split only**; selected `C = 8.0` (mean CV macro F1 0.9770 ± 0.0148).
- **Split:** stratified 80/20 held-out split, `random_state=42`: 480 train / 120 test. No text appears in both splits (asserted in the script).
- **Held-out test results** (computed by `tools/train_model.py`, see [docs/MODEL_REPORT.md](docs/MODEL_REPORT.md)):

  | Metric | Value |
  |---|---|
  | Accuracy | **95.00%** (114 of 120) |
  | Macro precision / recall / F1 | **0.9526 / 0.9500 / 0.9499** |
  | Weighted precision / recall / F1 | 0.9526 / 0.9500 / 0.9499 |
  | Misclassified test examples | 6 of 120 |

  Weakest classes: `integer_sign_rules` and `algebra_unlike_terms` (F1 0.833 and 0.880). The full per-class table, confusion matrix and all 6 misclassified examples are in the report, together with honest limitations.
- **Browser inference:** `js/inference.js` rebuilds tokenisation, word n-grams, `char_wb` n-grams with word padding, sublinear TF, smooth IDF, per-block L2 normalisation, linear scores and softmax by hand. It reproduces the scikit-learn predictions on 40 held-out parity examples with **0 label mismatches** and a maximum absolute probability difference of **0.0000023**.

**What the confidence percentage means:** it is the softmax probability the model gives to the diagnosed misconception for the student's reasoning text. No number is invented for display. If the model is unavailable, the app falls back to the tagged wrong option and shows confidence as "—".

---

## Diagnosis rules

- **Wrong option, model agrees** (tagged misconception is the model's top topic misconception with probability ≥ 0.40): diagnosed class = option tag, basis "both", confidence = model probability.
- **Wrong option, reasoning differs** (model gives another misconception of the same topic probability ≥ 0.60): diagnosed class = that misconception, basis "reasoning".
- **Wrong option, weak text signal:** diagnosed class = option tag, basis "answer", confidence = the model's probability for that tag (shown as-is, even if low).
- **Correct option:** always reported as correct with no misconception label. (An earlier "right answer, shaky reasoning" rule was removed after testing showed it false-flagged correct explanations, because the classifier was trained only on wrong reasoning.)

Mastery = percentage of diagnostic questions answered correctly in a topic. A topic is **mastered** at ≥ 80% with at least 4 answers, **weak** below 60%, otherwise **developing**. The daily streak counts consecutive calendar days with at least one finished session.

---

## Privacy, offline and accessibility

- No backend, no analytics, no external fonts or CDNs. All data stays in the browser.
- Free-text reasoning is analysed in the page and **never stored or uploaded**. Sessions store scores, misconception IDs, confidence percentages and re-check results only (the last 200 sessions are kept).
- Service worker cache name: `conceptlens-v1.0.1`. Bump it in `sw.js` whenever a cached file changes.
- Accessible markup: skip link, landmarks, labelled controls, `aria-live` errors, visible focus styles, keyboard-operable options and re-check buttons, focus moved to the diagnosis heading after checking an answer, `role="radiogroup"`, colour-independent labels, `prefers-reduced-motion` support, light/dark/auto theme.

---

## Author, licence and disclosure

Built by **Udipta Patgiri**, Kolkata, India, for ConstructEd 2026. AI assistance was used for coding and content drafting, as disclosed in [SUBMISSION.md](SUBMISSION.md). Code is released under the [MIT License](LICENSE).
