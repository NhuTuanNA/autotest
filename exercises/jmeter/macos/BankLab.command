#!/bin/zsh
# Run as the current macOS user. No sudo, no global packages.
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
label=local.autotest.banklab
domain="gui/$(id -u)"
target="$domain/$label"
base="$HOME/Library/Application Support/$label"
plist="$HOME/Library/LaunchAgents/$label.plist"
case "${1:-start}" in
  stop)
    if launchctl print "$target" >/dev/null 2>&1; then launchctl bootout "$target"; fi
    rm -f "$plist"
    echo 'Stopped. Automatic startup removed.'
    exit 0 ;;
  status)
    launchctl print "$target" | grep -E 'state =|pid =|last exit code' || true
    curl -fsS --max-time 2 http://127.0.0.1:18080/stats
    echo
    exit 0 ;;
  start|normal|slow|drift) ;;
  *) echo 'Usage: BankLab.command [normal|slow|drift|status|stop]'; exit 2 ;;
esac
ip="${2:-127.0.0.1}"
mode="${1:-normal}"
[[ "$mode" != start ]] || mode=normal
nodebin="$(command -v node)" || { echo 'Install Node.js LTS first'; exit 1; }
"$nodebin" --check ../bank.js
if [[ "$ip" != 127.0.0.1 ]]; then "$nodebin" ../network.js "$ip"; fi
if launchctl print "$target" >/dev/null 2>&1; then
  launchctl bootout "$target"
  sleep 1
fi
if /usr/sbin/lsof -nP -iTCP:18080 -sTCP:LISTEN >/dev/null 2>&1; then
  echo 'Port 18080 in use. Stop the other process first.'
  exit 1
fi
umask 077
mkdir -p "$base" "$HOME/Library/LaunchAgents"
cp ../bank.js ../network.js "$base/"
tmp="$(mktemp "$base/plist.XXXXXX")"
trap 'rm -f "$tmp"' EXIT
/usr/bin/plutil -create xml1 "$tmp"
/usr/bin/plutil -insert Label -string "$label" "$tmp"
/usr/bin/plutil -insert ProgramArguments -array "$tmp"
/usr/bin/plutil -insert ProgramArguments.0 -string "$nodebin" "$tmp"
/usr/bin/plutil -insert ProgramArguments.1 -string "$base/bank.js" "$tmp"
/usr/bin/plutil -insert ProgramArguments.2 -string "$mode" "$tmp"
/usr/bin/plutil -insert ProgramArguments.3 -string "$ip" "$tmp"
/usr/bin/plutil -insert RunAtLoad -bool YES "$tmp"
/usr/bin/plutil -insert KeepAlive -bool YES "$tmp"
/usr/bin/plutil -insert ThrottleInterval -integer 15 "$tmp"
/usr/bin/plutil -insert StandardErrorPath -string "$base/error.log" "$tmp"
/usr/bin/plutil -lint "$tmp"
cp "$tmp" "$plist"
launchctl bootstrap "$domain" "$plist"
for attempt in {1..10}; do
  if curl -fs --max-time 2 "http://$ip:18080/health"; then
    echo
    echo "Bank Lab ready at http://$ip:18080/health (login startup enabled)"
    exit 0
  fi
  sleep 1
done
echo "Health check failed after 10 attempts. Check $base/error.log"
exit 1
