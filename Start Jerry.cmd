@echo off
setlocal
pushd "%~dp0" || goto fail
if not exist "start_local.py" goto missing
if not exist "server.py" goto missing
if not exist "Download.html" goto missing
echo Starting Jerry. Keep this window open.
py -3.12 -V >nul 2>&1
if errorlevel 1 goto other
py -3.12 -u start_local.py
goto done
:other
python -V >nul 2>&1
if errorlevel 1 goto noPython
python -u start_local.py
:done
if errorlevel 1 goto fail
popd
exit /b 0
:missing
echo Right-click the new Jerry ZIP and select Extract All. Run Start Jerry from inside the extracted folder.
goto fail
:noPython
echo Python could not be found. Install Python 3.12 with pip and the Python launcher.
:fail
echo Jerry could not start. Check the message above.
pause
exit /b 1
