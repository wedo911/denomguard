import test from "node:test";import assert from "node:assert/strict";import {auditCoverage} from "../src/audit.js";import {formatGithub,formatText} from "../src/format.js";
const report=await auditCoverage('{"id":"a"}\n{"id":"b"}','{"id":"a","score":1}');
test("text report places coverage beside the mean",()=>{const out=formatText(report);assert.match(out,/Coverage: 1\/2 \(50%\)/u);assert.match(out,/Scored mean: 1 \(n=1/u);});
test("text report includes both fingerprints",()=>assert.equal((formatText(report).match(/SHA-256:/gu)||[]).length,2));
test("GitHub output points to the correct input file",()=>assert.match(formatGithub(report,{expected:"cases.jsonl",results:"scores.jsonl"}),/file=cases.jsonl,line=2/u));
test("GitHub output escapes workflow command text",()=>{const changed={...report,issues:[{...report.issues[0],message:"missing: 5%, now"}]};assert.match(formatGithub(changed),/missing%3A 5%25%2C now/u);});
