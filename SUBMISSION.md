# ConceptLens — ConstructEd 2026 submission

**Track:** Understand and Diagnose
**Author:** Udipta Patgiri, high school student, Kolkata, India
**Tagline:** Know which idea went wrong.
**Live form:** static PWA — runs from any folder or static host, no backend

---

## 1. The problem

Students get an answer wrong, see a red cross, and move on. The red cross tells them **that** they are wrong, not **which idea** they misunderstood. A teacher with 40 students cannot read every reasoning line after every test. So the same hidden gaps survive: adding denominators in fractions, thinking motion needs a continuous force, believing that eyes send out light, confusing "strong acid" with "concentrated acid".

Most ed-tech tools either mark answers right or wrong, or need internet and paid AI APIs. Both are poor fits for a classroom in India where phones are shared, data is limited, and students explain their thinking in a mix of English and Hinglish.

## 2. Inspiration

The idea came from a simple observation: when a student writes *"1/2 + 1/3 = 2/5, I added the top numbers and the bottom numbers"*, the mistake is not random. It follows a rule the student believes is correct. If a tool can name that rule, explain why it feels right, show the prerequisite idea that is missing, and repair it in two minutes, the next red cross becomes a lesson instead of a dead end.

The ConstructEd 2026 track "Understand and Diagnose" asks for exactly this: not just evaluation, but understanding. Hinglish was added because that is how students actually talk about the mistake in a classroom in Kolkata.

## 3. What it does

