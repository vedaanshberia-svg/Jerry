@echo off
setlocal
pushd "%~dp0" || goto failed
if not exist "requirements.txt" goto missing
if not exist "streamlit_app.py" goto missing
set "JERRY_ORIGIN=http://127.0.0.1:8765"
if exist ".venv\Scripts\python.exe" goto deps
echo Creating a local Python environment for Jerry...
python -m venv .venv
if errorlevel 1 goto failed
:deps
".venv\Scripts\python.exe" -c "from importlib.metadata import version;assert all(version(k)==v for k,v in [s.strip().split('==') for s in open('requirements.txt') if s.strip()])" 2>nul
if not errorlevel 1 goto launch
echo Installing Jerry's Python packages. The first run needs internet.
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto failed
:launch
set "JERRY_LOCAL_APPS=1"
if not exist ".streamlit" mkdir ".streamlit"
if not exist ".streamlit\secrets.toml" copy /Y "local-settings.example.toml" ".streamlit\secrets.toml" >nul
echo Keep this window open. Press Ctrl+C to stop Jerry.
echo Open http://127.0.0.1:8765 if your browser does not open.
".venv\Scripts\python.exe" -m streamlit run streamlit_app.py --server.address=127.0.0.1 --server.port=8765 --server.headless=false --browser.serverAddress=127.0.0.1 --browser.gatherUsageStats=false
if errorlevel 1 goto failed
popd
exit /b 0
:missing
echo Extract the entire ZIP before opening Start Jerry.
:failed
echo Jerry could not start. Check the message above.
pause
exit /b 1
