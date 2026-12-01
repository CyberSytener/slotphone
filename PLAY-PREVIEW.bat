@echo off
setlocal
cd /d "%~dp0"
set "ENTRY=%~dp0saved\experiments\core-v01\preview-grove-v3.html"
set "LAUNCHER=%~dp0saved\experiments\core-v01\launch-preview.py"
if not exist "%ENTRY%" (
  echo Preview missing. Extract the complete repository first.
  pause
  exit /b 1
)
py -3 -c "import sys; sys.exit(0 if sys.version_info.major == 3 else 1)" >nul 2>&1
if not errorlevel 1 (
  py -3 "%LAUNCHER%"
  if errorlevel 1 pause
  exit /b
)
python -c "import sys; sys.exit(0 if sys.version_info.major == 3 else 1)" >nul 2>&1
if not errorlevel 1 (
  python "%LAUNCHER%"
  if errorlevel 1 pause
  exit /b
)
echo Python 3 not found. Opening HTML directly.
echo Browser file:// storage may be restricted; use Python 3 for reliable local serving.
start "" "%ENTRY%"
endlocal
