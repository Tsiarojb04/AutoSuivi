@echo off
cd /d "%~dp0"

if not exist "node_modules\vite\bin\vite.js" (
  echo Dependances manquantes.
  echo Lancez d'abord : npm install
  pause
  exit /b 1
)

echo Demarrage d'AutoSuivi sur http://127.0.0.1:5173/
node node_modules\vite\bin\vite.js --host 127.0.0.1 %*

pause
