#!/bin/sh
# Static checks: build se pehle basic galtiyan pakdo
set -e
cd "$(dirname "$0")/../site"
fail=0

# 1. Zaroori files hain?
for f in index.html style.css app.js lectures.js health.html; do
  [ -f "$f" ] || { echo "FAIL: $f missing"; fail=1; }
done

# 2. index.html mein <title> hai?
grep -q "<title>" index.html || { echo "FAIL: no <title>"; fail=1; }

[ $fail -eq 0 ] && echo "PASS: static checks" || exit 1