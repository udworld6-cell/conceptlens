#!/usr/bin/env node
/* ConceptLens - Node test runner.
 * Loads the browser modules in a VM sandbox, runs tests/test-suite.js and
 * exits with code 1 if any assertion fails.
 *
 * Run from the project root:  node tests/node.test.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");

const MODULES = [
  "js/content-maths-a.js",
  "js/content-maths-b.js",
  "js/content-science-a.js",
  "js/content-science-b.js",
  "js/topics-maths.js",
  "js/topics-science.js",
  "js/strings.js",
  "js/conceptmap.js",
  "js/diagnose.js",
  "js/store.js",
  "js/inference.js",
  "tests/test-suite.js",
];

function main() {
  const sandbox = {
    console,
    Map,
    Set,
    Promise,
    Math,
    JSON,
    Date,
    RegExp,
    Error,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Symbol,
    isFinite,
    isNaN,
    parseFloat,
    parseInt,
    encodeURIComponent,
    decodeURIComponent,
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  for (const rel of MODULES) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInContext(code, sandbox, { filename: rel });
  }
  const fixtureCode = fs.readFileSync(path.join(ROOT, "tests/parity_fixtures.js"), "utf8");
  vm.runInContext(fixtureCode, sandbox, { filename: "tests/parity_fixtures.js" });

  const model = JSON.parse(fs.readFileSync(path.join(ROOT, "js/model.json"), "utf8"));
  const CL = sandbox.CL;
  const fixtures = sandbox.PARITY_FIXTURES;
  if (!CL || !CL.tests) {
    console.error("FATAL: test suite did not load");
    process.exit(1);
  }

  const started = Date.now();
  const out = CL.tests.run({ CL, model, fixtures });
  const elapsed = Date.now() - started;

  for (const r of out.results) {
    if (r.passed) {
      console.log("  PASS  " + r.name);
    } else {
      console.log("  FAIL  " + r.name);
      console.log("        " + r.message);
    }
  }
  console.log("");
  console.log(`Model: ${model.meta.n_total} examples, ${model.meta.n_train} train / ${model.meta.n_test} test, test accuracy ${(model.meta.test_accuracy * 100).toFixed(2)}%, macro F1 ${model.meta.test_macro_f1.toFixed(4)}`);
  console.log(`Node test suite: ${out.passed}/${out.total} passed, ${out.failed} failed (${elapsed} ms)`);
  process.exit(out.failed === 0 ? 0 : 1);
}

main();
