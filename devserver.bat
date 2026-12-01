@echo off
setlocal
rem ------------------------------------------------------------
rem  Valo Tracker - lokaler Dev-Server
rem  Start: Doppelklick oder im Projektordner "devserver" eingeben
rem  Anderer Port: devserver 5500
rem  Beenden: Strg+C oder Fenster schliessen
rem ------------------------------------------------------------
cd /d "%~dp0"

set "PORT=8080"
if not "%~1"=="" set "PORT=%~1"
set "URL=http://localhost:%PORT%/"
title Valo Tracker Dev-Server - %URL%

rem Python-Server mit festen MIME-Typen (Windows meldet .js sonst teils als text/plain)
set "PYCODE=import http.server as h,sys; h.SimpleHTTPRequestHandler.extensions_map.update({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}); h.test(HandlerClass=h.SimpleHTTPRequestHandler, port=int(sys.argv[1]), bind='127.0.0.1')"

py -3 -c "import sys" >nul 2>nul
if not errorlevel 1 goto run_py

python -c "import sys" >nul 2>nul
if not errorlevel 1 goto run_python

where node >nul 2>nul
if not errorlevel 1 goto run_node

echo.
echo  [FEHLER] Weder Python noch Node.js gefunden.
echo.
echo  Installiere eins davon und starte devserver erneut:
echo    Python:  https://www.python.org/downloads/   (Haken bei "Add python.exe to PATH")
echo    Node.js: https://nodejs.org/
echo.
pause
exit /b 1

:run_py
call :banner Python
call :open_browser
py -3 -c "%PYCODE%" %PORT%
goto end

:run_python
call :banner Python
call :open_browser
python -c "%PYCODE%" %PORT%
goto end

:run_node
call :banner Node.js
call :open_browser
call npx --yes http-server@14.1.1 . -p %PORT% -a 127.0.0.1 -c-1
goto end

:banner
echo.
echo  ==========================================
echo   Valo Tracker laeuft (%~1)
echo   %URL%
echo   Beenden mit Strg+C
echo  ==========================================
echo.
exit /b 0

:open_browser
rem Browser nach 2 Sekunden oeffnen, damit der Server schon bereit ist
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start %URL%"
exit /b 0

:end
echo.
echo  Server beendet (falls sofort: ist Port %PORT% schon belegt? Versuche "devserver 5500").
pause
endlocal
