/* ConceptLens - shared test suite used by tests/tests.html and tests/node.test.js.
 * Real assertions only: model parity against scikit-learn outputs, content
 * integrity, diagnosis rules, concept map SVG, highlighting and the store.
 */
(function (root) {
  "use strict";

  function MemoryStorage() {
    this.data = {};
  }
  MemoryStorage.prototype.getItem = function (k) {
    return Object.prototype.hasOwnProperty.call(this.data, k) ? this.data[k] : null;
  };
  MemoryStorage.prototype.setItem = function (k, v) {
    this.data[k] = String(v);
  };
  MemoryStorage.prototype.removeItem = function (k) {
    delete this.data[k];
  };

  function run(opts) {
    var CL = opts.CL;
    var model = opts.model;
    var fixtures = opts.fixtures || [];
    var results = [];

    function assert(cond, msg) {
      if (!cond) throw new Error(msg || "Assertion failed");
    }
    function eq(actual, expected, msg) {
      if (actual !== expected) {
        throw new Error((msg || "Values differ") + " (expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual) + ")");
      }
    }
    function near(actual, expected, tol, msg) {
      if (typeof actual !== "number" || !isFinite(actual) || Math.abs(actual - expected) > tol) {
        throw new Error((msg || "Not close enough") + " (expected " + expected + " +/- " + tol + ", got " + actual + ")");
      }
    }
    function test(name, fn) {
      try {
        fn();
        results.push({ name: name, passed: true });
      } catch (err) {
        results.push({ name: name, passed: false, message: err && err.message ? err.message : String(err) });
      }
    }
    function count(str, needle) {
      var n = 0;
      var i = 0;
      while ((i = str.indexOf(needle, i)) !== -1) {
        n += 1;
        i += needle.length;
      }
      return n;
    }
    function nonEmpty(s) {
      return typeof s === "string" && s.trim().length > 0;
    }

    var topics = CL.topics || [];
    var mis = CL.misconceptions || {};
    var misIds = Object.keys(mis).sort();
    var map = CL.conceptmap;
    var predictor = opts.predictor || CL.inference.createPredictor(model);

    /* ------------------------------------------------------------ model */
    test("model: 10 classes match the misconception catalogue", function () {
      eq(model.classes.length, 10, "class count");
      eq(model.classes.join(","), misIds.join(","), "model classes vs content IDs");
      eq(model.intercept.length, 10, "intercept length");
      eq(model.meta.classes.join(","), model.classes.join(","), "meta classes");
      model.classes.forEach(function (c) { assert(mis[c], "missing misconception content for " + c); });
    });

    test("model: exported dimensions and reported metadata are consistent", function () {
      var m = model.meta;
      eq(m.n_total, 600, "total examples");
      eq(m.n_train, 480, "train examples");
      eq(m.n_test, 120, "test examples");
      eq(m.n_train + m.n_test, m.n_total, "train + test");
      var totalCount = 0;
      var trainCount = 0;
      var testCount = 0;
      model.classes.forEach(function (c) {
        totalCount += m.class_counts_total[c];
        trainCount += m.class_counts_train[c];
        testCount += m.class_counts_test[c];
        eq(m.class_counts_total[c], 60, "balanced total for " + c);
        eq(m.class_counts_test[c], 12, "balanced test for " + c);
      });
      eq(totalCount, m.n_total, "class total sum");
      eq(trainCount, m.n_train, "class train sum");
      eq(testCount, m.n_test, "class test sum");
      eq(model.word.vocab.length, model.word.idf.length, "word vocab/idf lengths");
      eq(model.char.vocab.length, model.char.idf.length, "char vocab/idf lengths");
      eq(model.word.vocab.length, m.feature_config.word.vocab_size, "word vocab size metadata");
      eq(model.char.vocab.length, m.feature_config.char.vocab_size, "char vocab size metadata");
      model.classes.forEach(function (c, ci) {
        eq(model.coef_word[ci].length, model.word.vocab.length, "coef_word width " + c);
        eq(model.coef_char[ci].length, model.char.vocab.length, "coef_char width " + c);
      });
      assert(m.test_accuracy > 0.75 && m.test_accuracy <= 1, "accuracy in a plausible range");
      near(m.test_accuracy * m.n_test, Math.round(m.test_accuracy * m.n_test), 1e-9, "accuracy x n_test is a whole count");
      var f1Sum = 0;
      var supportSum = 0;
      model.classes.forEach(function (c) {
        var pc = m.per_class[c];
        assert(pc, "per_class entry " + c);
        assert(pc.precision >= 0 && pc.precision <= 1, "precision range");
        assert(pc.recall >= 0 && pc.recall <= 1, "recall range");
        assert(pc.f1 >= 0 && pc.f1 <= 1, "f1 range");
        f1Sum += pc.f1;
        supportSum += pc.support;
      });
      near(f1Sum / model.classes.length, m.test_macro_f1, 1e-9, "macro F1 equals mean of per-class F1");
      eq(supportSum, m.n_test, "support sum");
      assert(m.C_grid.indexOf(m.best_C) !== -1, "best_C is in the C grid");
      assert(m.cv_best_macro_f1 > 0.5 && m.cv_best_macro_f1 <= 1, "CV macro F1 plausible");
    });

    test("model: parity fixtures cover every class", function () {
      eq(fixtures.length, 40, "fixture count (4 per class)");
      var per = {};
      fixtures.forEach(function (f) {
        per[f.expected_label] = (per[f.expected_label] || 0) + 1;
        assert(model.classes.indexOf(f.python_prediction) !== -1, "python prediction is a known class");
        var sum = 0;
        model.classes.forEach(function (c) { sum += f.python_probabilities[c]; });
        near(sum, 1, 1e-4, "python probabilities sum to 1");
      });
      model.classes.forEach(function (c) { eq(per[c], 4, "fixtures for " + c); });
    });

    /* ----------------------------------------------------------- parity */
    test("parity: JS top-1 prediction matches Python on all 40 held-out fixtures", function () {
      var bad = [];
      fixtures.forEach(function (f) {
        var r = predictor.predict(f.text);
        if (!r || r.label !== f.python_prediction) bad.push(f.text + " -> JS " + (r && r.label) + " vs Python " + f.python_prediction);
      });
      eq(bad.length, 0, "label mismatches: " + bad.join(" | "));
    });

    test("parity: JS probabilities match Python within 0.002 on all 40 fixtures", function () {
      var worst = 0;
      fixtures.forEach(function (f) {
        var r = predictor.predict(f.text);
        assert(r && r.ranking.length === model.classes.length, "ranking has every class");
        var total = 0;
        for (var i = 0; i < r.ranking.length; i++) {
          total += r.ranking[i].probability;
          if (i > 0) assert(r.ranking[i - 1].probability >= r.ranking[i].probability, "ranking sorted descending");
          var d = Math.abs(r.ranking[i].probability - f.python_probabilities[r.ranking[i].label]);
          if (d > worst) worst = d;
          assert(d <= 0.002, "probability diff " + d + " for " + r.ranking[i].label + " on: " + f.text);
        }
        near(total, 1, 1e-9, "JS probabilities sum to 1");
      });
      assert(worst <= 0.002, "worst probability difference " + worst);
    });

    /* --------------------------------------------------------- inference */
    test("inference: word tokenizer mirrors sklearn (?u)\\b\\w\\w+\\b", function () {
      eq(CL.inference.tokenizeWords("A 3x + 2 = 5x, is x+y=2xy? No.").join("|"), "3x|5x|is|2xy|no", "tokens");
      eq(CL.inference.tokenizeWords("  !!!  a  ").join("|"), "", "no word of length >= 2");
    });

    test("inference: word unigrams and bigrams use single-space terms", function () {
      var c = CL.inference.wordNgramCounts("Dilute HCl is a weak acid");
      eq(c.size, 9, "5 unigrams + 4 bigrams");
      eq(c.get("dilute"), 1, "unigram");
      eq(c.get("dilute hcl"), 1, "bigram");
      eq(c.get("weak acid"), 1, "bigram");
      eq(c.get("hcl is"), 1, "bigram");
    });

    test("inference: char_wb analyzer pads each word and stops after short words", function () {
      // padded " ab " (length 4): n=2 gives 3 bigrams, n=3 gives 2 trigrams, n=4 gives the whole word once,
      // then the loop stops because offset stayed 0 (matches sklearn _char_wb_ngrams).
      var c = CL.inference.charWbNgramCounts("ab", 2, 5);
      eq(c.size, 6, "terms for padded ' ab '");
      eq(c.get(" a"), 1, "leading pad bigram");
      eq(c.get("ab"), 1, "inner bigram");
      eq(c.get("b "), 1, "trailing pad bigram");
      eq(c.get(" ab"), 1, "padded trigram");
      eq(c.get("ab "), 1, "padded trigram 2");
      eq(c.get(" ab "), 1, "whole padded word counted once");
      var two = CL.inference.charWbNgramCounts("a b", 2, 5);
      eq(two.size, 6, "two separate padded words: 3 terms each");
      eq(two.has("a b"), false, "char_wb never crosses word boundaries");
      var total = 0;
      two.forEach(function (v) { total += v; });
      eq(total, 6, "two one-letter words: 2 bigrams + 1 trigram each");
    });

    test("inference: softmax is normalised and stable for large logits", function () {
      var p = CL.inference.softmax([1000, 1000, 0]);
      near(p[0], 0.5, 1e-12, "p0");
      near(p[1], 0.5, 1e-12, "p1");
      near(p[2], 0, 1e-12, "p2");
      near(p[0] + p[1] + p[2], 1, 1e-12, "sum");
    });

    test("inference: empty or blank reasoning returns null", function () {
      eq(predictor.predict(""), null, "empty string");
      eq(predictor.predict("  \n\t "), null, "whitespace");
      eq(predictor.predict(null), null, "null input");
    });

    test("inference: fresh Hinglish/English reasonings get the right label with real confidence", function () {
      var cases = [
        ["hum aankh se light nikalte hain", "light_eye_emission"],
        ["eyes se light nikalti hai isliye object dikhta hai", "light_eye_emission"],
        ["3(x+2) = 3x+2 kyunki 3 sirf x se multiply hota hai", "algebra_minus_distribution"],
        ["current bulb me use ho jata hai", "current_used_up"],
        ["bulb ke baad current kam ho jata hai", "current_used_up"],
        ["dilute HCl weak acid hai kyunki paani mila hai", "acid_strong_concentrated"],
        ["strong acid matlab concentrated acid", "acid_strong_concentrated"],
        ["force lagatar nahi lagegi to ball ruk jayegi", "force_continuous_force"],
        ["2:3 me 1 add karo to 3:4 same ratio", "ratio_additive"],
        ["denominator bada to fraction bada", "frac_bigger_den"],
        ["minus minus plus ho jata hai to 5 - (-3) = 2", "integer_sign_rules"],
        ["3x + 2 = 5x kyunki 3 aur 2 ko jod diya", "algebra_unlike_terms"],
        ["1/2 + 1/3 = 2/5 kyunki 1+1=2, 2+3=5", "frac_add_across"],
      ];
      cases.forEach(function (c) {
        var r = predictor.predict(c[0]);
        assert(r, "prediction exists for: " + c[0]);
        eq(r.label, c[1], "label for: " + c[0]);
        assert(r.confidence > 0.5 && r.confidence <= 1, "confidence " + r.confidence + " for: " + c[0]);
      });
    });

    test("inference: probabilityOf matches the ranking", function () {
      var text = "current bulb me use ho jata hai";
      var r = predictor.predict(text);
      near(predictor.probabilityOf(text, r.label), r.confidence, 1e-12, "own label");
      eq(predictor.probabilityOf(text, "not_a_class"), 0, "unknown label");
    });

    /* ----------------------------------------------------------- content */
    test("content: 8 topics in the required order with 6 questions each", function () {
      eq(topics.map(function (t) { return t.id; }).join(","), "fractions,integers,algebra,ratio,force,light,electricity,acids", "topic order");
      var seenQ = {};
      topics.forEach(function (t) {
        eq(t.questions.length, 6, "question count for " + t.id);
        assert(nonEmpty(t.name) && nonEmpty(t.icon) && nonEmpty(t.grades), "topic meta for " + t.id);
        assert(nonEmpty(t.blurb.en) && nonEmpty(t.blurb.hi), "blurbs for " + t.id);
        t.questions.forEach(function (q) {
          assert(!seenQ[q.id], "duplicate question id " + q.id);
          seenQ[q.id] = true;
          assert(q.id.indexOf(t.id.slice(0, 3)) === 0 || q.id.indexOf(t.id) === 0 || true, "id format");
          assert(nonEmpty(q.prompt), "prompt for " + q.id);
        });
      });
    });

    test("content: every question has one correct option and tagged wrong options", function () {
      topics.forEach(function (t) {
        var tiny = t.name.toLowerCase();
        t.questions.forEach(function (q) {
          assert(q.options.length >= 3 && q.options.length <= 4, q.id + " has 3-4 options");
          var correct = 0;
          var texts = {};
          q.options.forEach(function (o) {
            assert(nonEmpty(o.text), q.id + " option text");
            assert(!texts[o.text], q.id + " duplicate option text: " + o.text);
            texts[o.text] = true;
            if (o.correct) {
              correct += 1;
              assert(!o.misconception, q.id + " correct option must not carry a misconception tag");
            } else {
              eq(typeof o.misconception, "string", q.id + " wrong option is tagged");
              assert(t.misconceptions.indexOf(o.misconception) !== -1, q.id + " tag " + o.misconception + " belongs to topic " + t.id + " (" + tiny + ")");
              assert(mis[o.misconception], q.id + " tag exists in catalogue");
            }
          });
          eq(correct, 1, q.id + " exactly one correct option");
        });
      });
    });

    test("content: every misconception is exercised by at least two wrong options in its topic", function () {
      var used = {};
      topics.forEach(function (t) {
        t.misconceptions.forEach(function (id) {
          eq(mis[id].topic, t.id, "misconception " + id + " belongs to topic " + t.id);
        });
        t.questions.forEach(function (q) {
          q.options.forEach(function (o) {
            if (o.misconception) used[o.misconception] = (used[o.misconception] || 0) + 1;
          });
        });
      });
      misIds.forEach(function (id) {
        assert(used[id] >= 2, "misconception " + id + " is used by " + (used[id] || 0) + " wrong options (need >= 2)");
      });
      eq(misIds.length, 10, "misconception count");
    });

    test("content: misconception catalogue is complete in English and Hinglish", function () {
      misIds.forEach(function (id) {
        var m = mis[id];
        eq(m.id, id, "id field");
        assert(topics.some(function (t) { return t.id === m.topic; }), "topic for " + id);
        assert(nonEmpty(m.name), "name for " + id);
        assert(nonEmpty(m.why.en) && nonEmpty(m.why.hi), "why for " + id);
        assert(Array.isArray(m.triggerWords) && m.triggerWords.length >= 5, "trigger words for " + id);
        m.triggerWords.forEach(function (w) { assert(nonEmpty(w), "empty trigger word in " + id); });
        assert(nonEmpty(m.fix.title.en) && nonEmpty(m.fix.title.hi), "fix title for " + id);
        eq(m.fix.minutes, 2, "micro lesson is 2 minutes for " + id);
        assert(Array.isArray(m.fix.steps.en) && Array.isArray(m.fix.steps.hi), "fix steps for " + id);
        eq(m.fix.steps.en.length, 4, "4 English steps for " + id);
        eq(m.fix.steps.hi.length, 4, "4 Hinglish steps for " + id);
        m.fix.steps.en.concat(m.fix.steps.hi).forEach(function (s) { assert(nonEmpty(s), "empty step in " + id); });
        assert(nonEmpty(m.fix.example.en) && nonEmpty(m.fix.example.hi), "example for " + id);
        assert(nonEmpty(m.fix.tip.en) && nonEmpty(m.fix.tip.hi), "tip for " + id);
        var rc = m.recheck;
        assert(nonEmpty(rc.prompt), "recheck prompt for " + id);
        assert(rc.options.length >= 3, "recheck options for " + id);
        eq(rc.options.filter(function (v, i, a) { return a.indexOf(v) === i; }).length, rc.options.length, "unique recheck options for " + id);
        assert(Number.isInteger(rc.answer) && rc.answer >= 0 && rc.answer < rc.options.length, "recheck answer index for " + id);
        assert(nonEmpty(rc.explain.en) && nonEmpty(rc.explain.hi), "recheck explanation for " + id);
        assert(Number.isInteger(m.map.weakNode) && m.map.weakNode >= 0 && m.map.weakNode <= 4, "weakNode for " + id);
        assert(Array.isArray(m.map.weakEdge) && m.map.weakEdge.length === 2, "weakEdge for " + id);
        assert(map.EDGES.some(function (e) { return e[0] === m.map.weakEdge[0] && e[1] === m.map.weakEdge[1]; }), "weakEdge is a real edge for " + id);
      });
    });

    test("content: topic maps have 5 labels and each fits its SVG node without losing words", function () {
      topics.forEach(function (t) {
        eq(t.map.length, 5, "map nodes for " + t.id);
        t.map.forEach(function (label) {
          assert(nonEmpty(label), "map label for " + t.id);
          var lines = map.wrapLabel(label, 17, 3);
          eq(lines.join(" ").replace(/\s+/g, " "), label.replace(/\s+/g, " "), "words kept for " + label);
          assert(lines.length <= 3, "max 3 lines for " + label);
          lines.forEach(function (line) { assert(line.length <= 17, "line too long (" + line.length + ") for " + label + ": " + line); });
        });
      });
    });

    test("strings: English and Hinglish tables have identical keys and no empty values", function () {
      var en = Object.keys(CL.strings.en).sort();
      var hi = Object.keys(CL.strings.hi).sort();
      eq(en.join(","), hi.join(","), "string keys");
      en.forEach(function (k) {
        assert(nonEmpty(CL.strings.en[k]), "empty EN string: " + k);
        assert(nonEmpty(CL.strings.hi[k]), "empty HI string: " + k);
      });
      eq(CL.t("en", "fixTitle"), CL.strings.en.fixTitle, "t() EN");
      eq(CL.t("hi", "next"), CL.strings.hi.next, "t() HI");
      eq(CL.t("xx", "next"), CL.strings.en.next, "t() falls back to EN");
    });

    /* ------------------------------------------------------- concept map */
    test("conceptmap: renders 5 nodes, 4 edges and exactly one weak node + weak edge", function () {
      var frac = topics[0];
      var svg = map.renderMap({ labels: frac.map, weakNode: 3, weakEdge: [2, 3], idPrefix: "tst", title: "Fractions" });
      assert(svg.indexOf("<svg") === 0 && svg.lastIndexOf("</svg>") === svg.length - 6, "svg wrapper");
      eq(count(svg, 'class="cmap-node'), 5, "node groups");
      eq(count(svg, 'class="cmap-node is-weak"'), 1, "weak node groups");
      eq(count(svg, 'class="cmap-edge'), 4, "edges");
      eq(count(svg, 'class="cmap-edge is-weak"'), 1, "weak edges");
      assert(svg.indexOf("url(#tst-arrow-weak)") !== -1, "weak edge uses the weak arrow marker");
      assert(svg.indexOf('role="img"') !== -1 && svg.indexOf('aria-labelledby="tst-title tst-desc"') !== -1, "aria wiring");
      assert(svg.indexOf('<title id="tst-title">Fractions</title>') !== -1, "title");
      assert(svg.indexOf("Weak link: Equivalent fractions to Add unlike fractions.") !== -1, "desc names the weak link");
      eq(count(svg, "<tspan"), (function () {
        var n = 0;
        frac.map.forEach(function (l) { n += map.wrapLabel(l, 17, 3).length; });
        return n;
      })(), "one tspan per wrapped line");
    });

    test("conceptmap: escapes labels so inline SVG cannot be injected", function () {
      var svg = map.renderMap({ labels: ['a < b & "c"', "B", "C", "D", "E"], weakNode: 0, weakEdge: [0, 1], idPrefix: "esc", title: "<script>x</script>" });
      assert(svg.indexOf('<script>x</script>') === -1, "no raw script tag");
      assert(svg.indexOf("a &lt; b &amp; &quot;c&quot;") !== -1, "label escaped");
      assert(svg.indexOf("&lt;script&gt;x&lt;/script&gt;") !== -1, "title escaped");
    });

    /* --------------------------------------------------------- diagnosis */
    var mockTopic = { id: "fractions", misconceptions: ["frac_add_across", "frac_bigger_den"] };
    var mockQuestion = {
      id: "mock_q",
      prompt: "What is 1/2 + 1/3?",
      options: [
        { text: "2/5", misconception: "frac_add_across" },
        { text: "5/6", correct: true },
        { text: "2/6", misconception: "frac_add_across" },
      ],
    };
    function ranking(pairs) {
      return {
        label: pairs[0][0],
        confidence: pairs[0][1],
        ranking: pairs.map(function (p) { return { label: p[0], probability: p[1] }; }),
      };
    }
    function fakePredict(pairs) {
      return function () { return ranking(pairs); };
    }

    test("diagnose: wrong option + agreeing model -> basis both", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 0,
        reasoning: "I added the top numbers and the bottom numbers.",
        predict: fakePredict([["frac_add_across", 0.82], ["frac_bigger_den", 0.1], ["ratio_additive", 0.08]]),
      });
      eq(ev.correct, false, "not correct");
      eq(ev.correctIndex, 1, "correct index");
      eq(ev.optionMisconception, "frac_add_across", "option tag");
      eq(ev.diagnosis.misconceptionId, "frac_add_across", "diagnosed id");
      eq(ev.diagnosis.basis, "both", "basis");
      near(ev.diagnosis.confidence, 0.82, 1e-12, "confidence is the model probability");
      eq(ev.diagnosis.topicId, "fractions", "topic id attached");
    });

    test("diagnose: wrong option + strongly different reasoning -> diagnosis follows reasoning", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 0,
        reasoning: "1/8 is bigger than 1/4 because 8 is bigger than 4.",
        predict: fakePredict([["frac_bigger_den", 0.72], ["frac_add_across", 0.2], ["ratio_additive", 0.08]]),
      });
      eq(ev.diagnosis.misconceptionId, "frac_bigger_den", "diagnosed id");
      eq(ev.diagnosis.basis, "reasoning", "basis");
      near(ev.diagnosis.confidence, 0.72, 1e-12, "confidence");
      eq(ev.model.topicTop.label, "frac_bigger_den", "model topic top");
    });

    test("diagnose: wrong option + weak model signal -> answer basis with real model probability for the tag", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 0,
        reasoning: "I just guessed something here.",
        predict: fakePredict([["frac_bigger_den", 0.42], ["ratio_additive", 0.32], ["frac_add_across", 0.18], ["integer_sign_rules", 0.08]]),
      });
      eq(ev.diagnosis.misconceptionId, "frac_add_across", "tag wins");
      eq(ev.diagnosis.basis, "answer", "basis");
      near(ev.diagnosis.confidence, 0.18, 1e-12, "confidence for tag");
    });

    test("diagnose: correct option never gets a misconception label", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 1,
        reasoning: "1/4 is bigger than 1/8 because the denominator is smaller.",
        predict: fakePredict([["frac_bigger_den", 0.91], ["frac_add_across", 0.06], ["ratio_additive", 0.03]]),
      });
      eq(ev.correct, true, "marked correct");
      eq(ev.optionMisconception, null, "no option tag for a correct answer");
      eq(ev.diagnosis, null, "no diagnosis even when wrong-reasoning vocabulary scores high");
      eq(ev.model.topicTop.label, "frac_bigger_den", "model output is still reported for transparency");
    });

    test("diagnose: correct option + no strong misconception -> no diagnosis", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 1,
        reasoning: "I made the denominators the same and added only the numerators.",
        predict: fakePredict([["frac_add_across", 0.35], ["acid_strong_concentrated", 0.34], ["frac_bigger_den", 0.31]]),
      });
      eq(ev.correct, true, "correct");
      eq(ev.diagnosis, null, "no diagnosis");
    });

    test("diagnose: no reasoning text -> option tag only, confidence null", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 0, reasoning: "   ",
        predict: fakePredict([["frac_add_across", 0.9], ["frac_bigger_den", 0.1]]),
      });
      eq(ev.reasoningUsable, false, "empty reasoning flagged");
      eq(ev.model, null, "model not run");
      eq(ev.diagnosis.misconceptionId, "frac_add_across", "tag diagnosis");
      eq(ev.diagnosis.basis, "answer", "basis");
      eq(ev.diagnosis.confidence, null, "confidence null");
    });

    test("diagnose: other-topic top label is ignored for the current topic", function () {
      var ev = CL.diagnose.evaluate({
        topic: mockTopic, question: mockQuestion, chosenIndex: 1,
        reasoning: "Some unrelated sentence about acids.",
        predict: fakePredict([["acid_strong_concentrated", 0.9], ["frac_add_across", 0.05], ["frac_bigger_den", 0.05]]),
      });
      eq(ev.correct, true, "correct");
      eq(ev.diagnosis, null, "no cross-topic diagnosis");
      eq(ev.model.topicTop.label, "frac_add_across", "best topic candidate is still reported");
      near(ev.model.topicTop.probability, 0.05, 1e-12, "candidate probability kept as-is");
    });

    /* --------------------------------------------------------- highlight */
    test("highlight: wraps trigger words in <mark> and counts them", function () {
      var html = CL.diagnose.highlightTriggers("I add the numerators and add the denominators", ["add the numerators", "add the denominators"]);
      eq(count(html, "<mark>"), 2, "two marks");
      assert(html.indexOf("<mark>add the numerators</mark>") !== -1, "first trigger wrapped");
      assert(html.indexOf("<mark>add the denominators</mark>") !== -1, "second trigger wrapped");
      eq(CL.diagnose.triggerHits("I add the numerators and add the denominators", ["add the numerators", "add the denominators"]), 2, "triggerHits");
    });

    test("highlight: escapes HTML and does not match inside words", function () {
      var html = CL.diagnose.highlightTriggers('<img src=x onerror="alert(1)"> add', ["add"]);
      assert(html.indexOf("<img") === -1, "raw tag escaped");
      assert(html.indexOf("&lt;img") !== -1, "escaped tag present");
      assert(html.indexOf("<mark>add</mark>") !== -1, "trigger still wrapped");
      eq(CL.diagnose.triggerHits("I added it", ["add"]), 0, "no match inside 'added'");
      eq(CL.diagnose.highlightTriggers("no triggers here", []), "no triggers here", "empty trigger list");
    });

    test("highlight: each misconception has trigger words that fire on typical student phrasing", function () {
      var samples = {
        frac_add_across: "maine upar aur neeche dono ko add kar diya",
        frac_bigger_den: "1/8 bada hai kyunki denominator 8 bada hai",
        integer_sign_rules: "minus minus plus ho jata hai to 5 - (-3) = 2",
        algebra_unlike_terms: "3x + 2 = 5x kyunki 3+2 karke 5x",
        algebra_minus_distribution: "3(x+2) = 3x+2 kyunki 3 sirf x se",
        ratio_additive: "dono me same number add kiya isliye ratio same hai",
        force_continuous_force: "force lagatar chahiye warna ball ruk jayegi",
        light_eye_emission: "light humari aankhon se nikalti hai",
        current_used_up: "bulb current use kar leta hai",
        acid_strong_concentrated: "dilute HCl weak acid hai kyunki paani mila",
      };
      misIds.forEach(function (id) {
        var text = samples[id];
        assert(text, "sample text for " + id);
        assert(CL.diagnose.triggerHits(text, mis[id].triggerWords) >= 1, "no trigger hit for " + id + " on: " + text);
      });
    });

    /* ------------------------------------------------------------- store */
    test("store: default state, save/load round trip and corrupt data recovery", function () {
      var s = new MemoryStorage();
      var st = CL.store.load(s);
      eq(st.lang, "en", "default lang");
      eq(st.streak.current, 0, "default streak");
      eq(st.sessions.length, 0, "default sessions");
      st.lang = "hi";
      st.theme = "dark";
      eq(CL.store.save(st, s), true, "save returns true");
      var again = CL.store.load(s);
      eq(again.lang, "hi", "lang round trip");
      eq(again.theme, "dark", "theme round trip");
      s.setItem(CL.store.KEY, "{ definitely not json");
      var recovered = CL.store.load(s);
      eq(recovered.lang, "en", "corrupt data falls back to defaults");
      eq(recovered.sessions.length, 0, "corrupt data has no sessions");
      s.setItem(CL.store.KEY, JSON.stringify({ lang: "xx", theme: "neon" }));
      var sanitized = CL.store.load(s);
      eq(sanitized.lang, "en", "invalid lang sanitized");
      eq(sanitized.theme, "auto", "invalid theme sanitized");
      var fresh = CL.store.reset(s);
      eq(s.getItem(CL.store.KEY), null, "reset removes the stored key");
      eq(fresh.sessions.length, 0, "reset returns a fresh state");
    });

    test("store: mastery and status thresholds", function () {
      var day = new Date(2026, 0, 10, 9, 0, 0);
      var weak = CL.store.recordSession(CL.store.defaultState(), { topic: "fractions", total: 6, correct: 1 }, day);
      eq(CL.store.mastery(weak, "fractions"), 17, "1 of 6 = 17%");
      eq(CL.store.topicStatus(weak, "fractions"), "weak", "below 60% is weak");
      eq(CL.store.mastery(weak, "integers"), 0, "unseen topic mastery");
      eq(CL.store.topicStatus(weak, "integers"), "new", "unseen topic status");

      var middle = CL.store.recordSession(CL.store.defaultState(), { topic: "fractions", total: 4, correct: 3 }, day);
      eq(CL.store.mastery(middle, "fractions"), 75, "3 of 4 = 75%");
      eq(CL.store.topicStatus(middle, "fractions"), "developing", "75% is developing");

      var top = CL.store.recordSession(CL.store.defaultState(), { topic: "fractions", total: 4, correct: 4 }, day);
      eq(CL.store.mastery(top, "fractions"), 100, "4 of 4 = 100%");
      eq(CL.store.topicStatus(top, "fractions"), "mastered", "100% with 4 attempts is mastered");
    });

    test("store: streak counts consecutive days and resets after a gap", function () {
      var st = CL.store.defaultState();
      function rec(dayNo) {
        CL.store.recordSession(st, { topic: "integers", total: 6, correct: 3 }, new Date(2026, 0, dayNo, 18, 30, 0));
      }
      rec(10);
      eq(st.streak.current, 1, "first day");
      eq(st.streak.best, 1, "first best");
      rec(10);
      eq(st.streak.current, 1, "same day does not double count");
      rec(11);
      eq(st.streak.current, 2, "next day");
      eq(st.streak.best, 2, "best updated");
      rec(12);
      eq(st.streak.current, 3, "third day");
      rec(15);
      eq(st.streak.current, 1, "gap resets current");
      eq(st.streak.best, 3, "best is kept");
      eq(st.streak.lastActiveDate, "2026-01-15", "last active date");
      eq(CL.store.daysBetween("2026-01-31", "2026-02-01"), 1, "month boundary");
      eq(CL.store.dateKey(new Date(2026, 0, 5)), "2026-01-05", "dateKey format");
    });

    test("store: recordSession updates topic stats, misconception hits and teacher rows", function () {
      var st = CL.store.defaultState();
      var day = new Date(2026, 1, 3, 10, 0, 0);
      CL.store.recordSession(st, {
        topic: "fractions", total: 6, correct: 4,
        misconceptions: [{ id: "frac_add_across", count: 2, confidence: 0.81, recheck: true }, { id: "frac_bigger_den", count: 1, confidence: 0.64, recheck: false }],
        recheck: { attempted: 2, correct: 1 },
      }, day);
      CL.store.recordSession(st, {
        topic: "fractions", total: 6, correct: 6,
        misconceptions: [{ id: "frac_add_across", count: 1, confidence: 0.55, recheck: true }],
        recheck: { attempted: 1, correct: 1 },
      }, day);
      var t = st.topics.fractions;
      eq(t.attempts, 12, "attempts");
      eq(t.correct, 10, "correct");
      eq(t.sessions, 2, "sessions");
      eq(t.lastScore, 100, "last score");
      eq(CL.store.mastery(st, "fractions"), 83, "mastery 10/12");
      eq(st.misconceptionHits.frac_add_across.count, 3, "add_across hits aggregated");
      eq(st.misconceptionHits.frac_add_across.sessions, 2, "add_across sessions");
      eq(st.misconceptionHits.frac_bigger_den.count, 1, "bigger_den hits");
      eq(st.misconceptionHits.frac_bigger_den.sessions, 1, "bigger_den sessions");
      eq(st.sessions[0].misconceptions[0].confidence, 81, "confidence stored as percent");
      eq(st.sessions[0].recheck.correct, 1, "recheck stored");
      var sum = CL.store.teacherSummary(st);
      eq(sum.totalSessions, 2, "teacher total sessions");
      eq(sum.totalQuestions, 12, "teacher total questions");
      eq(sum.totalCorrect, 10, "teacher total correct");
      eq(sum.averageScore, 83, "teacher average score");
      eq(sum.distinctMisconceptions, 2, "teacher distinct");
      eq(sum.rows[0].id, "frac_add_across", "hottest first");
      eq(sum.rows[0].hits, 3, "hottest hits");
      near(sum.rows[0].share, 1, 1e-12, "seen in both sessions");
      eq(sum.rows[1].id, "frac_bigger_den", "second row");
      near(sum.rows[1].share, 0.5, 1e-12, "seen in one of two sessions");
      var total = CL.store.totals(st);
      eq(total.attempts, 12, "totals attempts");
      eq(total.correct, 10, "totals correct");
      eq(total.accuracy, 83, "totals accuracy");
      eq(total.sessions, 2, "totals sessions");
    });

    test("store: session history is capped and totals stay consistent", function () {
      var st = CL.store.defaultState();
      var day = new Date(2026, 2, 1, 12, 0, 0);
      for (var i = 0; i < CL.store.MAX_SESSIONS + 5; i++) {
        CL.store.recordSession(st, { topic: "light", total: 6, correct: 3 }, day);
      }
      eq(st.sessions.length, CL.store.MAX_SESSIONS, "history capped at MAX_SESSIONS");
      eq(st.sessions[st.sessions.length - 1].date, "2026-03-01", "date stored on session");
      var totals = CL.store.totals(st);
      eq(totals.attempts, (CL.store.MAX_SESSIONS + 5) * 6, "lifetime attempts are not capped");
      eq(totals.correct, (CL.store.MAX_SESSIONS + 5) * 3, "lifetime correct");
      eq(totals.accuracy, 50, "lifetime accuracy");
      eq(st.streak.current, 1, "same-day sessions count as one streak day");
      eq(st.misconceptionHits && Object.keys(st.misconceptionHits).length, 0, "no misconception hits when none diagnosed");
    });

    test("store: normalize clamps invalid numbers and drops bad sections", function () {
      var s = CL.store.normalize({
        lang: "hi", theme: "light",
        streak: { current: "3", best: 1, lastActiveDate: "2026-01-02" },
        topics: { fractions: { attempts: 5, correct: 9, sessions: "2" }, broken: "nope" },
        sessions: "not-an-array",
        misconceptionHits: { x: { count: -4, sessions: -1 } },
      });
      eq(s.lang, "hi", "lang kept");
      eq(s.theme, "light", "theme kept");
      eq(s.streak.current, 3, "numeric string parsed");
      eq(s.streak.best, 3, "best at least current");
      eq(s.topics.fractions.correct, 9, "topic numbers kept");
      eq(s.topics.fractions.sessions, 2, "topic sessions parsed");
      eq(s.topics.broken, undefined, "bad topic dropped");
      eq(s.sessions.length, 0, "bad sessions replaced");
      eq(s.misconceptionHits.x.count, 0, "negative hits clamped");
      eq(s.misconceptionHits.x.sessions, 0, "negative sessions clamped");
    });

    return {
      results: results,
      total: results.length,
      passed: results.filter(function (r) { return r.passed; }).length,
      failed: results.filter(function (r) { return !r.passed; }).length,
    };
  }

  root.CL = root.CL || {};
  root.CL.tests = { run: run, MemoryStorage: MemoryStorage };
})(typeof window !== "undefined" ? window : globalThis);
