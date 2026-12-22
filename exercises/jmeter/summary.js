// Default JMeter CSV JTL, English headers, timestamps in epoch milliseconds.
const fs = require('node:fs')
function parse(text) {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i=0; i<text.length; i++) {
    const ch = text[i]
    if (ch === '"') {
      if (quoted && text[i+1] === '"') { field += '"'; i++ }
      else quoted = !quoted
    } else if (!quoted && (ch === ',' || ch === '\n')) {
      row.push(field)
      field = ''
      if (ch === '\n') { rows.push(row); row = [] }
    } else if (ch !== '\r') field += ch
  }
  if (quoted) throw Error('Incomplete CSV')
  if (field || row.length) rows.push([...row,field])
  const header = rows.shift() || []
  const idx = ['timeStamp','elapsed','label','responseCode','success'].map(k=>header.indexOf(k))
  if (idx.includes(-1) || !rows.length) throw Error('Expected JMeter CSV with header and samples')
  return rows.map(row=>{
    const [start,ms,label,code,success] = idx.map(i=>row[i])
    if (!start || !ms || !Number.isFinite(+start) || !Number.isFinite(+ms) || !['true','false'].includes(success))
      throw Error('Invalid sample')
    return {start:+start,ms:+ms,label,code,ok:success==='true'}
  })
}
function summarize(file, from=0, to=Infinity) {
  const all = parse(fs.readFileSync(file,'utf8'))
  const zero = all.reduce((v,r)=>Math.min(v,r.start), Infinity)
  const end = all.reduce((v,r)=>Math.max(v,r.start+r.ms),0)
  const span = Math.min(to,(end-zero)/1000)-from
  const rows = all.filter(r=> r.start>=zero+from*1000 && r.start<zero+to*1000)
  if (!(span>0) || !rows.length || from<0) throw Error('Empty or invalid window')
  if (Number.isFinite(to) && to > (end-zero)/1000) console.warn('Window truncated at last response')
  console.log('Window (s)',from,'to',from+span)
  for (const label of new Set(rows.map(r=>r.label))) {
    const samples = rows.filter(r=>r.label===label)
    const ok = samples.filter(r=>r.ok).map(r=>r.ms).sort((a,b)=>a-b)
    const codes = {}
    for (const r of samples) codes[r.code]=(codes[r.code]||0)+1
    console.log(label, {n:samples.length,codes,errors:samples.length-ok.length,
      errorPct: +((1-ok.length/samples.length)*100).toFixed(3),
      okPerSec: +(ok.length/span).toFixed(2),
      p95SuccessMs: ok[Math.ceil(0.95*ok.length)-1] ?? 'N/A'})
  }
  return rows
}
module.exports = { summarize }
if (require.main === module) summarize(process.argv[2],Number(process.argv[3]??0),Number(process.argv[4]??Infinity))
