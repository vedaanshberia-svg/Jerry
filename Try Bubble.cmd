@echo off
setlocal
pushd "%~dp0" || exit /b 1
python -c "import urllib.request as u; assert b'Sign in to Jerry' in u.urlopen('http://127.0.0.1:8765/start',timeout=3).read()" 2>nul
if errorlevel 1 (
 echo Open Start Jerry first. Wait for the sign-in page, then try again.
 pause
 exit /b 1
)
echo Drag the bubble to move it. Right-click it and select Quit Jerry to close it.
python -c "from pathlib import Path;exec(compile(Path('bubble.pyw').read_text(encoding='utf-8').replace('JERRY_SITE','http://127.0.0.1:8765'),'bubble.pyw','exec'))"
if errorlevel 1 pause
popd
