/* ConceptLens - pure JavaScript inference for the exported scikit-learn model.
 *
 * This file re-implements, by hand, exactly what the Python pipeline does:
 *   1. lowercase the text
 *   2. word TF-IDF   : tokens matching (?u)\b\w\w+\b, unigrams + bigrams, sublinear TF
 *   3. char_wb TF-IDF: character 2..5-grams inside whitespace-padded words, min_df=2 at fit time
 *   4. L2-normalise each TF-IDF block separately (as sklearn FeatureUnion does)
 *   5. linear scores = intercept + W_word . x_word + W_char . x_char
 *   6. softmax over the 10 misconception classes
 *
 * No server, no network, no dependencies.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.CL = root.CL || {};
  root.CL.inference = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var WORD_CHARS_RE = /[\p{L}\p{N}_]+/gu;
  var MULTI_SPACE_RE = /\s\s+/g;

  /** Lowercase exactly once, the way TfidfVectorizer(lowercase=True) does. */
  function normalize(text) {
    return String(text == null ? "" : text).toLowerCase();
  }

  /**
   * Word tokenizer for the word block.
   * sklearn default: (?u)\b\w\w+\b  ->  unicode word runs with length >= 2.
   */
  function tokenizeWords(text) {
    var doc = normalize(text);
    var out = [];
    var m;
    WORD_CHARS_RE.lastIndex = 0;
    while ((m = WORD_CHARS_RE.exec(doc)) !== null) {
      if (m[0].length >= 2) out.push(m[0]);
    }
    return out;
  }

  /** Word unigram + bigram counts, keyed by the term strings stored in the vocabulary. */
  function wordNgramCounts(text) {
    var tokens = tokenizeWords(text);
    var counts = new Map();
    function add(term) {
      counts.set(term, (counts.get(term) || 0) + 1);
    }
    for (var i = 0; i < tokens.length; i++) {
      add(tokens[i]);
      if (i + 1 < tokens.length) add(tokens[i] + " " + tokens[i + 1]);
    }
    return counts;
  }

  /**
   * char_wb analyzer, copied from sklearn.feature_extraction.text._char_wb_ngrams.
   * Multiple whitespace is collapsed, each word is padded with one space on each
   * side, and n-grams (n = 2..5) are taken inside the padded word. A short word
   * (padded length < n) contributes one padded n-gram, then the loop stops.
   */
  function charWbNgramCounts(text, minN, maxN) {
    minN = minN || 2;
    maxN = maxN || 5;
    var doc = normalize(text).replace(MULTI_SPACE_RE, " ");
    var counts = new Map();
    function add(term) {
      counts.set(term, (counts.get(term) || 0) + 1);
    }
    var words = doc.split(/\s+/);
    for (var wi = 0; wi < words.length; wi++) {
      if (words[wi] === "") continue;
      var w = " " + words[wi] + " ";
      var wLen = w.length;
      for (var n = minN; n <= maxN; n++) {
        var offset = 0;
        add(w.slice(offset, offset + n));
        while (offset + n < wLen) {
          offset += 1;
          add(w.slice(offset, offset + n));
        }
        if (offset === 0) break; // count a short word only once
      }
    }
    return counts;
  }

  /**
   * Turn raw counts into an L2-normalised TF-IDF block.
   * Returns a sparse array of [featureIndex, value] pairs.
   * Terms missing from the vocabulary are ignored, as sklearn does at transform time.
   */
  function tfidfBlock(counts, idf, index) {
    var entries = [];
    var normSq = 0;
    counts.forEach(function (count, term) {
      var j = index.get(term);
      if (j === undefined) return;
      var tf = 1 + Math.log(count); // sublinear_tf=True
      var v = tf * idf[j];
      entries.push([j, v]);
      normSq += v * v;
    });
    if (normSq === 0) return [];
    var norm = Math.sqrt(normSq);
    for (var i = 0; i < entries.length; i++) entries[i][1] /= norm;
    return entries;
  }

  function softmax(logits) {
    var max = -Infinity;
    var i;
    for (i = 0; i < logits.length; i++) if (logits[i] > max) max = logits[i];
    var exps = new Array(logits.length);
    var sum = 0;
    for (i = 0; i < logits.length; i++) {
      exps[i] = Math.exp(logits[i] - max);
      sum += exps[i];
    }
    for (i = 0; i < exps.length; i++) exps[i] /= sum;
    return exps;
  }

  /** Build a predictor from the parsed js/model.json object. */
  function createPredictor(model) {
    if (!model || !model.classes || !model.word || !model.char) {
      throw new Error("Invalid model: missing classes/word/char sections");
    }
    var classes = model.classes.slice();
    var nC = classes.length;

    function buildIndex(vocab) {
      var m = new Map();
      for (var i = 0; i < vocab.length; i++) m.set(vocab[i], i);
      return m;
    }
    var wordIndex = buildIndex(model.word.vocab);
    var charIndex = buildIndex(model.char.vocab);

    if (model.word.idf.length !== model.word.vocab.length) {
      throw new Error("Word idf/vocab length mismatch");
    }
    if (model.char.idf.length !== model.char.vocab.length) {
      throw new Error("Char idf/vocab length mismatch");
    }
    if (!Array.isArray(model.coef_word) || !Array.isArray(model.coef_char)) {
      throw new Error("Missing coefficients");
    }
    for (var ci = 0; ci < nC; ci++) {
      if (model.coef_word[ci].length !== model.word.vocab.length) {
        throw new Error("coef_word width mismatch for class " + ci);
      }
      if (model.coef_char[ci].length !== model.char.vocab.length) {
        throw new Error("coef_char width mismatch for class " + ci);
      }
    }
    var wMin = model.word.ngram_range ? model.word.ngram_range[0] : 1;
    var wMax = model.word.ngram_range ? model.word.ngram_range[1] : 2;
    var cMin = model.char.ngram_range ? model.char.ngram_range[0] : 2;
    var cMax = model.char.ngram_range ? model.char.ngram_range[1] : 5;
    if (wMin !== 1 || wMax !== 2) throw new Error("Unsupported word ngram_range");

    function wordBlock(text) {
      return tfidfBlock(wordNgramCounts(text), model.word.idf, wordIndex);
    }
    function charBlock(text) {
      return tfidfBlock(charWbNgramCounts(text, cMin, cMax), model.char.idf, charIndex);
    }

    /**
     * Predict the misconception for one reasoning text.
     * Returns null for empty/blank text; otherwise:
     * { label, confidence, ranking: [{label, probability}, ...] (sorted desc) }
     */
    function predict(text) {
      var raw = String(text == null ? "" : text);
      if (!raw.trim()) return null;
      var xw = wordBlock(raw);
      var xc = charBlock(raw);
      var logits = new Array(nC);
      for (var c = 0; c < nC; c++) {
        var s = model.intercept[c];
        var cw = model.coef_word[c];
        var cc = model.coef_char[c];
        var k;
        for (k = 0; k < xw.length; k++) s += cw[xw[k][0]] * xw[k][1];
        for (k = 0; k < xc.length; k++) s += cc[xc[k][0]] * xc[k][1];
        logits[c] = s;
      }
      var probs = softmax(logits);
      var ranking = [];
      var best = 0;
      for (var i = 0; i < nC; i++) {
        ranking.push({ label: classes[i], probability: probs[i] });
        if (probs[i] > probs[best]) best = i;
      }
      ranking.sort(function (a, b) {
        return b.probability - a.probability;
      });
      return {
        label: classes[best],
        confidence: probs[best],
        ranking: ranking,
      };
    }

    /** Probability of one specific class for a text (0..1). */
    function probabilityOf(text, label) {
      var r = predict(text);
      if (!r) return 0;
      for (var i = 0; i < r.ranking.length; i++) {
        if (r.ranking[i].label === label) return r.ranking[i].probability;
      }
      return 0;
    }

    return {
      predict: predict,
      probabilityOf: probabilityOf,
      classes: classes,
      meta: model.meta || {},
      // exposed for tests and debugging
      debug: {
        wordBlock: wordBlock,
        charBlock: charBlock,
        wordNgramCounts: wordNgramCounts,
        charWbNgramCounts: charWbNgramCounts,
        wordIndex: wordIndex,
        charIndex: charIndex,
      },
    };
  }

  /** Browser helper: load js/model.json and build a predictor. */
  function loadModel(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("Could not load model (" + res.status + ")");
      return res.json();
    }).then(createPredictor);
  }

  return {
    normalize: normalize,
    tokenizeWords: tokenizeWords,
    wordNgramCounts: wordNgramCounts,
    charWbNgramCounts: charWbNgramCounts,
    tfidfBlock: tfidfBlock,
    softmax: softmax,
    createPredictor: createPredictor,
    loadModel: loadModel,
  };
});
