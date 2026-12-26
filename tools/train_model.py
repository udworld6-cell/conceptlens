#!/usr/bin/env python3
"""Train the ConceptLens misconception classifier and export it for the browser.

Pipeline
--------
* Input : data/*.csv  (columns: text,label), hand-written Hinglish/English
          student-reasoning examples.
* Model : TF-IDF word n-grams (1,2) + TF-IDF char_wb n-grams (2,5),
          followed by multinomial logistic regression.
* Split : stratified 80/20 held-out split (random_state=42).  The
          regularization strength C is chosen with cross-validation on the
          training split only; the test split is used once, at the end.

Outputs
-------
* js/model.json              browser-ready weights + vocabulary + metrics
* docs/MODEL_REPORT.md       real evaluation report (generated, never edited)
* tests/parity_fixtures.js   held-out examples with Python probabilities,
                             used by the JS tests to verify parity

Run with:  .venv/bin/python tools/train_model.py
"""
from __future__ import annotations

import collections
import csv
import glob
import hashlib
import json
import platform
import sys
from datetime import date, datetime, timezone
from pathlib import Path

import numpy as np
import scipy
import sklearn
from scipy.sparse import hstack
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline

ROOT = Path(__file__).resolve().parents[1]
DATA_GLOB = str(ROOT / "data" / "*.csv")
MODEL_JSON = ROOT / "js" / "model.json"
REPORT_MD = ROOT / "docs" / "MODEL_REPORT.md"
FIXTURES_JS = ROOT / "tests" / "parity_fixtures.js"

SEED = 42
TEST_SIZE = 0.20
C_GRID = [0.25, 0.5, 1.0, 2.0, 4.0, 8.0, 16.0]
CV_FOLDS = 4
FIXTURES_PER_CLASS = 4

HINGLISH_MARKERS = (
    "hai", "hain", "hota", "hoti", "hoga", "hojata", "hume", "humein", "mein",
    "me", "ko", "karo", "karte", "karta", "karke", "kyunki", "isliye", "nahi",
    "nahin", "jata", "jayega", "jayegi", "gaya", "gayi", "liya", "diya", "wala",
    "wale", "wahi", "bhi", "to", "toh", "kuch", "sab", "sabko", "jod", "jodne",
    "karenge", "karna", "kijiye", "karke", "aata", "aati", "aayega", "jaise",
    "matlab", "sirf", "bas", "thoda", "bahut", "zyada", "kam", "pe", "par",
    "se", "ki", "ka", "ke", "ek", "hain.", "mera", "mere", "maine", "mujhe",
    "aankh", "aankhon", "bulb", "paani", "battery", "bijli", "khatam", "ruk",
    "lagatar", "kholo", "band", "dekh", "dikhta", "dikh", "padti", "nikalti",
)

WORD_KW = dict(
    lowercase=True,
    ngram_range=(1, 2),
    sublinear_tf=True,
    token_pattern=r"(?u)\b\w\w+\b",
    dtype=np.float64,
)
CHAR_KW = dict(
    lowercase=True,
    analyzer="char_wb",
    ngram_range=(2, 5),
    sublinear_tf=True,
    min_df=2,
    dtype=np.float64,
)


def load_data():
    rows = []
    for path in sorted(glob.glob(DATA_GLOB)):
        with open(path, newline="", encoding="utf-8") as fh:
            reader = csv.DictReader(fh)
            for line_no, row in enumerate(reader, start=2):
                text = (row.get("text") or "").strip()
                label = (row.get("label") or "").strip()
                if not text or not label:
                    raise ValueError(f"{path}:{line_no}: empty text or label")
                rows.append({"text": text, "label": label, "file": Path(path).name})
    if not rows:
        raise SystemExit("No training rows found in data/*.csv")
    seen = {}
    for i, row in enumerate(rows):
        key = row["text"].lower()
        if key in seen:
            j = seen[key]
            if rows[j]["label"] != row["label"]:
                raise SystemExit(f"Conflicting duplicate texts: {row['text']!r}")
            raise SystemExit(f"Duplicate text at rows {j} and {i}: {row['text']!r}")
        seen[key] = i
    return rows


def build_pipeline(alpha):
    word = TfidfVectorizer(**WORD_KW)
    char = TfidfVectorizer(**CHAR_KW)
    features = FeatureUnion([("word", word), ("char", char)])
    # scikit-learn >= 1.10 uses alpha = 1 / C for regularisation strength.
    clf = LogisticRegression(alpha=alpha, max_iter=5000, solver="lbfgs")
    return Pipeline([("features", features), ("clf", clf)])


