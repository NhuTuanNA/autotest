const { isIPv4 } = require('node:net')
const { networkInterfaces } = require('node:os')
// RFC1918, shared address space used by some VPNs, and IPv4 loopback.
function allowed(ip) {
  return isIPv4(ip) && /^(127\.0\.0\.1$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip)
}
function addresses() {
  return Object.entries(networkInterfaces()).flatMap(([name,entries]) =>
    entries.filter(x=>!x.internal && allowed(x.address)).map(x=>({name,ip:x.address})))
}
module.exports = { allowed, addresses }
if (require.main === module) {
  const list = addresses()
  if (!process.argv[2]) console.table(list)
  else if (!list.some(x=>x.ip===process.argv[2])) {
    console.error('Select your LAN/VPN IPv4 from this list:')
    console.table(list)
    process.exitCode = 1
  }
}
