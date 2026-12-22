// Run from exercises/jmeter with JMeter's bin directory on PATH.
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const { summarize } = require('./summary')
const profiles = {
  smoke:  [1, 1, 30, 10, 1],
  baseline: [1, 1, 60],
  load: [6, 10, 90],
  stress12: [12, 10, 90],
  stress20: [20, 10, 90],
  soak: [4, 10, 600],
  small: [4, 5, 60, 10],
  large: [4, 5, 60, 1000],
  spike: 'spike',
  claim: 'claim'
}
async function run(name) {
  if (!Object.hasOwn(profiles, name)) throw Error('node run.js ' + Object.keys(profiles).join(' | '))
  const host = process.argv[3] || '127.0.0.1'
  if (!require('./network').allowed(host)) throw Error('Expected a private lab IPv4 address')
  const url = 'http://' + host + ':18080'
  const options = () => ({signal: AbortSignal.timeout(3000), redirect: 'error'})
  const health = await fetch(url + '/health', options())
  const info = await health.json()
  if (info.status !== 'UP' || !['normal','slow','drift'].includes(info.mode)) throw Error('Check bank.js')
  const config = profiles[name]
  const dir = 'results/' + name + '-' + Date.now()
  const plan = Array.isArray(config) ? 'history' : config
  const args = ['-n','-t','solutions/'+plan+'.jmx','-l',dir+'/samples.jtl','-j',dir+'/jmeter.log',
    '-Jhost='+host,'-e','-o',dir+'/html','-Jjmeter.reportgenerator.overall_granularity=5000']
  if (Array.isArray(config)) {
    const [users,ramp,seconds,size=10,loops=-1] = config
    args.push('-Jusers='+users,'-Jramp='+ramp,'-Jseconds='+seconds,'-Jsize='+size,'-Jloops='+loops,'-Jthink=300')
  }
  fs.mkdirSync('results', {recursive:true})
  fs.mkdirSync(dir)
  const command = 'jmeter '+args.join(' ')
  console.log(info, command)
  fs.writeFileSync(dir+'/run.txt', JSON.stringify(info)+'\n'+command+'\n')
  // Arguments are fixed above. No raw input is forwarded to cmd.exe.
  const win = process.platform === 'win32'
  const result = win ? spawnSync('cmd.exe',['/d','/c',command],{stdio:'inherit'})
    : spawnSync('jmeter', args, {stdio:'inherit'})
  if (result.error) throw result.error
  if (result.status !== 0 || !fs.existsSync(dir+'/html/index.html')) throw Error('Check PATH and '+dir+'/jmeter.log')
  console.log(dir+'/html/index.html')
  const rows = summarize(dir+'/samples.jtl')
  if (name === 'smoke' && (rows.length !== 2 || rows.some(r=>!r.ok) ||
      rows.map(r=>r.label).join('/') !== '01 Session/02 History')) throw Error('Smoke FAIL')
  if (name === 'claim') {
    const stats = await (await fetch(url + '/stats', options())).json()
    if (rows.some(r=>!r.ok) || rows.map(r=>r.code).sort().join() !== '201,409,409,409,409' || stats.claims !== 1)
      throw Error('Claim FAIL. Restart bank.js before each trial.')
    console.log('Claim PASS')
  }
}
run(process.argv[2]).catch(err => { console.error(err); process.exitCode=1 })
