/* ConceptLens - SVG prerequisite concept map with the weak link highlighted.
 * Pure string builder (no DOM needed), so it can be tested in Node.
 */
(function (root) {
  "use strict";
  var CL = (root.CL = root.CL || {});

  var NODE_W = 124;
  var NODE_H = 58;
  var VIEW_W = 620;
  var VIEW_H = 320;
  // Node 0 > 1 > 2 > 3 along the top, with node 4 branching down from node 2.
  var POSITIONS = [
    [14, 82],
    [170, 82],
    [326, 82],
    [482, 82],
    [326, 228],
  ];
  var EDGES = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function wrapLabel(text, maxChars, maxLines) {
    maxChars = maxChars || 17;
    maxLines = maxLines || 3;
    var words = String(text || "").split(/\s+/).filter(Boolean);
    var lines = [];
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.length > maxChars) {
        // hard-split a very long word
        if (cur) { lines.push(cur); cur = ""; }
        for (var k = 0; k < w.length; k += maxChars) lines.push(w.slice(k, k + maxChars));
        continue;
      }
      var next = cur ? cur + " " + w : w;
      if (next.length <= maxChars) {
        cur = next;
      } else {
        if (cur) lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      var head = lines.slice(0, maxLines - 1);
      head.push(lines.slice(maxLines - 1).join(" "));
      lines = head;
    }
    return lines;
  }

  function sameEdge(a, b) {
    return a && b && a[0] === b[0] && a[1] === b[1];
  }

  function edgeGeometry(fromIdx, toIdx) {
    var a = POSITIONS[fromIdx];
    var b = POSITIONS[toIdx];
    if (fromIdx === 2 && toIdx === 4) {
      return {
        x1: a[0] + NODE_W / 2,
        y1: a[1] + NODE_H,
        x2: b[0] + NODE_W / 2,
        y2: b[1] - 2,
      };
    }
    return {
      x1: a[0] + NODE_W,
      y1: a[1] + NODE_H / 2,
      x2: b[0] - 2,
      y2: b[1] + NODE_H / 2,
    };
  }

  /**
   * Render the concept map.
   * opts = { labels: [5 strings], weakNode: 0..4, weakEdge: [from, to], idPrefix, title }
   */
  function renderMap(opts) {
    opts = opts || {};
    var labels = opts.labels || [];
    var weakNode = typeof opts.weakNode === "number" ? opts.weakNode : -1;
    var weakEdge = opts.weakEdge || null;
    var idp = opts.idPrefix || "cmap";
    var titleId = idp + "-title";
    var descId = idp + "-desc";

    var weakLabel = weakNode >= 0 && labels[weakNode] ? labels[weakNode] : "";
    var descParts = ["Prerequisite concept map for " + (opts.title || "this topic") + "."];
    if (weakEdge) {
      var wf = labels[weakEdge[0]] || "";
      var wt = labels[weakEdge[1]] || "";
      descParts.push("Weak link: " + wf + " to " + wt + ".");
    }
    if (weakLabel) descParts.push("Weak concept: " + weakLabel + ".");
    var desc = descParts.join(" ");

    var out = [];
    out.push('<svg class="cmap" viewBox="0 0 ' + VIEW_W + " " + VIEW_H + '" role="img" aria-labelledby="' + titleId + " " + descId + '" xmlns="http://www.w3.org/2000/svg">');
    out.push("<title id=\"" + titleId + "\">" + esc(opts.title || "Prerequisite concept map") + "</title>");
    out.push("<desc id=\"" + descId + "\">" + esc(desc) + "</desc>");
    out.push("<defs>");
    out.push('<marker id="' + idp + '-arrow" class="cmap-marker" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z"/></marker>');
    out.push('<marker id="' + idp + '-arrow-weak" class="cmap-marker cmap-marker-weak" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z"/></marker>');
    out.push("</defs>");

    // edges
    for (var e = 0; e < EDGES.length; e++) {
      var from = EDGES[e][0];
      var to = EDGES[e][1];
      var g = edgeGeometry(from, to);
      var isWeak = sameEdge(weakEdge, EDGES[e]);
      out.push(
        '<line class="cmap-edge' + (isWeak ? " is-weak" : "") + '" x1="' + g.x1 + '" y1="' + g.y1 + '" x2="' + g.x2 + '" y2="' + g.y2 + '" marker-end="url(#' + idp + (isWeak ? "-arrow-weak" : "-arrow") + ')"/>'
      );
    }

    // nodes
    for (var i = 0; i < POSITIONS.length; i++) {
      var x = POSITIONS[i][0];
      var y = POSITIONS[i][1];
      var weak = i === weakNode;
      var lines = wrapLabel(labels[i] || "", 17, 3);
      var lh = 13;
      var startY = y + NODE_H / 2 - ((lines.length - 1) * lh) / 2 + 3.8;
      out.push('<g class="cmap-node' + (weak ? " is-weak" : "") + '">');
      out.push('<rect class="cmap-box" x="' + x + '" y="' + y + '" width="' + NODE_W + '" height="' + NODE_H + '" rx="12"/>');
      out.push('<text class="cmap-text" text-anchor="middle">');
      for (var li = 0; li < lines.length; li++) {
        out.push('<tspan x="' + (x + NODE_W / 2) + '" y="' + (startY + li * lh).toFixed(1) + '">' + esc(lines[li]) + "</tspan>");
      }
      out.push("</text>");
      if (weak) {
        out.push('<circle class="cmap-badge" cx="' + (x + NODE_W - 4) + '" cy="' + (y + 4) + '" r="9"/>');
        out.push('<text class="cmap-badge-text" x="' + (x + NODE_W - 4) + '" y="' + (y + 7.8) + '" text-anchor="middle">!</text>');
      }
      out.push("</g>");
    }
    out.push("</svg>");
    return out.join("");
  }

  CL.conceptmap = {
    NODE_W: NODE_W,
    NODE_H: NODE_H,
    POSITIONS: POSITIONS,
    EDGES: EDGES,
    wrapLabel: wrapLabel,
    renderMap: renderMap,
  };
})(typeof window !== "undefined" ? window : globalThis);
