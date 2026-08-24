export const REPORT_SCHEMA="denomguard.report.v1";
export const MAX_INPUT_LENGTH=10_000_000;
export const MAX_ROWS=100_000;
const encoder=new TextEncoder();

function cryptoApi(){if(!globalThis.crypto?.subtle)throw new Error("Web Crypto is not available.");return globalThis.crypto;}
async function digest(text){const bytes=new Uint8Array(await cryptoApi().subtle.digest("SHA-256",encoder.encode(text)));return [...bytes].map(value=>value.toString(16).padStart(2,"0")).join("");}

export function parseJsonl(input,label="JSONL"){
  if(typeof input!=="string")throw new TypeError(`${label} must be text.`);
  if(input.length>MAX_INPUT_LENGTH)throw new RangeError(`${label} exceeds ${MAX_INPUT_LENGTH} characters.`);
  const rows=[];
  for(const [offset,line] of input.split(/\r?\n/u).entries()){if(!line.trim())continue;let value;try{value=JSON.parse(line);}catch(error){throw new SyntaxError(`${label} line ${offset+1} is invalid JSON: ${error.message}`);}if(!value||Array.isArray(value)||typeof value!=="object")throw new TypeError(`${label} line ${offset+1} must be a JSON object.`);rows.push({value,line:offset+1});}
  if(!rows.length)throw new Error(`${label} needs at least one record.`);if(rows.length>MAX_ROWS)throw new RangeError(`${label} is limited to ${MAX_ROWS} records.`);return rows;
}
function identity(value){if(typeof value!=="string"&&typeof value!=="number")return null;return `${typeof value}:${JSON.stringify(value)}`;}
function round(value){return Number(value.toFixed(6));}

export async function auditCoverage(expectedInput,resultsInput,options={}){
  const idField=options.idField||"id",scoreField=options.scoreField||"score",statusField=options.statusField||"status";
  const min=Number(options.min??0),max=Number(options.max??1);if(!Number.isFinite(min)||!Number.isFinite(max)||min>=max)throw new RangeError("Score range needs finite min and max values with min below max.");
  const expectedRows=parseJsonl(expectedInput,"Expected cases"),resultRows=parseJsonl(resultsInput,"Results");
  const issues=[],expected=new Map(),results=new Map();
  const add=(code,severity,message,details={})=>issues.push({code,severity,message,...details});
  for(const row of expectedRows){const raw=row.value[idField],key=identity(raw);if(key===null){add("DG001","error",`Expected case is missing a string or number ${JSON.stringify(idField)}.`,{file:"expected",line:row.line});continue;}if(expected.has(key)){add("DG002","error",`Duplicate expected case ID ${JSON.stringify(raw)}.`,{file:"expected",line:row.line,id:raw});continue;}expected.set(key,{id:raw,line:row.line});}
  for(const row of resultRows){const raw=row.value[idField],key=identity(raw);if(key===null){add("DG003","error",`Result is missing a string or number ${JSON.stringify(idField)}.`,{file:"results",line:row.line});continue;}if(results.has(key)){add("DG004","error",`Duplicate result ID ${JSON.stringify(raw)}.`,{file:"results",line:row.line,id:raw});continue;}results.set(key,{...row,id:raw});}
  const scored=[],missing=[],errored=[],excluded=[],unscored=[],extras=[];
  for(const [key,item] of expected){const row=results.get(key);if(!row){missing.push(item);add("DG005","error",`Expected case ${JSON.stringify(item.id)} has no result row.`,{file:"expected",line:item.line,id:item.id});continue;}const status=String(row.value[statusField]??(typeof row.value[scoreField]==="number"?"scored":"unscored")).trim().toLowerCase();const score=row.value[scoreField];
    if(status==="error"||status==="errored"){errored.push({id:item.id,line:row.line,message:String(row.value.error||row.value.reason||"")});add("DG006","error",`Case ${JSON.stringify(item.id)} ended in an evaluation error.`,{file:"results",line:row.line,id:item.id});continue;}
    if(status==="excluded"){const reason=typeof row.value.reason==="string"?row.value.reason.trim():"";excluded.push({id:item.id,line:row.line,reason});if(!reason)add("DG007","error",`Excluded case ${JSON.stringify(item.id)} has no reason.`,{file:"results",line:row.line,id:item.id});else add("DG008","warning",`Case ${JSON.stringify(item.id)} was excluded: ${reason}`,{file:"results",line:row.line,id:item.id});continue;}
    if(!new Set(["scored","complete","completed","pass","passed","fail","failed","unscored"]).has(status)){unscored.push({id:item.id,line:row.line,status});add("DG009","error",`Case ${JSON.stringify(item.id)} has unknown status ${JSON.stringify(status)}.`,{file:"results",line:row.line,id:item.id});continue;}
    if(status==="unscored"||typeof score!=="number"||!Number.isFinite(score)){unscored.push({id:item.id,line:row.line,status});add("DG010","error",`Case ${JSON.stringify(item.id)} has no finite numeric ${JSON.stringify(scoreField)}.`,{file:"results",line:row.line,id:item.id});continue;}
    if(score<min||score>max){unscored.push({id:item.id,line:row.line,status,score});add("DG011","error",`Case ${JSON.stringify(item.id)} score ${score} is outside [${min}, ${max}].`,{file:"results",line:row.line,id:item.id});continue;}
    scored.push({id:item.id,line:row.line,score});
  }
  for(const [key,row] of results)if(!expected.has(key)){extras.push({id:row.id,line:row.line});add("DG012","warning",`Result ID ${JSON.stringify(row.id)} is not in the expected set.`,{file:"results",line:row.line,id:row.id});}
  const expectedCount=expectedRows.length,scoreSum=scored.reduce((sum,item)=>sum+item.score,0),coverage=expectedCount?scored.length/expectedCount:0;
  const summary={expected:expectedCount,validUniqueExpectedIds:expected.size,resultRows:resultRows.length,scored:scored.length,missing:missing.length,errored:errored.length,excluded:excluded.length,unscored:unscored.length,extras:extras.length,coverage:round(coverage),coveragePercent:round(coverage*100),scoredMean:scored.length?round(scoreSum/scored.length):null,scoredMeanDenominator:scored.length};
  const complete=issues.length===0&&scored.length===expectedCount;
  return {schema:REPORT_SCHEMA,generatedAt:options.generatedAt||new Date().toISOString(),status:complete?"complete":"incomplete",fields:{id:idField,score:scoreField,status:statusField},range:{min,max},fingerprints:{expectedSha256:await digest(expectedInput),resultsSha256:await digest(resultsInput)},summary,scored,missing,errored,excluded,unscored,extras,issues,advisories:["The scored mean uses only valid scored cases; always publish its denominator and full-set coverage beside it.","DenomGuard checks result accounting, not whether scores, graders, cases, or evaluation methods are correct."]};
}