- **8 topics** — Fractions, Integers, Algebraic expressions, Ratio and proportion, Force and motion, Light, Electricity, Acids and bases — each with **6 diagnostic MCQs** (48 questions in total, CBSE Class 6–10 level). Every wrong option is tagged with one specific misconception from that topic.
- **Reasoning box** — the student writes one line: "Explain your reasoning", in English or Hinglish.
- **Diagnosis** — a real machine-learning model reads that line and the app shows:
  - the **misconception name** and a **confidence percentage** (the model's probability),
  - **why the wrong idea feels right**,
  - **trigger words** highlighted inside the student's own reasoning,
  - an **SVG prerequisite concept map** with the weak node and weak edge in red (`Weak link: ...`),
  - a **2-minute fix-it micro lesson** (4 steps, a worked example, a quick tip),
  - a **re-check question** with instant feedback and explanation.
- **Student dashboard** — per-topic mastery bars, mastered / developing / weak status, current and best daily streak, overall accuracy and recent sessions.
- **Teacher view** — misconceptions ranked across all sessions on the device, with times diagnosed, sessions affected, share of sessions, topic filter, and **CSV export** for a spreadsheet or a class report.
- **How it works page** — the four-step flow, the diagnosis rules, the real model numbers (read from the exported model), privacy notes and test commands.
- **English / Hinglish toggle** — switches every explanation, lesson, re-check explanation, feedback line and interface label between English and Hinglish (Roman script). Questions stay in exam English.
- **Offline PWA** — installable, service-worker cached, works with no internet after the first load.
- **Accessible and dark-friendly** — light / dark / auto theme, skip link, keyboard-operable options, live error messages, focus moved to the diagnosis heading, reduced-motion support.

## 4. A session in 60 seconds

1. Open the app. Pick **Fractions**.
2. Question 1: *What is 1/2 + 1/3?* Choose `2/5`. Type: *"I added the top numbers and the bottom numbers, so 1+1=2 and 2+3=5."*
3. ConceptLens evaluates the option tag (`frac_add_across`) and the reasoning with the model (top class `frac_add_across`). It diagnoses **"Adds numerators and denominators straight across"** at **89% confidence** (this exact test session gave 89%), highlights *"added the top"* and *"bottom numbers"*, and marks **Add unlike fractions** as the weak link after **Equivalent fractions** on the concept map.
4. The student reads why the idea feels right (fractions look like two whole numbers stacked), follows the 2-minute lesson (1/2 = 3/6, 1/3 = 2/6, total 5/6) and answers the re-check (1/4 + 1/2 = 3/4).
5. After 6 questions the summary shows the score, mastery change and the misconceptions found with re-check status. The dashboard updates mastery and the streak; the teacher view adds the misconception counts.

## 5. How it works

### Content and diagnostic design

Each of the 10 misconceptions is a full record: name, "why it feels right" (English + Hinglish), trigger words, a 4-step fix-it lesson with worked example and tip, a re-check MCQ with explanation, and its weak node + weak edge on the topic's concept map. Each topic has a 5-node prerequisite chain (four steps plus one branch) and 6 questions. Every wrong option carries exactly one misconception ID from its topic; a content test enforces this.

### Diagnosis rules

The option choice and the reasoning text are two signals:

1. **Wrong option + agreeing model** (the tagged misconception is the top topic misconception with probability ≥ 0.40): diagnosed class = option tag, basis "both", confidence = model probability.
2. **Wrong option + strongly different reasoning** (another misconception of the same topic at ≥ 0.60): the diagnosis follows the reasoning and says so.
3. **Wrong option + weak text signal**: diagnosis uses the option tag; confidence is the model's probability for that tag, and the interface says the text signal was weak.
4. **Correct option**: always reported as correct, never labelled with a misconception.

The confidence percentage is always a real model probability for the diagnosed class (or "—" when the model could not run).

### Progress and teacher view

`localStorage` holds per-topic attempts, correct counts and sessions, the daily streak, misconception hit counts, and the last 200 sessions. Mastery = correct ÷ attempts. Mastered = ≥ 80% with at least 4 answers; weak = below 60%. The teacher view aggregates misconception hits across sessions and exports CSV. No text the student types is stored.

### Offline

`manifest.webmanifest` + `sw.js` (cache `conceptlens-v1.0.1`) cache the app shell, all scripts, styles, icons and `js/model.json`. The model is parsed once in the page; diagnosis then runs in milliseconds with no network.

## 6. Data and model

### The dataset

- **600 hand-written short student-reasoning examples**, balanced: **60 per misconception**, across **10 misconception labels**.
- Written in English, Hinglish and a mix. A keyword heuristic counts **385 of 600 (64.2%)** examples as containing at least one Roman-Hindi word.
- Files: `data/maths_reasoning.csv` (360 rows, 6 misconceptions) and `data/science_reasoning.csv` (240 rows, 4 misconceptions). Columns: `text,label`.
- The loader rejects duplicate texts; the split is stratified; the script asserts that train and test share no text.
- **Honest note:** the data is synthetic and written by the author (with AI assistance), not collected from real students. It was written to cover the common wrong explanations for each misconception, including typical wrong numerical results.

### Features and training (`tools/train_model.py`)

- **Word TF-IDF:** unigrams + bigrams, `token_pattern=(?u)\b\w\w+\b`, lowercase, sublinear TF, L2-normalised — **3,338 terms**.
- **Character TF-IDF:** `char_wb` analyser, 2–5-grams, lowercase, `min_df=2`, sublinear TF, L2-normalised — **5,071 terms**. This block helps with spelling variants and Hinglish word shapes.
- **Classifier:** multinomial logistic regression, `solver="lbfgs"`, `alpha = 1/C` (scikit-learn 1.10). Environment: Python 3.12.3, scikit-learn 1.10.0, NumPy 2.5.5, SciPy 1.18.1.
- **Split:** stratified 80/20 with `random_state=42`: **480 train / 120 test** (12 test examples per class).
- **Model selection:** `C` chosen from `[0.25, 0.5, 1, 2, 4, 8, 16]` by 4-fold stratified cross-validation on the **training split only**, scoring macro F1. The test split was used once, at the end.

### Export and browser inference

The script exports vocabularies, IDF vectors, weights (rounded to 5 decimals), intercepts and metrics to `js/model.json` (883,469 bytes). `js/inference.js` re-implements the whole pipeline in plain JavaScript: lowercase, sklearn-compatible word tokenisation, word unigrams/bigrams, `char_wb` n-grams with word padding and short-word handling, sublinear TF, smooth IDF, per-block L2 normalisation, linear scores and softmax. The exported model file's SHA-256 is recorded in the report.

## 7. Evaluation (real numbers)

All numbers below were produced by running the code in this repository; nothing is typed in by hand. Full report: [docs/MODEL_REPORT.md](docs/MODEL_REPORT.md), generated by `tools/train_model.py`.

**Cross-validation on the training split (macro F1):**

| C | mean CV macro F1 | std |
|---|---|---|
| 0.25 | 0.9620 | 0.0148 |
| 0.5 | 0.9708 | 0.0149 |
| 1.0 | 0.9708 | 0.0149 |
| 2.0 | 0.9729 | 0.0180 |
| 4.0 | 0.9749 | 0.0176 |
| **8.0 (selected)** | **0.9770** | **0.0148** |
| 16.0 | 0.9750 | 0.0155 |

**Held-out test split (120 examples, never used for training or model selection):**

| Metric | Value |
|---|---|
| Accuracy | **95.00%** (114 / 120) |
| Macro precision / recall / F1 | **0.9526 / 0.9500 / 0.9499** |
| Weighted precision / recall / F1 | 0.9526 / 0.9500 / 0.9499 |
| Misclassified | 6 of 120 |

**Per-class test results:**

| Misconception | Precision | Recall | F1 | n |
|---|---|---|---|---|
| `acid_strong_concentrated` | 1.0000 | 1.0000 | 1.0000 | 12 |
| `algebra_minus_distribution` | 1.0000 | 0.8333 | 0.9091 | 12 |
| `algebra_unlike_terms` | 0.8462 | 0.9167 | 0.8800 | 12 |
| `current_used_up` | 1.0000 | 1.0000 | 1.0000 | 12 |
| `force_continuous_force` | 1.0000 | 1.0000 | 1.0000 | 12 |
| `frac_add_across` | 0.9231 | 1.0000 | 0.9600 | 12 |
| `frac_bigger_den` | 0.9231 | 1.0000 | 0.9600 | 12 |
| `integer_sign_rules` | 0.8333 | 0.8333 | 0.8333 | 12 |
| `light_eye_emission` | 1.0000 | 1.0000 | 1.0000 | 12 |
| `ratio_additive` | 1.0000 | 0.9167 | 0.9565 | 12 |

**What the 6 errors were:** two `algebra_minus_distribution` examples with a leading minus (`-(3 - x) = -3 - x`) were predicted as `integer_sign_rules`. One `algebra_unlike_terms` example (`3m + 4n = 7mn`) was predicted as `frac_add_across`. One `ratio_additive` example (`2:7 = 4:9 kyunki 2+2=4 aur 7+2=9`) was predicted as `algebra_unlike_terms`. `integer_sign_rules` lost one example to `algebra_unlike_terms` (`-9 + 2 = -11`) and one to `frac_bigger_den` (`-9 > -4`). All six errors are listed with their probabilities in the report. They are honest mistakes between related ideas, not hidden.

**JavaScript parity with scikit-learn:** the 40 held-out fixtures in `tests/parity_fixtures.js` (4 per class, with the Python prediction and all 10 probabilities) are re-scored by `js/inference.js` in both test runners: **0 top-label mismatches**, **maximum absolute probability difference 0.0000023** (weights in `js/model.json` are rounded to 5 decimals).

**Automated tests:** the shared suite has **36 tests** covering model/metadata consistency, Python–JavaScript parity, tokenisation and n-gram edge cases, fresh reasoning examples in English and Hinglish, content integrity (48 questions, tagged wrong options, bilingual catalogue, map labels fit), SVG map output and escaping, diagnosis rules, trigger-word highlighting and injection safety, and the store (mastery thresholds, streak with day gaps, teacher aggregation, 200-session cap, corrupt data recovery).

- `node tests/node.test.js` → **36/36 passed, 0 failed**.
- `tests/tests.html` in a real browser (served over HTTP) → **36/36 passed, 0 failed**.

**Browser flow checks (real browser, final build):** a Fractions session was completed with two wrong answers and four correct ones: both wrong answers were diagnosed (`89%` and `76%`), both re-checks were correct, the correct answers were never labelled with a misconception, and the summary showed 4/6 (67%). An Electricity session gave `99%` diagnoses for `current_used_up`. The same flow also verified form validation, keyboard focus movement, language toggle, theme toggle, and that the concept map scrolls sideways inside its card on a 390 px phone screen without page overflow.

## 8. Challenges

1. **Making the browser agree with scikit-learn.** The exported model is only useful if the JS features match Python exactly. Re-implementing the `char_wb` analyser (whitespace collapsing, per-word space padding, the short-word break rule), sublinear TF, smooth IDF and separate L2 normalisation per FeatureUnion block needed a careful read of the library source. Parity fixtures, including unit tests for tokenisation edge cases, caught the small details.
2. **A rule that was wrong, and was removed.** An early "right answer, shaky reasoning" rule flagged a correct explanation as a misconception, because the classifier only ever saw wrong-reasoning examples and their vocabulary. Testing the real flow showed false alarms on correct answers. The rule was removed: a correct option is never labelled with a misconception. The classifier, data and report were left unchanged, because the honest fix was in the decision rule, not in hiding the model's output.
3. **Hinglish is not a clean language.** The same idea appears as "denominator bada hai", "neeche wala number bada", or a mix with English. Word and character n-grams together helped more than words alone; the trigger-word highlighter had to respect word boundaries while still matching phrases such as `3(x+2)` and `5 - (-3)`.
4. **Keeping the learner in mind.** The design had to stay calm and readable on a 390 px screen: the concept map pans sideways inside its own card instead of shrinking to unreadable text, options hide redundant tags on small screens, and the diagnosis heading receives focus for screen-reader users.
5. **Offline without a build step.** A plain service worker with a versioned cache and no bundler, with the 883 KB model cached alongside the scripts. (Bump `CACHE_NAME` in `sw.js` on every asset change.)
6. **A real held-out evaluation.** Choosing `C` on the test split would have been easy and dishonest. The script selects `C` by cross-validation on the training split only, evaluates once on the held-out split, and writes the report automatically so the numbers cannot drift from the code.

## 9. What is next

- **Collect real student reasoning** (with consent) from a few classrooms in Kolkata and re-train; the synthetic data is the biggest limitation.
- **A "sound reasoning" class** in the model, which would allow a reliable "right answer, shaky reasoning" flag. This needs labelled correct explanations, not a new rule.
- **More misconceptions and topics** (decimals, mensuration, chemical reactions, heredity), using the same content schema.
- **Teacher import/export of session bundles** (JSON) so a teacher can merge data from several shared phones, still without a server.
- **Spaced review**: schedule each diagnosed misconception for a re-check after 1 day, 3 days and 7 days based on the local history.
- **Classroom pilot evaluation**: measure whether re-check accuracy improves after the 2-minute lesson.

## 10. Built with

- **HTML5, CSS3, vanilla JavaScript** (no framework, no build step, no dependencies)
- **scikit-learn 1.10.0** (TF-IDF, `char_wb` n-grams, logistic regression, `GridSearchCV`, metrics) on Python 3.12
- **NumPy 2.5.5, SciPy 1.18.1**
- **Hand-written SVG** (concept maps and icons), **Canvas-free PNG generator** in Python standard library for PWA icons
- **Web App Manifest + Service Worker + Cache API + localStorage**
- **Node.js 24** (`vm`-based test runner) and a browser test page

## 11. AI assistance disclosure

The ConstructEd 2026 event allows AI assistance, and it was used here, openly:

- **Code:** AI assistance was used to write and refactor the HTML, CSS, JavaScript, the Python training script, the icon generator and the tests, and to debug the browser flow.
- **Content and data:** AI assistance was used to draft the 600 reasoning examples, the misconception explanations, the fix-it lessons and the bilingual strings. They were reviewed for CBSE-level accuracy against the Class 6–10 curriculum, but they are the author's responsibility, not an official textbook's.
- **Docs:** AI assistance was used to draft this write-up, the README and the demo script from the real results in the repository.

No number in this write-up, the README or `docs/MODEL_REPORT.md` is invented: the model metrics come from `tools/train_model.py`, and the test results come from the two test runners in `tests/`. The data is synthetic, and that limitation is stated everywhere the accuracy is mentioned.

## 12. Run it, test it

```bash
python3 -m http.server 8000            # then open http://localhost:8000
node tests/node.test.js                # 36 tests, Node
# browser tests: http://localhost:8000/tests/tests.html
.venv/bin/python tools/train_model.py  # retrain and regenerate the report (scikit-learn 1.10.0)
```

## 13. Licence

MIT — see [LICENSE](LICENSE).
