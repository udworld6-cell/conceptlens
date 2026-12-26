/* ConceptLens - diagnostic quiz flow, diagnosis panel and session finish. */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  var app = CL.app;
  var esc = CL.diagnose.escapeHtml;

  function newQuiz(topicId) {
    return {
      topicId: topicId,
      index: 0,
      results: {},
      recheck: { attempted: 0, correct: 0 },
      startedAt: Date.now(),
    };
  }

  function pct(x) {
    return Math.round(x * 100) + "%";
  }

  app.views.quiz = function (rootEl, params) {
    var topic = app.topicById(params[0]);
    if (!topic) {
      rootEl.innerHTML = '<section class="card"><h1>Topic not found</h1><p>Pick a topic from the list to start a diagnosis.</p><a class="btn primary" href="#/">All topics</a></section>';
      return;
    }
    if (!app.quizSession || app.quizSession.topicId !== topic.id) {
      app.quizSession = newQuiz(topic.id);
    }
    renderQuestion(rootEl, topic, app.quizSession);
  };

  function renderQuestion(rootEl, topic, qs) {
    var questions = topic.questions;
    var q = questions[qs.index];
    var n = questions.length;
    var res = qs.results[q.id] || null;
    var lang = app.lang();
    var t = function (k) { return CL.t(lang, k); };

    var pageTitle = topic.name + " · Question " + (qs.index + 1) + " of " + n;
    rootEl.setAttribute("data-title", pageTitle);
    document.title = pageTitle + " · ConceptLens";

    var optionsHTML = q.options.map(function (o, i) {
      var letter = String.fromCharCode(65 + i);
      var checked = res && res.chosenIndex === i ? " checked" : "";
      var cls = "";
      if (res) {
        if (o.correct) cls = " is-correct";
        else if (res.chosenIndex === i) cls = " is-wrong";
      }
      return (
        '<label class="option' + cls + '">' +
        '<input type="radio" name="option" value="' + i + '"' + checked + (res ? " disabled" : "") + ">" +
        '<span class="option-key" aria-hidden="true">' + letter + "</span>" +
        '<span class="option-text">' + esc(o.text) + "</span>" +
        (res && o.correct ? '<span class="option-tag ok">Correct</span>' : "") +
        (res && !o.correct && res.chosenIndex === i ? '<span class="option-tag bad">Your answer</span>' : "") +
        "</label>"
      );
    }).join("");

    var isLast = qs.index === n - 1;
    var diagHTML = "";
    if (res) diagHTML = buildResultHTML(topic, q, res, lang, isLast);

    rootEl.innerHTML =
      '<div class="quiz-top"><a class="btn ghost tiny" href="#/">' +
      '<span aria-hidden="true">←</span> Exit</a>' +
      '<div class="quiz-progress"><span class="quiz-progress-text">' + esc(topic.name) + " · Question " + (qs.index + 1) + " of " + n + "</span>" +
      '<div class="progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (qs.index + 1) + '"><span style="width:' + Math.round(((qs.index + 1) / n) * 100) + '%"></span></div></div></div>' +
      '<section class="card question-card">' +
      '<p class="eyebrow">Diagnostic question ' + (qs.index + 1) + " · " + esc(topic.grades) + "</p>" +
      '<h1 class="q-prompt" id="q-prompt">' + esc(q.prompt) + "</h1>" +
      '<form id="answer-form" novalidate>' +
      '<fieldset class="options-fieldset"' + (res ? " disabled" : "") + '><legend class="sr-only">Choose one answer</legend>' +
      '<div class="options" role="radiogroup" aria-labelledby="q-prompt">' + optionsHTML + "</div></fieldset>" +
      '<div class="reasoning"><label for="reasoning"><strong>Explain your reasoning</strong> <span class="hint">One line is enough. English or Hinglish.</span></label>' +
      '<textarea id="reasoning" name="reasoning" rows="2" maxlength="400" placeholder="How did you get your answer? e.g. I added the top numbers and the bottom numbers"' + (res ? " disabled" : "") + ">" + (res ? esc(res.reasoning) : "") + "</textarea></div>" +
      '<p class="form-error" id="form-error" role="alert" hidden></p>' +
      (!res
        ? '<div class="actions"><button type="submit" class="btn primary" id="check-btn">Check answer</button><button type="button" class="btn ghost" id="clear-btn">Clear</button></div>'
        : "") +
      "</form>" +
      "</section>" +
      '<div id="diagnosis-slot">' + diagHTML + "</div>";

    // --- events -----------------------------------------------------------
    var form = rootEl.querySelector("#answer-form");
    var errEl = rootEl.querySelector("#form-error");
    var clearBtn = rootEl.querySelector("#clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        form.reset();
        if (errEl) errEl.hidden = true;
        var ta = rootEl.querySelector("#reasoning");
        if (ta) ta.focus();
      });
    }

    function showError(msg, focusEl) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
      if (focusEl) focusEl.focus();
    }

    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (qs.results[q.id]) return;
        var chosen = form.querySelector('input[name="option"]:checked');
        var textarea = form.querySelector("#reasoning");
        var reasoning = textarea.value.trim();
        if (!chosen) {
          showError("Choose one option first, then explain your thinking.", form.querySelector('input[name="option"]'));
          return;
        }
        if (!CL.inference.tokenizeWords(reasoning).length) {
          showError("Add one short line of reasoning so the model can read your thinking.", textarea);
          return;
        }
        var submitBtn = form.querySelector("#check-btn");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Diagnosing…";
        }
        var chosenIndex = Number(chosen.value);
        var ready = app.predictor ? Promise.resolve(app.predictor) : app.modelPromise ? app.modelPromise : Promise.resolve(null);
        ready.then(function (predictor) {
          var evaluation = CL.diagnose.evaluate({
            topic: topic,
            question: q,
            chosenIndex: chosenIndex,
            reasoning: reasoning,
            predict: predictor ? predictor.predict : null,
          });
          qs.results[q.id] = {
            chosenIndex: chosenIndex,
            reasoning: reasoning,
            eval: evaluation,
            recheckChoice: null,
            recheckCorrect: null,
          };
          renderQuestion(rootEl, topic, qs);
          focusDiagnosis(rootEl);
        }).catch(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Check answer";
          }
          showError("Something went wrong while diagnosing. Please try again.", textarea);
        });
      });
    }

    // re-check option buttons
    Array.prototype.forEach.call(rootEl.querySelectorAll("[data-recheck-index]"), function (btn) {
      btn.addEventListener("click", function () {
        var r = qs.results[q.id];
        if (!r || r.recheckChoice != null) return;
        var mis = CL.misconceptions[r.eval.diagnosis.misconceptionId];
        var idx = Number(btn.getAttribute("data-recheck-index"));
        r.recheckChoice = idx;
        r.recheckCorrect = idx === mis.recheck.answer;
        qs.recheck.attempted += 1;
        if (r.recheckCorrect) qs.recheck.correct += 1;
        renderQuestion(rootEl, topic, qs);
        var fb = rootEl.querySelector("#recheck-feedback");
        if (fb) {
          fb.setAttribute("tabindex", "-1");
          fb.focus();
        }
      });
    });

    // next / finish
    var nextBtn = rootEl.querySelector("#next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (qs.index >= questions.length - 1) {
          finishSession(topic, qs);
        } else {
          qs.index += 1;
          renderQuestion(rootEl, topic, qs);
          var prompt = rootEl.querySelector("#q-prompt");
          if (prompt) {
            prompt.setAttribute("tabindex", "-1");
            prompt.focus();
          }
          root.scrollTo(0, 0);
        }
      });
    }
  }

  function focusDiagnosis(rootEl) {
    var target = rootEl.querySelector("#diag-title") || rootEl.querySelector("#result-title");
    if (target) {
      try { target.focus({ preventScroll: false }); } catch (e) { target.focus(); }
    }
  }

  function buildResultHTML(topic, q, res, lang, isLast) {
    var t = function (k) { return CL.t(lang, k); };
    var ev = res.eval;
    var correctOption = q.options[ev.correctIndex];
    var chosenOption = q.options[res.chosenIndex];
    var out = [];

    // verdict strip
    if (!ev.correct) {
      out.push(
        '<div class="verdict wrong" role="status"><span class="verdict-icon" aria-hidden="true">✕</span><div>' +
        "<p class=\"verdict-title\">Not quite. The correct answer is <strong>" + esc(correctOption.text) + "</strong>.</p>" +
        '<p class="small-text">' + t("yourAnswer") + ": " + esc(chosenOption.text) + "</p></div></div>"
      );
    } else if (!ev.diagnosis) {
      out.push(
        '<div class="verdict ok" role="status" id="result-title" tabindex="-1"><span class="verdict-icon" aria-hidden="true">✓</span><div>' +
        '<p class="verdict-title">' + esc(t("correctTitle")) + "</p><p class=\"small-text\">" + esc(t("correctBody")) + "</p></div></div>"
      );
    }

    var d = ev.diagnosis;
    if (!d) {
      out.push('<div class="actions diag-actions"><button type="button" class="btn primary" id="next-btn">' + esc(isLast ? t("finish") : t("next")) + "</button></div>");
      return out.join("");
    }

    var mis = CL.misconceptions[d.misconceptionId];
    var topicData = app.topicById(mis.topic) || topic;
    var basisText = d.basis === "both" ? t("basisBoth") : d.basis === "reasoning" ? t("basisReasoning") : t("basisAnswer");
    var confText = d.confidence == null ? "—" : pct(d.confidence);
    var heading = t("diagnosisTitle");

    // trigger words
    var hits = CL.diagnose.triggerHits(res.reasoning, mis.triggerWords);
    var highlighted = CL.diagnose.highlightTriggers(res.reasoning, mis.triggerWords);

    // extra model notes
    var notes = [t("confidenceHelp")];
    if (d.basis === "answer" && ev.model && ev.model.topicTop && ev.model.topicTop.label !== d.misconceptionId) {
      var other = CL.misconceptions[ev.model.topicTop.label];
      notes.push(t("modelAlso") + ": " + esc(other ? other.name : ev.model.topicTop.label) + " (" + pct(ev.model.topicTop.probability) + ").");
    }
    if (d.basis === "reasoning" && ev.optionMisconception) {
      var om = CL.misconceptions[ev.optionMisconception];
      notes.push(esc(t("optionLinkedTo")) + " " + esc(om ? om.name : ev.optionMisconception) + ".");
    }
    if (!ev.model) notes.push(t("modelNone"));

    var steps = mis.fix.steps[lang] || mis.fix.steps.en;
    var rc = mis.recheck;
    var answered = res.recheckChoice != null;

    out.push(
      '<section class="diagnosis" aria-labelledby="diag-title">' +
      '<header class="diag-head">' +
      '<span class="pill status-weak">' + esc(heading) + "</span>" +
      '<h2 id="diag-title" tabindex="-1">' + esc(mis.name) + "</h2>" +
      '<div class="conf" aria-label="' + esc(t("confidence")) + ": " + confText + '"><span class="conf-num">' + confText + '</span><span class="conf-label">' + esc(t("confidence")) + "</span></div>" +
      "</header>" +
      '<p class="basis">' + esc(basisText) + "</p>" +
      (notes.length ? '<p class="small-text muted">' + notes.join(" ") + "</p>" : "") +
      // reasoning echo
      '<div class="reasoning-echo"><span class="label">' + esc(t("yourReasoning")) + "</span><blockquote>" + highlighted + "</blockquote>" +
      '<p class="small-text muted">' + esc(hits ? t("highlightNote") : t("noTriggerNote")) + "</p></div>" +
      // why + map
      '<div class="diag-grid">' +
      '<div class="diag-col"><h3>' + esc(t("whyTitle")) + "</h3><p>" + esc(mis.why[lang] || mis.why.en) + "</p></div>" +
      '<div class="diag-col map-col"><h3>Prerequisite concept map <span class="weak-tag">' + esc(t("weakLink")) + ": " + esc(topicData.map[mis.map.weakNode]) + "</span></h3>" +
      '<div class="cmap-scroll" tabindex="0" role="group" aria-label="Prerequisite concept map">' +
      CL.conceptmap.renderMap({ labels: topicData.map, weakNode: mis.map.weakNode, weakEdge: mis.map.weakEdge, idPrefix: "map-" + q.id, title: topicData.name }) +
      "</div>" +
      '<p class="small-text muted cmap-hint">' + esc(t("cmapHint")) + "</p>" +
      '<p class="small-text muted">' + esc(t("cmapCaption")) + "</p></div>" +
      "</div>" +
      // fix-it lesson
      '<div class="lesson"><h3>' + esc(t("fixTitle")) + '<span class="lesson-title"> · ' + esc(mis.fix.title[lang] || mis.fix.title.en) + "</span></h3>" +
      '<ol class="lesson-steps">' + steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
      '<p class="lesson-example"><strong>' + esc(t("exampleTitle")) + ":</strong> " + esc(mis.fix.example[lang] || mis.fix.example.en) + "</p>" +
      '<p class="lesson-tip"><strong>' + esc(t("tipTitle")) + ":</strong> " + esc(mis.fix.tip[lang] || mis.fix.tip.en) + "</p></div>" +
      // re-check
      '<div class="recheck" aria-labelledby="rc-title"><h3 id="rc-title">' + esc(t("recheckTitle")) + '</h3><p class="rc-note">' + esc(t("recheckNote")) + '</p><p class="rc-prompt">' + esc(rc.prompt) + "</p>" +
      '<div class="rc-options">' + rc.options.map(function (opt, i) {
        var cls = "rc-btn";
        if (answered) {
          if (i === rc.answer) cls += " is-correct";
          else if (i === res.recheckChoice) cls += " is-wrong";
        }
        return '<button type="button" class="' + cls + '" data-recheck-index="' + i + '"' + (answered ? " disabled" : "") + ">" + esc(opt) + "</button>";
      }).join("") + "</div>" +
      (answered
        ? '<div id="recheck-feedback" class="rc-feedback ' + (res.recheckCorrect ? "ok" : "warn") + '" role="status"><p><strong>' + esc(res.recheckCorrect ? t("recheckCorrect") : t("recheckWrong")) + "</strong></p><p>" + esc(rc.explain[lang] || rc.explain.en) + "</p></div>"
        : "") +
      "</div>" +
      // next
      '<div class="actions diag-actions"><button type="button" class="btn primary" id="next-btn">' + esc(isLast ? t("finish") : t("next")) + "</button></div>" +
      "</section>"
    );
    return out.join("");
  }

  function finishSession(topic, qs) {
    var lang = app.lang();
    var total = topic.questions.length;
    var correct = 0;
    var byId = {};
    var list = [];
    topic.questions.forEach(function (q) {
      var r = qs.results[q.id];
      if (!r) return;
      if (r.eval.correct) correct += 1;
      var d = r.eval.diagnosis;
      if (d) {
        var entry = byId[d.misconceptionId];
        if (!entry) {
          entry = { id: d.misconceptionId, count: 0, confidence: null, recheck: false, recheckAttempted: false };
          byId[d.misconceptionId] = entry;
          list.push(entry);
        }
        entry.count += 1;
        if (d.confidence != null && (entry.confidence == null || d.confidence > entry.confidence)) entry.confidence = d.confidence;
        if (r.recheckChoice != null) {
          entry.recheckAttempted = true;
          entry.recheck = !!r.recheckCorrect;
        }
      }
    });
    var prevStats = CL.store.topicStats(app.state, topic.id);
    var previousMastery = prevStats.attempts ? CL.store.mastery(app.state, topic.id) : null;
    CL.store.recordSession(app.state, {
      topic: topic.id,
      total: total,
      correct: correct,
      misconceptions: list,
      recheck: { attempted: qs.recheck.attempted, correct: qs.recheck.correct },
    });
    app.saveState();
    app.lastSummary = {
      topicId: topic.id,
      total: total,
      correct: correct,
      score: Math.round((100 * correct) / total),
      previousMastery: previousMastery,
      newMastery: CL.store.mastery(app.state, topic.id),
      misconceptions: list.map(function (m) {
        return { id: m.id, count: m.count, confidence: m.confidence, recheck: m.recheck, recheckAttempted: m.recheckAttempted };
      }),
      recheck: { attempted: qs.recheck.attempted, correct: qs.recheck.correct },
    };
    app.quizSession = null;
    location.hash = "#/summary";
  }
})(typeof window !== "undefined" ? window : globalThis);
