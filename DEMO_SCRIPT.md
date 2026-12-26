# ConceptLens — demo video script

**Target length:** 2 min 30 s (safe range 2–3 minutes)
**Format:** screen recording of the app, voice-over, optional small webcam bubble
**Author:** Udipta Patgiri
**Before recording:** run `python3 -m http.server 8000` in the project folder, open `http://localhost:8000` in Chrome, use a clean profile (or "Reset local data" from the Dashboard), and set the theme to either light or dark — both look good. Record at 1280×800 or with a phone viewport for one or two shots.

---

## Shot list and narration

### 0:00–0:12 — Hook
**Screen:** Home page. Slowly scroll from the hero to the topic cards.
**Narration:**
> "Every student knows the red cross. You got it wrong, you turn the page, and you move on. Nobody tells you *which idea* went wrong. I'm Udipta, and this is ConceptLens — built for ConstructEd 2026, track 'Understand and Diagnose'."

### 0:12–0:25 — The idea in one line
**Screen:** Point the cursor at the three stats: 8 topics, the offline model status line, the 95.0% held-out accuracy.
**Narration:**
> "ConceptLens reads your answer and one line of your reasoning, then names the misconception behind it. It shows the weak link in a prerequisite concept map, explains why the wrong idea feels right, and gives you a two-minute fix. It runs fully in the browser, works offline, and uses a real model — no server and no paid API."

### 0:25–0:50 — Answering a question
**Screen:** Click **Start diagnosis** on Fractions. Question 1 appears. Click option **2/5**. Type in the reasoning box: `I added the top numbers and the bottom numbers, so 1+1=2 and 2+3=5.` Pause on the typed line, then click **Check answer**.
**Narration:**
> "Let's try Fractions. What is one-half plus one-third? I pick two-fifths — the classic mistake. Now I write *how* I got it, in English or Hinglish. This is the line the model actually reads."

### 0:50–1:20 — The diagnosis
**Screen:** The verdict and diagnosis panel appear; the page scrolls to the diagnosis heading. Slowly scroll through: misconception name + confidence, highlighted reasoning, "Why this wrong idea feels right", then the concept map. Highlight the red node and arrow.
**Narration:**
> "There it is. The likely misconception: adding numerators and denominators straight across, at 89 percent confidence. The highlighted words show what in my reasoning pointed there. The model is a TF-IDF and logistic regression classifier trained on 600 hand-written Hinglish and English reasoning examples, running right here in the page. This is why the wrong idea feels right — a fraction looks like two whole numbers stacked. And here is the prerequisite map. The weak link is 'Equivalent fractions' leading to 'Adding unlike fractions'. Fix that idea, and the mistake stops."

### 1:20–1:40 — Fix-it lesson and re-check
**Screen:** Scroll to the 2-minute lesson. Highlight step 3 (1/2 = 3/6, 1/3 = 2/6). Scroll to the re-check question and click the correct answer `3/4`. The green feedback appears.
**Narration:**
> "The fix takes two minutes: same-size parts first, then add only the tops. Then one re-check question to make sure the idea moved. Three-fourths — correct. And notice: if I had picked the right option, ConceptLens would just say 'correct'. It never labels a correct answer with a misconception."

### 1:40–2:05 — Finish the session, dashboard and teacher view
**Screen:** Quickly click **Next question** and answer the remaining questions (one more wrong option with a short reason is fine), then **Finish and see results**. Show the summary ring and the "What tripped you up" list. Click **Student dashboard**: show the stat strip, mastery table, recent sessions. Then click **Teacher** in the nav: show the misconceptions table, the topic filter and one click on **Export CSV**.
**Narration:**
> "After six questions I get a summary: my score, how mastery changed, and the misconceptions I hit, with the re-check status. The student dashboard turns this into mastery per topic and a daily streak, saved only in this browser. The teacher view adds it up across every session on the device — which misconceptions are most common, in how many sessions — and exports a CSV for the class."

### 2:05–2:20 — How it works and the real numbers
**Screen:** Click **How it works**. Scroll to "The model is real, not a lookup table" and its metric cards. Optionally open the per-concept scores.
**Narration:**
> "How it works is on this page. The honest numbers: 600 examples, 60 per misconception, a real 80/20 train-test split. On 120 held-out examples the model gets 95 percent accuracy and a macro F1 of 0.95. The script writes the full report, including the six mistakes it made."

### 2:20–2:35 — Offline, Hinglish, close
**Screen:** Toggle **Hinglish** in the header (the page switches to Hinglish explanations). Turn on airplane mode or show the offline badge, reload, and the app still loads. End on the home page.
**Narration:**
> "One tap switches every explanation to Hinglish. And because it's an installable web app with a service worker, it keeps working with no internet. ConceptLens doesn't just mark the answer — it finds the idea, shows the weak link, and fixes it. Thank you."

---

## Optional B-roll shots (if the edit needs cutaways)

- A phone-sized view of the quiz and concept map (the map scrolls sideways inside its card).
- The dark theme on the home page.
- The confusion matrix or per-concept table from `docs/MODEL_REPORT.md`.
- Terminal running `node tests/node.test.js` ending with `36/36 passed, 0 failed`.

## Things to say carefully

- Say **"likely misconception"**, not "the student's mistake". The model gives a probabilistic diagnosis.
- Say the accuracy is on **hand-written practice data**, not real students. A classroom pilot comes next.
- Do not claim that the video proves offline mode unless you actually show airplane mode and a reload.
- Keep the confidence script exact: at **89%** for the Fractions question 1 example shown above. If you use a different sentence, read the number that appears on screen.