def md_escape(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def pct(x):
    return f"{100.0 * x:.2f}%"


def main():
    rows = load_data()
    texts = [r["text"] for r in rows]
    labels = [r["label"] for r in rows]
    classes = sorted(set(labels))
    class_counts = collections.Counter(labels)

    X_train_text, X_test_text, y_train, y_test = train_test_split(
        texts, labels, test_size=TEST_SIZE, random_state=SEED, stratify=labels
    )
    assert not (set(X_train_text) & set(X_test_text)), "train/test overlap"

    # --- choose C by cross-validation on the training split only -------------
    cv = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=7)
    search = GridSearchCV(
        build_pipeline(alpha=1.0),
        param_grid={"clf__alpha": [1.0 / c for c in C_GRID]},
        scoring="f1_macro",
        cv=cv,
        n_jobs=1,
        refit=False,
    )
    search.fit(X_train_text, y_train)
    cv_results = search.cv_results_
    best_index = int(search.best_index_)
    best_alpha = float(search.best_params_["clf__alpha"])
    best_C = 1.0 / best_alpha

    # --- fit final model on the training split --------------------------------
    word = TfidfVectorizer(**WORD_KW)
    char = TfidfVectorizer(**CHAR_KW)
    Xw_train = word.fit_transform(X_train_text)
    Xc_train = char.fit_transform(X_train_text)
    X_train = hstack([Xw_train, Xc_train]).tocsr()

    clf = LogisticRegression(alpha=1.0 / best_C, max_iter=5000, solver="lbfgs")
    clf.fit(X_train, y_train)
    model_classes = list(clf.classes_)
    assert model_classes == classes, (model_classes, classes)

    X_test = hstack([word.transform(X_test_text), char.transform(X_test_text)]).tocsr()
    y_pred = clf.predict(X_test)
    proba = clf.predict_proba(X_test)

    # --- metrics --------------------------------------------------------------
    accuracy = float(accuracy_score(y_test, y_pred))
    precision, recall, f1, support = precision_recall_fscore_support(
        y_test, y_pred, labels=classes, average=None, zero_division=0
    )
    macro = precision_recall_fscore_support(
        y_test, y_pred, labels=classes, average="macro", zero_division=0
    )
    weighted = precision_recall_fscore_support(
        y_test, y_pred, labels=classes, average="weighted", zero_division=0
    )
    labels_per_row = list(y_test)
    cm = confusion_matrix(y_test, y_pred, labels=classes)
    n_test = len(y_test)

    errors = []
    for i, (text, gold, pred) in enumerate(zip(X_test_text, y_test, y_pred)):
        if gold != pred:
            gold_idx = classes.index(gold)
            pred_idx = classes.index(pred)
            errors.append(
                {
                    "text": text,
                    "gold": gold,
                    "pred": pred,
                    "gold_prob": float(proba[i, gold_idx]),
                    "pred_prob": float(proba[i, pred_idx]),
                }
            )

    # --- export model.json ----------------------------------------------------
    n_word = len(word.get_feature_names_out())
    n_char = len(char.get_feature_names_out())
    assert clf.coef_.shape == (len(classes), n_word + n_char)

    meta = {
        "name": "ConceptLens misconception reasoner",
        "version": "1.0.0",
        "author": "Udipta Patgiri",
        "generated_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sklearn_version": sklearn.__version__,
        "numpy_version": np.__version__,
        "python_version": platform.python_version(),
        "n_total": len(rows),
        "n_train": len(X_train_text),
        "n_test": n_test,
        "test_size": TEST_SIZE,
        "split_seed": SEED,
        "classes": classes,
        "class_counts_total": {c: class_counts[c] for c in classes},
        "class_counts_train": {c: int(sum(1 for y in y_train if y == c)) for c in classes},
        "class_counts_test": {c: int(sum(1 for y in y_test if y == c)) for c in classes},
        "cv_folds": CV_FOLDS,
        "cv_scoring": "f1_macro",
        "cv_seed": 7,
        "C_grid": C_GRID,
        "best_C": best_C,
        "cv_best_macro_f1": float(cv_results["mean_test_score"][best_index]),
        "cv_best_std": float(cv_results["std_test_score"][best_index]),
        "selected_on": "cross-validation on the training split only",
        "test_accuracy": accuracy,
        "test_macro_precision": float(macro[0]),
        "test_macro_recall": float(macro[1]),
        "test_macro_f1": float(macro[2]),
        "test_weighted_precision": float(weighted[0]),
        "test_weighted_recall": float(weighted[1]),
        "test_weighted_f1": float(weighted[2]),
        "per_class": {
            c: {
                "precision": float(precision[i]),
                "recall": float(recall[i]),
                "f1": float(f1[i]),
                "support": int(support[i]),
            }
            for i, c in enumerate(classes)
        },
        "feature_config": {
            "word": {"analyzer": "word", "ngram_range": [1, 2], "sublinear_tf": True,
                     "lowercase": True, "token_pattern": r"(?u)\b\w\w+\b", "vocab_size": n_word},
            "char": {"analyzer": "char_wb", "ngram_range": [2, 5], "sublinear_tf": True,
                     "lowercase": True, "min_df": 2, "vocab_size": n_char},
        },
        "model_type": "LogisticRegression (multinomial, lbfgs, alpha=1/C)",
        "inference": "softmax(intercept + W_word . tfidf_word(x) + W_char . tfidf_char(x))",
        "weight_decimals": 5,
    }

    model = {
        "meta": meta,
        "classes": classes,
        "word": {
            "analyzer": "word",
            "ngram_range": [1, 2],
            "vocab": [str(t) for t in word.get_feature_names_out()],
            "idf": [round(float(v), 6) for v in word.idf_],
        },
        "char": {
            "analyzer": "char_wb",
            "ngram_range": [2, 5],
            "vocab": [str(t) for t in char.get_feature_names_out()],
            "idf": [round(float(v), 6) for v in char.idf_],
        },
        "coef_word": [
            [round(float(v), 5) for v in clf.coef_[ci, :n_word]] for ci in range(len(classes))
        ],
        "coef_char": [
            [round(float(v), 5) for v in clf.coef_[ci, n_word:]] for ci in range(len(classes))
        ],
        "intercept": [round(float(v), 6) for v in clf.intercept_],
    }

    MODEL_JSON.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"
    MODEL_JSON.write_text(payload, encoding="utf-8")
    # Hash exactly the bytes written, so it matches `sha256sum js/model.json`.
    model_sha = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    model_bytes = len(payload.encode("utf-8"))

    # --- parity fixtures ------------------------------------------------------
    rng = np.random.RandomState(7)
    index_by_class = collections.defaultdict(list)
    for i, gold in enumerate(y_test):
        index_by_class[gold].append(i)
    fixture_idx = []
    for c in classes:
        pool = index_by_class[c]
        take = min(FIXTURES_PER_CLASS, len(pool))
        fixture_idx.extend([pool[k] for k in sorted(rng.choice(len(pool), size=take, replace=False))])
    fixtures = []
    for i in fixture_idx:
        fixtures.append(
            {
                "text": X_test_text[i],
                "expected_label": labels_per_row[i],
                "python_prediction": str(y_pred[i]),
                "python_probabilities": {
                    c: round(float(proba[i, ci]), 6) for ci, c in enumerate(classes)
                },
            }
        )
    FIXTURES_JS.parent.mkdir(parents=True, exist_ok=True)
    FIXTURES_JS.write_text(
        "/* Auto-generated by tools/train_model.py - do not edit by hand. */\n"
        "(function (root) {\n  root.PARITY_FIXTURES = "
        + json.dumps(fixtures, ensure_ascii=False, indent=2)
        + ";\n})(typeof window !== \"undefined\" ? window : globalThis);\n",
        encoding="utf-8",
    )

    # --- generated report ------------------------------------------------------
    # Per-class metrics table
    per_class_rows = []
    for i, c in enumerate(classes):
        per_class_rows.append(
            f"| `{c}` | {precision[i]:.4f} | {recall[i]:.4f} | {f1[i]:.4f} | {int(support[i])} |"
        )
    # CV table
    cv_rows = []
    for ci, C in enumerate(C_GRID):
        mark = " **<- selected**" if C == best_C else ""
        cv_rows.append(
            f"| {C} | {cv_results['mean_test_score'][ci]:.4f} | {cv_results['std_test_score'][ci]:.4f} |{mark}"
        )
    # Confusion matrix
    header = "| true \\ predicted | " + " | ".join(f"`{c}`" for c in classes) + " |"
    sep = "|---|" + "---|" * len(classes)
    cm_rows = []
    for ri, c in enumerate(classes):
        cm_rows.append(f"| `{c}` | " + " | ".join(str(int(v)) for v in cm[ri]) + " |")
    # Error list
    error_lines = []
    for e in errors:
        error_lines.append(
            f"- **true:** `{e['gold']}` | **predicted:** `{e['pred']}` "
            f"(test example, p(true)={e['gold_prob']:.3f}, p(pred)={e['pred_prob']:.3f})  \n"
            f"  > {md_escape(e['text'])}"
        )
    if not error_lines:
        error_lines.append("- No misclassified examples on the test split.")

    h_regex = "|".join(HINGLISH_MARKERS)
    # simple substring check on word boundaries (approximate, reported as approximate)
    import re as _re
    marker_re = _re.compile(r"\b(" + h_regex + r")\b", _re.IGNORECASE)
    n_hinglish = sum(1 for t in texts if marker_re.search(t))

    report = []
    report.append("# ConceptLens Model Report")
    report.append("")
    report.append(
        "*This file is generated by `tools/train_model.py`. Every number below is computed "
        "by that script from the real data and held-out split; nothing is typed by hand.*"
    )
    report.append("")
    report.append(f"- Generated (UTC): {meta['generated_utc']}")
    report.append(f"- Script: `tools/train_model.py` (run with `.venv/bin/python tools/train_model.py`)")
    report.append(
        f"- Environment: Python {platform.python_version()}, scikit-learn {sklearn.__version__}, "
        f"NumPy {np.__version__}, SciPy {scipy.__version__}"
    )
    report.append(f"- Dataset files: " + ", ".join(f"`data/{Path(p).name}`" for p in sorted(glob.glob(DATA_GLOB))))
    report.append(f"- Exported model: `js/model.json` ({model_bytes:,} bytes, sha256 `{model_sha}`)")
    report.append("")
    report.append("## 1. Data")
    report.append("")
    report.append(
        f"The training data has **{len(rows)} hand-written short student-reasoning examples** across "
        f"**{len(classes)} misconception labels** (balanced: {class_counts[classes[0]]} examples per class). "
        "Each example is one or two sentences a Class 6-10 student might write to explain an answer, "
        "in English, Hinglish, or a mix of both. The labels are misconception IDs, not topic names."
    )
    report.append("")
    report.append(
        f"Using a simple keyword heuristic, about **{n_hinglish} of {len(rows)} examples "
        f"({100.0 * n_hinglish / len(rows):.1f}%)** contain at least one Roman-Hindi (Hinglish) word. "
        "This count is approximate and only describes the data; the model sees the raw text."
    )
    report.append("")
    report.append("| label (misconception id) | total examples | train | test |")
    report.append("|---|---|---|---|")
    for c in classes:
        report.append(
            f"| `{c}` | {class_counts[c]} | {meta['class_counts_train'][c]} | {meta['class_counts_test'][c]} |"
        )
    report.append("")
    report.append(
        "Duplicate texts were rejected by the loader, and the split is stratified, so every class "
        "appears in both splits with the same proportion. No text appears in both splits (asserted in the script)."
    )
    report.append("")
    report.append("## 2. Model and features")
    report.append("")
    report.append(
        "- **Word features:** TF-IDF over word unigrams and bigrams (`ngram_range=(1, 2)`, "
        "`token_pattern=(?u)\\b\\w\\w+\\b`, lowercase, `sublinear_tf=True`), L2-normalised. "
        f"Vocabulary: {n_word} terms."
    )
    report.append(
        "- **Character features:** TF-IDF over character n-grams with the `char_wb` analyser "
        "(`ngram_range=(2, 5)`, lowercase, `min_df=2`, `sublinear_tf=True`), L2-normalised. "
        f"Vocabulary: {n_char} terms. This block helps with spelling variants and Hinglish word shapes."
    )
    report.append(
        "- **Classifier:** multinomial logistic regression (`solver='lbfgs'`, regularisation `alpha = 1/C`), i.e. a linear model over "
        "the concatenated word + character TF-IDF blocks. Probabilities are a softmax over class scores. "
        "Here C is the inverse regularisation strength (the scikit-learn 1.10 `alpha` parameter equals 1/C)."
    )
    report.append(
        f"- **Regularisation C:** chosen from {C_GRID} by {CV_FOLDS}-fold stratified cross-validation "
        "**on the training split only**, scoring macro F1. The test split was not used for any choice."
    )
    report.append("")
    report.append("| C | mean CV macro F1 | std | note |")
    report.append("|---|---|---|---|")
    report.extend(cv_rows)
    report.append("")
    report.append(f"Selected C = **{best_C}** (mean CV macro F1 = {meta['cv_best_macro_f1']:.4f} ± {meta['cv_best_std']:.4f}).")
    report.append("")
    report.append(
        f"The final model was refit on the {len(X_train_text)} training examples with this C, then evaluated "
        f"once on the {n_test} held-out examples (80/20 stratified split, `random_state={SEED}`)."
    )
    report.append("")
    report.append("## 3. Held-out test results")
    report.append("")
    report.append(f"- **Accuracy:** {pct(accuracy)} ({int(round(accuracy * n_test))} of {n_test} correct)")
    report.append(
        f"- **Macro precision / recall / F1:** {macro[0]:.4f} / {macro[1]:.4f} / {macro[2]:.4f}"
    )
    report.append(
        f"- **Weighted precision / recall / F1:** {weighted[0]:.4f} / {weighted[1]:.4f} / {weighted[2]:.4f}"
    )
    report.append(f"- **Misclassified test examples:** {len(errors)} of {n_test}")
    report.append("")
    report.append("### Per-class metrics (held-out test split)")
    report.append("")
    report.append("| label | precision | recall | F1 | support |")
    report.append("|---|---|---|---|---|")
    report.extend(per_class_rows)
    report.append("")
    report.append("### Confusion matrix (rows = true label, columns = predicted label)")
    report.append("")
    report.append(header)
    report.append(sep)
    report.extend(cm_rows)
    report.append("")
    report.append("### Misclassified test examples")
    report.append("")
    report.extend(error_lines)
    report.append("")
    report.append("## 4. Browser parity")
    report.append("")
    report.append(
        "`js/inference.js` re-implements the feature extraction and the softmax by hand in plain JavaScript: "
        "word tokenisation, word unigrams/bigrams, `char_wb` character n-grams with word padding, sublinear TF, "
        "smooth IDF, per-block L2 normalisation, linear scores, and softmax. To check that this re-implementation "
        "matches scikit-learn, the script exports "
        f"{len(fixtures)} held-out examples (with the Python predicted label and all {len(classes)} class probabilities) "
        "to `tests/parity_fixtures.js`. Both `tests/node.test.js` and `tests/tests.html` load that file, run the "
        "JavaScript model on the same texts, and assert that the top predicted label matches and every probability "
        "is within 0.002 of the Python value (weights are rounded to 5 decimals in `js/model.json`)."
    )
    report.append("")
    report.append("## 5. Honest limitations")
    report.append("")
    report.append(
        f"- The data is **synthetic and hand-written by the project author (with AI assistance)**, not collected "
        "from real students. Accuracy on real classroom writing will be lower than the numbers above."
    )
    report.append(
        f"- Only {len(X_train_text)} training examples across {len(classes)} classes are used. Short answers "
        "(1-3 words) carry little signal, and mixed or off-topic reasoning is often predicted with low confidence."
    )
    report.append(
        "- The model predicts the *likely* misconception behind a reasoning sentence. It is a diagnosis aid for a "
        "teacher or student, not a graded judgement, and it only knows the labels it was trained on."
    )
    report.append(
        "- Pairs such as `algebra_unlike_terms` vs `algebra_minus_distribution`, or `ratio_additive` vs "
        "`frac_add_across`, are related ideas; some misclassifications between them are expected (see the "
        "confusion matrix and error list above)."
    )
    report.append("")
    REPORT_MD.parent.mkdir(parents=True, exist_ok=True)
    REPORT_MD.write_text("\n".join(report) + "\n", encoding="utf-8")

    # --- console summary --------------------------------------------------------
    print(f"rows={len(rows)} classes={len(classes)} train={len(X_train_text)} test={n_test}")
    print(f"features: word={n_word} char={n_char} total={n_word + n_char}")
    print(f"best C={best_C} cv_macro_f1={meta['cv_best_macro_f1']:.4f}")
    print(f"test accuracy={accuracy:.4f} errors={len(errors)}/{n_test}")
    print(f"macro P/R/F1={macro[0]:.4f}/{macro[1]:.4f}/{macro[2]:.4f}")
    print("per-class:")
    for i, c in enumerate(classes):
        print(f"  {c:28s} P={precision[i]:.3f} R={recall[i]:.3f} F1={f1[i]:.3f} n={int(support[i])}")
    print(f"model json bytes={model_bytes} sha256={model_sha[:16]}...")
    print(f"parity fixtures={len(fixtures)} -> {FIXTURES_JS.relative_to(ROOT)}")
    if errors:
        print("errors:")
        for e in errors:
            print(f"  gold={e['gold']} pred={e['pred']} p_gold={e['gold_prob']:.3f} :: {e['text'][:80]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
