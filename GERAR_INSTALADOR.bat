@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Instalando dependencias do henrique3dmaker...
call npm install
if errorlevel 1 goto erro
echo Gerando instalador para Windows...
call npm run dist
if errorlevel 1 goto erro
echo.
echo Concluido! Procure o instalador na pasta dist.
pause
exit /b 0
:erro
echo.
echo Ocorreu um erro. Confira se o Node.js esta instalado e se ha internet para baixar as dependencias.
pause
exit /b 1
