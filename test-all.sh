#!/bin/sh
set -eu
for f in *.js *.cjs;do node --check "$f";done
python -m py_compile *.py *.pyw
python startup_checks.py
python streamlit_checks.py
for f in checks.py signin_checks.py device_checks.py upload_checks.py rule_checks.py package_checks.py;do python "$f";done
for f in shortcut-checks.cjs directory-checks.cjs phone-checks.cjs interface-checks.cjs safety-checks.cjs studio-checks.cjs;do node "$f";done
for z in Asia/Kolkata America/New_York Europe/London;do echo "$z"; TZ=$z node command-checks.cjs;done
java Parse.java $(find android -name '*.java')
echo 'No real calls or messages. Browser rendering, live providers, SQL execution, Android builds and physical devices unverified.'
