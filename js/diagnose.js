/* ConceptLens - diagnosis rules and text highlighting (pure logic). */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Combine the chosen option and the reasoning model into one diagnosis.
   *
   * Rules (deterministic, see docs in app "How it works"):
   *  - A tagged wrong option is evidence for its misconception (optionTag).
   *  - The model reads the reasoning text and gives a probability to each topic misconception.
   *  - Wrong option:
   *      * model agrees with optionTag (>= 0.40)            -> optionTag, basis "both"
   *      * model gives another topic misconception >= 0.60  -> that one, basis "reasoning"
   *      * otherwise                                        -> optionTag, basis "answer"
   *        (confidence = model's probability for optionTag, or null without a model)
   *  - Correct option:
   *      * never diagnosed. The classifier was trained only on wrong-reasoning
   *        examples, so a correct explanation can still score on the vocabulary of a
   *        misconception. Calling that a "hidden gap" produced false alarms, so a
   *        correct answer is always reported as correct with no diagnosis.
   *
   * opts = { topic, question, chosenIndex, reasoning, predict }  (predict may be null)
   */
  function evaluate(opts) {
    var topic = opts.topic;
    var question = opts.question;
    var chosenIndex = opts.chosenIndex;
    var reasoning = String(opts.reasoning == null ? "" : opts.reasoning).trim();
    var topicMis = topic.misconceptions || [];

    var correctIndex = -1;
    for (var i = 0; i < question.options.length; i++) {
      if (question.options[i].correct) {
        correctIndex = i;
        break;
      }
    }
    var chosen = typeof chosenIndex === "number" ? question.options[chosenIndex] || null : null;
    var isCorrect = chosenIndex === correctIndex;
    var optionTag = chosen && chosen.misconception ? chosen.misconception : null;

    var tokenCount = 0;
    if (CL.inference && CL.inference.tokenizeWords) {
      tokenCount = CL.inference.tokenizeWords(reasoning).length;
    } else {
      tokenCount = reasoning.split(/\s+/).filter(function (w) { return w.length >= 2; }).length;
    }

    var model = null;
    if (opts.predict && reasoning && tokenCount > 0) {
      var p = opts.predict(reasoning);
      if (p) {
        var probabilities = {};
        var topicTop = null;
        for (var r = 0; r < p.ranking.length; r++) {
          var item = p.ranking[r];
          probabilities[item.label] = item.probability;
          if (!topicTop && topicMis.indexOf(item.label) !== -1) topicTop = item;
        }
        model = {
          label: p.label,
          confidence: p.confidence,
          topicTop: topicTop,
          probabilities: probabilities,
        };
      }
    }

    var top = model && model.topicTop ? model.topicTop : null;
    var diagnosis = null;

    function make(id, basis, confidence) {
      return {
        misconceptionId: id,
        topicId: topic.id,
        confidence: typeof confidence === "number" && isFinite(confidence) ? confidence : null,
        basis: basis,
      };
    }

    if (optionTag) {
      if (top && top.label === optionTag && top.probability >= 0.4) {
        diagnosis = make(optionTag, "both", top.probability);
      } else if (top && top.probability >= 0.6) {
        diagnosis = make(top.label, "reasoning", top.probability);
      } else {
        diagnosis = make(optionTag, "answer", model ? model.probabilities[optionTag] || 0 : null);
      }
    }

    return {
      correct: isCorrect,
      correctIndex: correctIndex,
      chosenIndex: chosenIndex,
      optionMisconception: optionTag,
      reasoningUsable: tokenCount > 0,
      model: model
        ? {
            label: model.label,
            confidence: model.confidence,
            topicTop: top ? { label: top.label, probability: top.probability } : null,
          }
        : null,
      diagnosis: diagnosis,
    };
  }

  /**
   * Wrap trigger words in <mark> tags. All text is HTML-escaped first, so the
   * output is safe to insert with innerHTML.
   */
  function highlightTriggers(text, words) {
    var raw = String(text == null ? "" : text);
    var list = (words || [])
      .filter(function (w) { return typeof w === "string" && w.length > 0; })
      .slice()
      .sort(function (a, b) { return b.length - a.length; });
    if (!list.length || !raw) return escapeHtml(raw);

    var alnumStart = /^[\p{L}\p{N}]/u;
    var alnumEnd = /[\p{L}\p{N}]$/u;
    var parts = list.map(function (w) {
      var pre = alnumStart.test(w) ? "(?<![\\p{L}\\p{N}])" : "";
      var post = alnumEnd.test(w) ? "(?![\\p{L}\\p{N}])" : "";
      return pre + escapeRegExp(w) + post;
    });
    var re;
    try {
      re = new RegExp("(" + parts.join("|") + ")", "giu");
    } catch (e) {
      // Older engines without Unicode look-behind
      re = new RegExp("(" + list.map(escapeRegExp).join("|") + ")", "gi");
    }
    var pieces = raw.split(re);
    var out = [];
    for (var i = 0; i < pieces.length; i++) {
      var piece = pieces[i];
      if (piece === undefined || piece === "") continue;
      if (i % 2 === 1) out.push("<mark>" + escapeHtml(piece) + "</mark>");
      else out.push(escapeHtml(piece));
    }
    return out.join("");
  }

  /** Count how many trigger phrases appear in the text. */
  function triggerHits(text, words) {
    var html = highlightTriggers(text, words);
    var m = html.match(/<mark>/g);
    return m ? m.length : 0;
  }

  CL.diagnose = {
    evaluate: evaluate,
    highlightTriggers: highlightTriggers,
    triggerHits: triggerHits,
    escapeHtml: escapeHtml,
    escapeRegExp: escapeRegExp,
  };
})(typeof window !== "undefined" ? window : globalThis);
