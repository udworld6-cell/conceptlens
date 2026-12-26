/* ConceptLens - local progress store (localStorage). Pure logic, testable in Node. */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});

  var KEY = "conceptlens.v1";
  var MAX_SESSIONS = 200;

  function defaultState() {
    return {
      version: 1,
      lang: "en",
      theme: "auto",
      streak: { current: 0, best: 0, lastActiveDate: null },
      topics: {},
      sessions: [],
      misconceptionHits: {},
    };
  }

  function defaultStorage() {
    try {
      return root.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function isObject(x) {
    return !!x && typeof x === "object" && !Array.isArray(x);
  }

  function normalize(raw) {
    var s = defaultState();
    if (!isObject(raw)) return s;
    if (raw.lang === "hi" || raw.lang === "en") s.lang = raw.lang;
    if (raw.theme === "light" || raw.theme === "dark" || raw.theme === "auto") s.theme = raw.theme;
    if (isObject(raw.streak)) {
      s.streak.current = Math.max(0, Number(raw.streak.current) || 0);
      s.streak.best = Math.max(s.streak.current, Number(raw.streak.best) || 0);
      s.streak.lastActiveDate = typeof raw.streak.lastActiveDate === "string" ? raw.streak.lastActiveDate : null;
    }
    if (isObject(raw.topics)) {
      Object.keys(raw.topics).forEach(function (id) {
        var t = raw.topics[id];
        if (!isObject(t)) return;
        s.topics[id] = {
          attempts: Math.max(0, Number(t.attempts) || 0),
          correct: Math.max(0, Number(t.correct) || 0),
          sessions: Math.max(0, Number(t.sessions) || 0),
          lastScore: t.lastScore == null ? null : Number(t.lastScore) || 0,
          lastPlayed: typeof t.lastPlayed === "string" ? t.lastPlayed : null,
        };
      });
    }
    if (Array.isArray(raw.sessions)) {
      s.sessions = raw.sessions.filter(isObject).slice(-MAX_SESSIONS);
    }
    if (isObject(raw.misconceptionHits)) {
      Object.keys(raw.misconceptionHits).forEach(function (id) {
        var h = raw.misconceptionHits[id];
        if (!isObject(h)) return;
        s.misconceptionHits[id] = {
          count: Math.max(0, Number(h.count) || 0),
          sessions: Math.max(0, Number(h.sessions) || 0),
          lastSeen: typeof h.lastSeen === "string" ? h.lastSeen : null,
        };
      });
    }
    return s;
  }

  function load(storage) {
    var st = storage || defaultStorage();
    if (!st) return defaultState();
    try {
      var raw = st.getItem(KEY);
      if (!raw) return defaultState();
      return normalize(JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function save(state, storage) {
    var st = storage || defaultStorage();
    if (!st) return false;
    try {
      st.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function reset(storage) {
    var st = storage || defaultStorage();
    var fresh = defaultState();
    if (st) {
      try {
        st.removeItem(KEY);
      } catch (e) {
        /* ignore */
      }
    }
    return fresh;
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /** Local calendar date key, YYYY-MM-DD. */
  function dateKey(date) {
    var d = date || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function keyToUtcMs(key) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ""));
    if (!m) return null;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  /** Whole days between two date keys (b - a). */
  function daysBetween(aKey, bKey) {
    var a = keyToUtcMs(aKey);
    var b = keyToUtcMs(bKey);
    if (a === null || b === null) return null;
    return Math.round((b - a) / 86400000);
  }

  function touchStreak(state, now) {
    var today = dateKey(now);
    var last = state.streak.lastActiveDate;
    if (last === today) return;
    var gap = last ? daysBetween(last, today) : null;
    if (gap === 1) {
      state.streak.current = (state.streak.current || 0) + 1;
    } else {
      state.streak.current = 1;
    }
    state.streak.lastActiveDate = today;
    if (state.streak.current > (state.streak.best || 0)) state.streak.best = state.streak.current;
  }

  /**
   * Record one finished diagnostic session and update mastery, streak and
   * misconception counters. Mutates and returns the state.
   * session = { topic, total, correct, misconceptions: [{id, count, confidence, recheck}],
   *             recheck: {attempted, correct} }
   */
  function recordSession(state, session, now) {
    now = now || new Date();
    var topics = state.topics || (state.topics = {});
    var hits = state.misconceptionHits || (state.misconceptionHits = {});
    var sessions = state.sessions || (state.sessions = []);
    if (!state.streak) state.streak = { current: 0, best: 0, lastActiveDate: null };

    var total = Math.max(0, Number(session.total) || 0);
    var correct = Math.max(0, Math.min(total, Number(session.correct) || 0));
    var iso = now.toISOString();
    var misList = [];
    var seen = {};
    (session.misconceptions || []).forEach(function (m) {
      if (!m || !m.id || seen[m.id]) return;
      seen[m.id] = true;
      misList.push({
        id: m.id,
        count: Math.max(1, Number(m.count) || 1),
        confidence: m.confidence == null ? null : Math.max(0, Math.min(100, Math.round(Number(m.confidence) * 100))),
        recheck: !!m.recheck,
      });
    });
    var rec = {
      id: session.id || "s" + now.getTime().toString(36) + Math.random().toString(36).slice(2, 7),
      topic: session.topic,
      finishedAt: iso,
      date: dateKey(now),
      total: total,
      correct: correct,
      score: total ? Math.round((100 * correct) / total) : 0,
      misconceptions: misList,
      recheck: {
        attempted: Math.max(0, Number(session.recheck && session.recheck.attempted) || 0),
        correct: Math.max(0, Number(session.recheck && session.recheck.correct) || 0),
      },
    };
    sessions.push(rec);
    if (sessions.length > MAX_SESSIONS) sessions.splice(0, sessions.length - MAX_SESSIONS);

    var t = topics[session.topic] || (topics[session.topic] = { attempts: 0, correct: 0, sessions: 0, lastScore: null, lastPlayed: null });
    t.attempts += total;
    t.correct += correct;
    t.sessions += 1;
    t.lastScore = rec.score;
    t.lastPlayed = iso;

    misList.forEach(function (m) {
      var h = hits[m.id] || (hits[m.id] = { count: 0, sessions: 0, lastSeen: null });
      h.count += m.count;
      h.sessions += 1;
      h.lastSeen = iso;
    });

    touchStreak(state, now);
    return state;
  }

  function topicStats(state, topicId) {
    return (state.topics && state.topics[topicId]) || { attempts: 0, correct: 0, sessions: 0, lastScore: null, lastPlayed: null };
  }

  /** Mastery 0..100 = percentage of diagnostic questions answered correctly so far. */
  function mastery(state, topicId) {
    var t = topicStats(state, topicId);
    if (!t.attempts) return 0;
    return Math.round((100 * t.correct) / t.attempts);
  }

  /** "new" | "weak" | "developing" | "mastered" */
  function topicStatus(state, topicId) {
    var t = topicStats(state, topicId);
    if (!t.attempts) return "new";
    var m = mastery(state, topicId);
    if (m >= 80 && t.attempts >= 4) return "mastered";
    if (m < 60) return "weak";
    return "developing";
  }

  function totals(state) {
    var attempts = 0;
    var correct = 0;
    Object.keys(state.topics || {}).forEach(function (id) {
      attempts += state.topics[id].attempts || 0;
      correct += state.topics[id].correct || 0;
    });
    return {
      attempts: attempts,
      correct: correct,
      accuracy: attempts ? Math.round((100 * correct) / attempts) : null,
      sessions: (state.sessions || []).length,
    };
  }

  /** Misconception frequencies across all stored sessions, hottest first. */
  function teacherRows(state) {
    var totalSessions = (state.sessions || []).length;
    var rows = [];
    Object.keys(state.misconceptionHits || {}).forEach(function (id) {
      var h = state.misconceptionHits[id];
      if (!h || !h.count) return;
      rows.push({
        id: id,
        hits: h.count,
        sessions: h.sessions,
        share: totalSessions ? h.sessions / totalSessions : 0,
        lastSeen: h.lastSeen,
      });
    });
    rows.sort(function (a, b) {
      if (b.hits !== a.hits) return b.hits - a.hits;
      if (b.sessions !== a.sessions) return b.sessions - a.sessions;
      return a.id < b.id ? -1 : 1;
    });
    return rows;
  }

  function teacherSummary(state) {
    var sessions = state.sessions || [];
    var totalQuestions = 0;
    var totalCorrect = 0;
    sessions.forEach(function (s) {
      totalQuestions += s.total || 0;
      totalCorrect += s.correct || 0;
    });
    var rows = teacherRows(state);
    return {
      totalSessions: sessions.length,
      totalQuestions: totalQuestions,
      totalCorrect: totalCorrect,
      averageScore: totalQuestions ? Math.round((100 * totalCorrect) / totalQuestions) : null,
      distinctMisconceptions: rows.length,
      rows: rows,
    };
  }

  CL.store = {
    KEY: KEY,
    MAX_SESSIONS: MAX_SESSIONS,
    defaultState: defaultState,
    normalize: normalize,
    load: load,
    save: save,
    reset: reset,
    dateKey: dateKey,
    daysBetween: daysBetween,
    recordSession: recordSession,
    topicStats: topicStats,
    mastery: mastery,
    topicStatus: topicStatus,
    totals: totals,
    teacherRows: teacherRows,
    teacherSummary: teacherSummary,
  };
})(typeof window !== "undefined" ? window : globalThis);
