/* ConceptLens - app shell, router and the non-quiz views. */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});
  var app = (CL.app = CL.app || {});
  app.views = app.views || {};
  var esc = CL.diagnose.escapeHtml;

  var ICONS = {
    logo: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/><circle cx="11" cy="11" r="1.6" fill="currentColor" stroke="none"/>',
    fraction: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 12h8.5"/>',
    integer: '<path d="M3 12h18M6 8l-3 4 3 4M18 8l3 4-3 4"/><circle cx="12" cy="6.5" r="1.3" fill="currentColor" stroke="none"/>',
    algebra: '<path d="M5.5 6.5l13 11M18.5 6.5l-13 11"/>',
    ratio: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><circle cx="12" cy="8.2" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="15.8" r="1" fill="currentColor" stroke="none"/>',
    force: '<rect x="2.5" y="8.5" width="7.5" height="7" rx="1.5"/><path d="M10 12h9.5M15.5 8l4 4-4 4"/>',
    light: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',
    electricity: '<path d="M13 2.5L5.5 13.5H11l-1 8L18.5 10H13z"/>',
    acids: '<path d="M9 3.5h6M10 3.5v6.2L5.2 18a2 2 0 001.8 3h10a2 2 0 001.8-3L14 9.7V3.5"/><path d="M7.5 15.5h9"/>',
  };

  var STATUS_LABEL = {
    new: { en: "Not started", hi: "Not started" },
    weak: { en: "Needs work", hi: "Needs work" },
    developing: { en: "Getting there", hi: "Getting there" },
    mastered: { en: "Mastered", hi: "Mastered" },
  };

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
  }
  function lang() {
    return app.state && app.state.lang === "hi" ? "hi" : "en";
  }
  function t(key) {
    return CL.t(lang(), key);
  }
  function topicById(id) {
    var list = CL.topics || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function misById(id) {
    return (CL.misconceptions || {})[id] || null;
  }
  function saveState() {
    CL.store.save(app.state);
  }
  function formatDate(iso, withTime) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    var opts = { day: "numeric", month: "short" };
    if (withTime) {
      opts.hour = "2-digit";
      opts.minute = "2-digit";
    }
    try {
      return d.toLocaleDateString("en-IN", opts);
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 3200);
  }

  function updateModelBadge() {
    var nodes = document.querySelectorAll("[data-model-status]");
    Array.prototype.forEach.call(nodes, function (n) {
      if (app.predictor) {
        var m = app.predictor.meta || {};
        n.textContent = "Offline model ready · " + (app.predictor.classes.length) + " concepts · " + Math.round((m.test_accuracy || 0) * 1000) / 10 + "% held-out accuracy";
        n.className = "model-status ok";
      } else if (app.modelError) {
        n.textContent = "Model file could not load. Diagnosis will use the tagged answer options only.";
        n.className = "model-status warn";
      } else {
        n.textContent = "Loading offline model…";
        n.className = "model-status";
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-model-accuracy]"), function (n) {
      n.textContent = app.predictor && app.predictor.meta ? (app.predictor.meta.test_accuracy * 100).toFixed(1) + "%" : "—";
    });
    var metricsSlots = document.querySelectorAll("[data-model-metrics]");
    Array.prototype.forEach.call(metricsSlots, function (n) {
      if (!app.predictor) {
        n.innerHTML = '<p class="muted">' + (app.modelError ? "Model could not be loaded." : "Loading model details…") + "</p>";
        return;
      }
      var m = app.predictor.meta || {};
      var pc = m.per_class || {};
      var rows = Object.keys(pc).map(function (id) {
        var d = pc[id];
        var name = (misById(id) || {}).name || id;
        return "<tr><td>" + esc(name) + "</td><td>" + d.precision.toFixed(2) + "</td><td>" + d.recall.toFixed(2) + "</td><td>" + d.f1.toFixed(2) + "</td><td>" + d.support + "</td></tr>";
      }).join("");
      n.innerHTML =
        '<div class="metric-grid">' +
        '<div class="metric"><span class="metric-num">' + (m.test_accuracy * 100).toFixed(1) + '%</span><span class="metric-label">held-out accuracy</span></div>' +
        '<div class="metric"><span class="metric-num">' + m.test_macro_f1.toFixed(3) + '</span><span class="metric-label">macro F1</span></div>' +
        '<div class="metric"><span class="metric-num">' + m.n_test + '</span><span class="metric-label">held-out examples</span></div>' +
        '<div class="metric"><span class="metric-num">' + m.n_total + '</span><span class="metric-label">hand-written examples</span></div>' +
        "</div>" +
        '<details class="more"><summary>Per-concept test scores</summary>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Misconception</th><th scope="col">Precision</th><th scope="col">Recall</th><th scope="col">F1</th><th scope="col">Test n</th></tr></thead><tbody>' + rows + "</tbody></table></div></details>";
    });
  }

  function applyTheme() {
    var theme = app.state.theme || "auto";
    var doc = document.documentElement;
    if (theme === "auto") doc.removeAttribute("data-theme");
    else doc.setAttribute("data-theme", theme);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", "Theme: " + theme + ". Click to change.");
      btn.setAttribute("title", "Theme: " + theme);
      btn.innerHTML = icon(theme === "dark" ? "moon" : theme === "light" ? "sun" : "auto");
    }
  }
  ICONS.sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>';
  ICONS.moon = '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>';
  ICONS.auto = '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 000 17z" fill="currentColor" stroke="none"/>';

  function applyLangButtons() {
    var btns = document.querySelectorAll("[data-lang]");
    Array.prototype.forEach.call(btns, function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang() ? "true" : "false");
    });
  }

  function parseRoute() {
    var h = (location.hash || "#/").replace(/^#/, "");
    if (!h || h === "/") return { name: "home", params: [] };
    var parts = h.split("/").filter(Boolean);
    return { name: parts[0], params: parts.slice(1) };
  }

  function updateNav(name) {
    var target = name === "summary" ? "dashboard" : name === "quiz" ? "home" : name;
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      var active = a.getAttribute("data-nav") === target;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderRoute() {
    var route = parseRoute();
    app.route = route;
    var name = app.views[route.name] ? route.name : "home";
    var main = document.getElementById("main");
    if (!main) return;
    main.innerHTML = "";
    var container = document.createElement("div");
    container.className = "view";
    main.appendChild(container);
    try {
      app.views[name](container, route.params, app);
    } catch (err) {
      container.innerHTML = '<section class="card"><h1>Something went wrong</h1><p>' + esc(String(err && err.message ? err.message : err)) + '</p><p><a class="btn primary" href="#/">Back to topics</a></p></section>';
      if (root.console) console.error(err);
    }
    if (name !== "quiz") app.quizSession = null;
    updateNav(name);
    updateModelBadge();
    document.title = (container.getAttribute("data-title") ? container.getAttribute("data-title") + " · " : "") + "ConceptLens";
    root.scrollTo(0, 0);
    var h1 = container.querySelector("h1");
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      try { h1.focus({ preventScroll: true }); } catch (e) { h1.focus(); }
    }
  }

  app.refresh = renderRoute;
  app.saveState = saveState;
  app.lang = lang;
  app.t = t;
  app.topicById = topicById;
  app.icon = icon;
  app.toast = toast;

  /* ---------------------------------------------------------------- home */
  app.views.home = function (rootEl) {
    rootEl.setAttribute("data-title", "Diagnose a misconception");
    var state = app.state;
    var totals = CL.store.totals(state);
    var mastered = 0;
    (CL.topics || []).forEach(function (tp) {
      if (CL.store.topicStatus(state, tp.id) === "mastered") mastered += 1;
    });
    var meta = app.predictor && app.predictor.meta;

    var cards = (CL.topics || []).map(function (tp) {
      var m = CL.store.mastery(state, tp.id);
      var status = CL.store.topicStatus(state, tp.id);
      var cta = status === "new" ? "Start diagnosis" : status === "mastered" ? "Practice again" : "Diagnose again";
      return (
        '<article class="topic-card" aria-labelledby="topic-' + tp.id + '">' +
        '<div class="topic-top">' + icon(tp.icon, "topic-icon") +
        '<div class="topic-head"><h3 id="topic-' + tp.id + '">' + esc(tp.name) + '</h3><p class="topic-meta">' + esc(tp.grades) + "</p></div>" +
        '<span class="pill status-' + status + '">' + esc(STATUS_LABEL[status][lang()]) + "</span></div>" +
        '<p class="topic-blurb">' + esc(tp.blurb[lang()]) + "</p>" +
        '<div class="mastery-row"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + m + '" aria-label="' + esc(tp.name) + ' mastery"><span style="width:' + m + '%"></span></div><span class="mastery-num">' + m + "%</span></div>" +
        '<a class="btn small ' + (status === "weak" ? "primary" : "secondary") + '" href="#/quiz/' + tp.id + '">' + cta +
        '<span class="sr-only">: ' + esc(tp.name) + ' (' + tp.questions.length + " questions)</span></a>" +
        "</article>"
      );
    }).join("");

    rootEl.innerHTML =
      '<section class="hero">' +
      '<p class="eyebrow">ConstructEd 2026 · Track: Understand and Diagnose</p>' +
      "<h1>Know <span class=\"grad\">which idea</span> went wrong.</h1>" +
      '<p class="lede">A red cross only tells you that you are wrong. ConceptLens reads your answer and your reasoning, names the likely misconception, shows the weak link in your concept map, and gives you a 2-minute fix.</p>' +
      '<div class="hero-cta"><a class="btn primary" href="#/quiz/fractions">Try a diagnosis</a><a class="btn ghost" href="#/how">How it works</a></div>' +
      '<p class="model-status-line"><span class="dot" aria-hidden="true"></span><span data-model-status>Loading offline model…</span></p>' +
      "</section>" +
      '<section class="stat-strip" aria-label="Your progress at a glance">' +
      '<div class="stat"><span class="stat-num">' + (state.streak.current || 0) + '</span><span class="stat-label">day streak</span></div>' +
      '<div class="stat"><span class="stat-num">' + totals.attempts + '</span><span class="stat-label">questions answered</span></div>' +
      '<div class="stat"><span class="stat-num">' + mastered + " of " + (CL.topics || []).length + '</span><span class="stat-label">topics mastered</span></div>' +
      '<div class="stat"><span class="stat-num" data-model-accuracy>' + (meta ? (meta.test_accuracy * 100).toFixed(1) + "%" : "—") + '</span><span class="stat-label">model held-out accuracy</span></div>' +
      "</section>" +
      '<section aria-labelledby="pick-heading" class="topics-section">' +
      '<div class="section-head"><h2 id="pick-heading">Pick a topic</h2><p class="muted">8 topics · 6 questions each · about 4 minutes</p></div>' +
      '<div class="topic-grid">' + cards + "</div>" +
      "</section>";
  };

  /* ----------------------------------------------------------- dashboard */
  app.views.dashboard = function (rootEl) {
    rootEl.setAttribute("data-title", "Student dashboard");
    var state = app.state;
    var totals = CL.store.totals(state);
    var weak = [];
    var mastered = [];
    var rows = (CL.topics || []).map(function (tp) {
      var m = CL.store.mastery(state, tp.id);
      var st = CL.store.topicStatus(state, tp.id);
      var ts = CL.store.topicStats(state, tp.id);
      if (st === "weak") weak.push(tp);
      if (st === "mastered") mastered.push(tp);
      return (
        "<tr><th scope=\"row\">" + esc(tp.name) + '</th><td><span class="pill status-' + st + '">' + esc(STATUS_LABEL[st][lang()]) + "</span></td>" +
        '<td><div class="mastery-row"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + m + '" aria-label="' + esc(tp.name) + ' mastery"><span style="width:' + m + '%"></span></div><span class="mastery-num">' + m + "%</span></div></td>" +
        "<td>" + ts.attempts + "</td><td>" + ts.correct + "</td>" +
        '<td><a class="btn tiny secondary" href="#/quiz/' + tp.id + '">' + (st === "new" ? "Start" : "Practice") + "<span class=\"sr-only\"> " + esc(tp.name) + "</span></a></td></tr>"
      );
    }).join("");

    var recent = (state.sessions || []).slice(-8).reverse().map(function (s) {
      var tp = topicById(s.topic);
      var names = (s.misconceptions || []).map(function (m) {
        return esc((misById(m.id) || {}).name || m.id);
      }).join("; ") || "—";
      return (
        "<tr><td>" + esc(formatDate(s.finishedAt, true)) + "</td><td>" + esc(tp ? tp.name : s.topic) + "</td><td>" + s.correct + " / " + s.total + " (" + s.score + "%)</td><td class=\"small-text\">" + names + "</td><td>" + (s.recheck && s.recheck.attempted ? s.recheck.correct + " / " + s.recheck.attempted : "—") + "</td></tr>"
      );
    }).join("");

    var weakCallout = weak.length
      ? '<div class="callout warn"><strong>Topics to fix next:</strong> ' + weak.map(function (tp) {
          return '<a class="chip-link" href="#/quiz/' + tp.id + '">' + esc(tp.name) + "</a>";
        }).join(" ") + "</div>"
      : totals.attempts
        ? '<div class="callout ok"><strong>No weak topics right now.</strong> Keep your streak going with a quick practice session.</div>'
        : "";

    rootEl.innerHTML =
      '<div class="section-head page-head"><div><p class="eyebrow">Student dashboard</p><h1>Your progress</h1></div>' +
      '<div class="head-actions"><a class="btn primary" href="#/">Diagnose a topic</a></div></div>' +
      '<section class="stat-strip" aria-label="Progress summary">' +
      '<div class="stat"><span class="stat-num">' + (state.streak.current || 0) + '</span><span class="stat-label">current streak (days)</span></div>' +
      '<div class="stat"><span class="stat-num">' + (state.streak.best || 0) + '</span><span class="stat-label">best streak (days)</span></div>' +
      '<div class="stat"><span class="stat-num">' + totals.attempts + '</span><span class="stat-label">questions answered</span></div>' +
      '<div class="stat"><span class="stat-num">' + (totals.accuracy == null ? "—" : totals.accuracy + "%") + '</span><span class="stat-label">overall accuracy</span></div>' +
      '<div class="stat"><span class="stat-num">' + mastered.length + " / " + (CL.topics || []).length + '</span><span class="stat-label">topics mastered</span></div>' +
      "</section>" +
      weakCallout +
      '<section class="card" aria-labelledby="mastery-heading"><h2 id="mastery-heading">Mastery by topic</h2>' +
      '<p class="muted small-text">Mastery is the share of diagnostic questions you answered correctly in that topic. A topic counts as mastered at 80% or more with at least 4 attempts, and as weak below 60%.</p>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Topic</th><th scope="col">Status</th><th scope="col">Mastery</th><th scope="col">Answers</th><th scope="col">Correct</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>' + rows + "</tbody></table></div></section>" +
      '<section class="card" aria-labelledby="recent-heading"><h2 id="recent-heading">Recent sessions</h2>' +
      (recent
        ? '<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">When</th><th scope="col">Topic</th><th scope="col">Score</th><th scope="col">Diagnosed misconceptions</th><th scope="col">Re-check</th></tr></thead><tbody>' + recent + "</tbody></table></div>"
        : '<div class="empty"><p>No sessions yet. Pick a topic and answer 6 questions. Your streak starts with your first finished session.</p><a class="btn primary" href="#/">Start a diagnosis</a></div>') +
      "</section>" +
      '<section class="card danger-zone"><h2>Local data</h2><p class="muted small-text">Your progress is stored only in this browser. Resetting removes all sessions and streaks on this device.</p><button type="button" class="btn ghost danger" data-action="reset-data">Reset local data</button></section>';
  };

  /* ------------------------------------------------------------- teacher */
  app.views.teacher = function (rootEl) {
    rootEl.setAttribute("data-title", "Teacher view");
    var summary = CL.store.teacherSummary(app.state);
    var filter = app.teacherFilter || "all";
    var rows = summary.rows.filter(function (r) {
      var m = misById(r.id);
      return filter === "all" || (m && m.topic === filter);
    });
    var topicOptions = '<option value="all"' + (filter === "all" ? " selected" : "") + '>All topics</option>' +
      (CL.topics || []).map(function (tp) {
        return '<option value="' + tp.id + '"' + (filter === tp.id ? " selected" : "") + ">" + esc(tp.name) + "</option>";
      }).join("");
    var body = rows.map(function (r, i) {
      var m = misById(r.id) || { name: r.id, topic: "" };
      var tp = topicById(m.topic);
      return (
        "<tr><td>" + (i + 1) + "</td><td><strong>" + esc(m.name) + '</strong><br><span class="small-text muted code">' + esc(r.id) + "</span></td><td>" + esc(tp ? tp.name : m.topic) + "</td><td><strong>" + r.hits + "</strong></td><td>" + r.sessions + "</td>" +
        '<td><div class="mastery-row"><div class="bar thin" role="img" aria-label="Seen in ' + Math.round(r.share * 100) + '% of sessions"><span style="width:' + Math.round(r.share * 100) + '%"></span></div><span class="mastery-num">' + Math.round(r.share * 100) + "%</span></div></td>" +
        "<td>" + esc(formatDate(r.lastSeen)) + "</td></tr>"
      );
    }).join("");
    var top = rows.length ? (misById(rows[0].id) || {}).name || rows[0].id : "—";

    rootEl.innerHTML =
      '<div class="section-head page-head"><div><p class="eyebrow">Teacher view · local device data</p><h1>Common misconceptions</h1></div>' +
      '<div class="head-actions"><button type="button" class="btn secondary" data-action="export-csv"' + (rows.length ? "" : " disabled") + ">Export CSV</button></div></div>" +
      '<section class="stat-strip" aria-label="Class summary">' +
      '<div class="stat"><span class="stat-num">' + summary.totalSessions + '</span><span class="stat-label">sessions on this device</span></div>' +
      '<div class="stat"><span class="stat-num">' + (summary.averageScore == null ? "—" : summary.averageScore + "%") + '</span><span class="stat-label">average score</span></div>' +
      '<div class="stat"><span class="stat-num">' + summary.distinctMisconceptions + '</span><span class="stat-label">misconceptions seen</span></div>' +
      '<div class="stat stat-wide"><span class="stat-num small-num">' + esc(top) + '</span><span class="stat-label">top hotspot</span></div>' +
      "</section>" +
      '<section class="card" aria-labelledby="table-heading">' +
      '<div class="table-head-row"><h2 id="table-heading">Misconceptions across sessions</h2>' +
      '<label class="select-label">Topic <select id="teacher-topic-filter" data-action="teacher-filter">' + topicOptions + "</select></label></div>" +
      (body
        ? '<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">#</th><th scope="col">Misconception</th><th scope="col">Topic</th><th scope="col">Times diagnosed</th><th scope="col">Sessions affected</th><th scope="col">Share of sessions</th><th scope="col">Last seen</th></tr></thead><tbody>' + body + "</tbody></table></div>"
        : '<div class="empty"><p>No misconception data yet for this filter. Run a diagnosis session first. Every finished session on this browser adds to this table.</p><a class="btn primary" href="#/">Start a diagnosis</a></div>') +
      '<p class="muted small-text privacy-note">Privacy: ConceptLens has no backend. Sessions, scores and misconception counts live in this browser only (localStorage). Free-text reasoning is analysed in the page and is never stored or uploaded.</p>' +
      "</section>";
  };

  /* ----------------------------------------------------------------- how */
  app.views.how = function (rootEl) {
    rootEl.setAttribute("data-title", "How it works");
    var steps = [
      ["1", "Answer 6 diagnostic questions", "Each question is a Class 6-10 MCQ. Every wrong option is tagged with one specific misconception, so your choice is already a clue."],
      ["2", "Write one line of reasoning", "Your explanation is read by a real machine-learning model that runs fully inside this page. No server, no API key, no internet."],
      ["3", "See the diagnosis", "You get the likely misconception, why that wrong idea feels right, a confidence percentage, the trigger words highlighted in your text, and an SVG concept map with the weak link in red."],
      ["4", "Fix it and re-check", "A 2-minute micro lesson repairs the weak link. Then one re-check question confirms whether the idea moved."],
    ];
    rootEl.innerHTML =
      '<div class="section-head page-head"><div><p class="eyebrow">How it works</p><h1>From a wrong answer to the weak idea</h1></div></div>' +
      '<section class="how-grid">' + steps.map(function (s) {
        return '<article class="card step-card"><span class="step-num" aria-hidden="true">' + s[0] + '</span><h2>' + s[1] + "</h2><p>" + s[2] + "</p></article>";
      }).join("") + "</section>" +
      '<section class="card" aria-labelledby="model-heading"><h2 id="model-heading">The model is real, not a lookup table</h2>' +
      '<p>The reasoning classifier is trained offline with scikit-learn (<code>tools/train_model.py</code>) on 600 hand-written short student-reasoning examples in English and Hinglish, covering 10 misconceptions. Features are TF-IDF word unigrams and bigrams plus character 2-5-grams (<code>char_wb</code>), fed to a multinomial logistic regression. The script uses a real stratified 80/20 train/test split: 480 examples for training (and cross-validation to choose the regularisation strength C) and 120 examples that are never used for training. The trained weights are exported to <code>js/model.json</code>, and <code>js/inference.js</code> rebuilds the whole TF-IDF + softmax pipeline in plain JavaScript.</p>' +
      '<p class="muted small-text">Confidence shown in a diagnosis is the model probability for the diagnosed misconception given your reasoning text. No number is made up for display.</p>' +
      '<div data-model-metrics><p class="muted">Loading model details…</p></div>' +
      '<p class="small-text">Full report with accuracy, precision, recall, F1, confusion matrix and error analysis: <code>docs/MODEL_REPORT.md</code>. Run <code>.venv/bin/python tools/train_model.py</code> to regenerate it.</p>' +
      "</section>" +
      '<section class="card" aria-labelledby="diag-heading"><h2 id="diag-heading">How a diagnosis is chosen</h2>' +
      "<ul class=\"rules-list\">" +
      "<li><strong>Wrong option, model agrees:</strong> if your chosen wrong option is tagged with the same misconception that the model ranks highest (at least 40%), that is the diagnosis. Confidence is the model probability.</li>" +
      "<li><strong>Wrong option, reasoning differs:</strong> if the model is strongly sure about another misconception of the same topic (at least 60%), the diagnosis follows your reasoning and says so.</li>" +
      "<li><strong>Wrong option, weak text signal:</strong> the diagnosis uses the option tag and shows the model's probability for that tag. Low confidence means your text did not clearly match it.</li>" +
      "<li><strong>Correct option:</strong> the answer is marked correct and no misconception is attached. The model was trained only on wrong-reasoning examples, so it does not accuse a correct explanation.</li>" +
      "</ul>" +
      "<p class=\"muted small-text\">The model only knows the 10 misconceptions it was trained on. It is a diagnosis aid for learning, not an exam grade.</p>" +
      "</section>" +
      '<section class="how-two-col">' +
      '<article class="card"><h2>Concept maps</h2><p>Each topic has a prerequisite chain: earlier ideas on the left, the target idea on the right, and one branch. A misconception is attached to one node and one edge, which is the weak link. Mastery grows as you answer more questions correctly in that topic.</p><p class="small-text muted">Streak = consecutive calendar days with at least one finished session. Mastered = 80% or more with at least 4 answers. Weak = below 60%.</p></article>' +
      '<article class="card"><h2>Privacy and offline use</h2><p>ConceptLens is a static PWA. After the first load, a service worker serves every file from the browser cache, so it works with no internet. Progress, streak and misconception counts are stored in localStorage on your device. Your free-text reasoning is never stored and never leaves the page.</p></article>' +
      "</section>" +
      '<section class="card" aria-labelledby="project-heading"><h2 id="project-heading">Project and credits</h2>' +
      "<p><strong>ConceptLens</strong> was built by <strong>Udipta Patgiri</strong>, a high school student from Kolkata, India, for the ConstructEd 2026 hackathon, track <em>Understand and Diagnose</em>. AI assistance was used for coding and content drafting, and is disclosed in <code>SUBMISSION.md</code>.</p>" +
      '<ul class="rules-list"><li>Run the Node tests: <code>node tests/node.test.js</code></li><li>Open the browser tests: <code>tests/tests.html</code> (serve the folder with a local web server)</li><li>Retrain the model: <code>.venv/bin/python tools/train_model.py</code></li></ul>' +
      "</section>";
  };

  /* ------------------------------------------------------------- summary */
  app.views.summary = function (rootEl) {
    rootEl.setAttribute("data-title", "Session summary");
    var sum = app.lastSummary;
    if (!sum) {
      rootEl.innerHTML = '<section class="card"><h1>No recent session</h1><p>Finish a diagnostic session to see your summary here.</p><a class="btn primary" href="#/">Pick a topic</a></section>';
      return;
    }
    var tp = topicById(sum.topicId);
    var mis = sum.misconceptions || [];
    var circum = 2 * Math.PI * 52;
    var dash = (sum.score / 100) * circum;
    var delta = sum.newMastery - sum.previousMastery;
    var deltaText = sum.previousMastery == null ? "First score: " + sum.newMastery + "%" : "Mastery " + sum.previousMastery + "% → " + sum.newMastery + "% (" + (delta >= 0 ? "+" : "") + delta + ")";
    var items = mis.map(function (m) {
      var d = misById(m.id) || { name: m.id, why: { en: "", hi: "" } };
      var conf = m.confidence == null ? "" : " · confidence " + Math.round(m.confidence * 100) + "%";
      var rc = m.recheck ? '<span class="pill status-mastered">Re-check: correct</span>' : m.recheckAttempted ? '<span class="pill status-weak">Re-check: try again</span>' : '<span class="pill status-new">Re-check: not tried</span>';
      return '<li class="mis-item"><div class="mis-item-head"><strong>' + esc(d.name) + '</strong>' + rc + '</div><p class="muted small-text">Diagnosed ' + m.count + ' time' + (m.count > 1 ? "s" : "") + conf + "</p></li>";
    }).join("");
    rootEl.innerHTML =
      '<section class="summary-hero card">' +
      '<p class="eyebrow">Session complete · ' + esc(tp ? tp.name : sum.topicId) + "</p>" +
      "<h1>" + scoreHeading(sum.score) + "</h1>" +
      '<div class="summary-top"><div class="ring" role="img" aria-label="Score ' + sum.score + ' percent"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-bg" cx="60" cy="60" r="52"/><circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="' + dash.toFixed(1) + " " + circum.toFixed(1) + '"/></svg><span class="ring-text">' + sum.score + "%</span></div>" +
      '<div class="summary-facts"><p class="big-fact">' + sum.correct + " of " + sum.total + ' correct</p><p class="muted">' + esc(deltaText) + "</p>" +
      '<div class="mastery-row"><div class="bar" role="img" aria-label="Mastery ' + sum.newMastery + '%"><span style="width:' + sum.newMastery + '%"></span></div><span class="mastery-num">' + sum.newMastery + "%</span></div>" +
      '<p class="muted small-text">Re-check questions: ' + (sum.recheck && sum.recheck.attempted ? sum.recheck.correct + " of " + sum.recheck.attempted + " correct" : "none attempted") + "</p></div></div>" +
      "</section>" +
      '<section class="card"><h2>What tripped you up</h2>' +
      (items ? '<ul class="mis-list">' + items + "</ul>" : '<p class="callout ok">No misconceptions found this time. Excellent reasoning!</p>') +
      '<div class="hero-cta"><a class="btn primary" href="#/quiz/' + esc(sum.topicId) + '">Practice ' + esc(tp ? tp.name : "again") + ' again</a><a class="btn secondary" href="#/dashboard">Student dashboard</a><a class="btn ghost" href="#/">All topics</a></div></section>';
  };

  function scoreHeading(score) {
    if (score >= 80) return "Strong session.";
    if (score >= 50) return "Good start, gaps found.";
    return "Now we know what to fix.";
  }

  /* --------------------------------------------------------------- boot */
  app.boot = function () {
    app.state = CL.store.load();
    applyTheme();
    applyLangButtons();

    var langWrap = document.querySelector(".lang-toggle");
    if (langWrap) {
      langWrap.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest("[data-lang]") : null;
        if (!b) return;
        var l = b.getAttribute("data-lang");
        if (l === app.state.lang) return;
        app.state.lang = l;
        saveState();
        applyLangButtons();
        renderRoute();
      });
    }
    var themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var order = ["auto", "light", "dark"];
        var cur = order.indexOf(app.state.theme || "auto");
        app.state.theme = order[(cur + 1) % order.length];
        saveState();
        applyTheme();
        toast("Theme: " + app.state.theme);
      });
    }
    document.addEventListener("click", function (ev) {
      var target = ev.target.closest ? ev.target.closest("[data-action]") : null;
      if (!target) return;
      var action = target.getAttribute("data-action");
      if (action === "reset-data") {
        if (root.confirm("Reset all ConceptLens progress on this device? This cannot be undone.")) {
          app.state = CL.store.reset();
          app.teacherFilter = "all";
          saveState();
          toast("Local data reset.");
          renderRoute();
        }
      } else if (action === "export-csv") {
        exportTeacherCsv();
      }
    });
    document.addEventListener("change", function (ev) {
      var target = ev.target;
      if (target && target.getAttribute && target.getAttribute("data-action") === "teacher-filter") {
        app.teacherFilter = target.value;
        renderRoute();
      }
    });
    root.addEventListener("hashchange", renderRoute);

    app.modelPromise = CL.inference
      .loadModel("js/model.json")
      .then(function (p) {
        app.predictor = p;
        updateModelBadge();
        return p;
      })
      .catch(function (err) {
        app.modelError = String((err && err.message) || err);
        if (root.console) console.warn("ConceptLens: model failed to load:", app.modelError);
        updateModelBadge();
        return null;
      });

    renderRoute();
    applyLangButtons();
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("sw.js").catch(function () {
        /* offline support is optional */
      });
    }
  };

  function csvCell(v) {
    return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  }
  function exportTeacherCsv() {
    var filter = app.teacherFilter || "all";
    var rows = CL.store.teacherRows(app.state).filter(function (r) {
      var m = misById(r.id);
      return filter === "all" || (m && m.topic === filter);
    });
    if (!rows.length) {
      toast("Nothing to export yet.");
      return;
    }
    var lines = ["rank,misconception_id,misconception,topic,times_diagnosed,sessions_affected,share_of_sessions,last_seen"];
    rows.forEach(function (r, i) {
      var m = misById(r.id) || {};
      var tp = topicById(m.topic) || {};
      lines.push([i + 1, csvCell(r.id), csvCell(m.name || r.id), csvCell(tp.name || ""), r.hits, r.sessions, Math.round(r.share * 100) + "%", csvCell(r.lastSeen || "")].join(","));
    });
    try {
      var blob = new Blob([lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "conceptlens-teacher-export.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast("Exported " + rows.length + " rows as CSV.");
    } catch (e) {
      toast("Export is not available in this browser.");
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
