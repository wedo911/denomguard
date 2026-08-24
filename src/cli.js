#!/usr/bin/env node
import {readFile,writeFile} from "node:fs/promises";import {pathToFileURL} from "node:url";import {auditCoverage} from "./audit.js";import {formatGithub,formatText} from "./format.js";
const HELP=`DenomGuard - audit evaluation result coverage

Usage: denomguard EXPECTED.jsonl RESULTS.jsonl [options]

Options:
  --id-field NAME       Case identifier field (default: id)
  --score-field NAME    Numeric score field (default: score)
  --status-field NAME   Status field (default: status)
  --min NUMBER          Minimum valid score (default: 0)
  --max NUMBER          Maximum valid score (default: 1)
  --format FORMAT       text, json, or github
  --output FILE         Write without overwriting
  --no-fail             Exit 0 for incomplete coverage
`;
export function parseArgs(argv){const args=[...argv];if(!args.length||args[0]==="--help"||args[0]==="-h")return {help:true};const expected=args.shift(),results=args.shift();if(!results||results.startsWith("--"))throw new Error("Expected and results JSONL files are required.");const out={expected,results,format:"text",noFail:false};const take=f=>{const v=args.shift();if(!v||v.startsWith("--"))throw new Error(`${f} needs a value.`);return v;};while(args.length){const a=args.shift();if(a==="--no-fail")out.noFail=true;else if(a==="--id-field")out.idField=take(a);else if(a==="--score-field")out.scoreField=take(a);else if(a==="--status-field")out.statusField=take(a);else if(a==="--min")out.min=take(a);else if(a==="--max")out.max=take(a);else if(a==="--format")out.format=take(a);else if(a==="--output")out.output=take(a);else throw new Error(`Unknown option: ${a}`);}if(!new Set(["text","json","github"]).has(out.format))throw new Error("Format must be text, json, or github.");return out;}
export async function run(argv,streams={stdout:process.stdout}){const o=parseArgs(argv);if(o.help){streams.stdout.write(HELP);return 0;}const [expectedInput,resultsInput]=await Promise.all([readFile(o.expected,"utf8"),readFile(o.results,"utf8")]);const report=await auditCoverage(expectedInput,resultsInput,o);const rendered=o.format==="json"?`${JSON.stringify(report,null,2)}\n`:o.format==="github"?formatGithub(report,{expected:o.expected,results:o.results}):formatText(report);if(o.output)await writeFile(o.output,rendered,{encoding:"utf8",flag:"wx"});else streams.stdout.write(rendered);return report.status==="incomplete"&&!o.noFail?1:0;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run(process.argv.slice(2)).then(code=>{process.exitCode=code;}).catch(error=>{process.stderr.write(`DenomGuard error: ${error.message}\n`);process.exitCode=2;});
