@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 servidor.py
) else (
  python servidor.py
)
if errorlevel 1 echo Instale Python 3 ou verifique se a porta 8765 esta livre.
pause
