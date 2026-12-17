@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Smart Garden - Start (Backend + Frontend + cpolar)

set "PROJ=%~dp0"
set "JAVA=D:\db\openjdk-17_windows-x64_bin\jdk-17\bin\java.exe"
set "CPOLAR=%PROJ%dev-tools\cpolar-bin\cpolar\cpolar.exe"
set "LOG=%TEMP%\smart-garden-cpolar.log"

echo ==================================================
echo   Smart Garden - Tree Pruning Decision Platform
echo   Starting full stack + public tunnel ...
echo ==================================================
echo.

:: ===== 1. Backend (Spring Boot, port 9999) =====
echo [1/4] Starting backend service (port 9999)...
start "backend-9999" /MIN cmd /k "cd /d "%PROJ%backend" && "%JAVA%" -jar target\smart-garden-trim.jar"

timeout /t 20 /nobreak >nul

:: ===== 2. Frontend (Vite, port 5173) =====
echo [2/4] Starting frontend service (port 5173)...
start "frontend-5173" /MIN cmd /k "cd /d "%PROJ%frontend" && npm.cmd run dev"

timeout /t 10 /nobreak >nul

:: ===== 3. cpolar tunnel (public URL) =====
echo [3/4] Starting cpolar tunnel (mapping 5173 -> public)...
if exist "%LOG%" del "%LOG%"
start "cpolar-tunnel" /MIN cmd /k ""%CPOLAR%" http 5173 -log=stdout > "%LOG%" 2>&1"

:: ===== 4. Wait for and extract the public URL (up to ~40s) =====
echo [4/4] Obtaining public URL, please wait ...
set "PUB="
for /f "delims=" %%u in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "$log=Join-Path $env:TEMP 'smart-garden-cpolar.log'; $url=''; for($i=0;$i -lt 45 -and -not $url;$i++){ if(Test-Path $log){ try{ $c=Get-Content -Raw -LiteralPath $log -ErrorAction SilentlyContinue }catch{ $c='' }; if($c -match '(https://[a-zA-Z0-9._-]*cpolar[a-zA-Z0-9._-]*)'){ $url=$matches[1] } }; if(-not $url){ Start-Sleep -Seconds 1 } }; $url"') do set "PUB=%%u"

echo.
echo ==================================================
echo   STARTUP COMPLETE
echo --------------------------------------------------
echo   Local access : http://localhost:5173/
if defined PUB (
echo   Public link  : !PUB!
echo   ^(shareable from any network^)
powershell -NoProfile -ExecutionPolicy Bypass -File "%PROJ%dev-tools\write-url-file.ps1" "!PUB!" >nul
echo   Desktop file : updated ^(绿叶平台-公网链接.txt^)
) else (
echo   Public link  : not detected yet. Open cpolar window or check !LOG!
)
echo --------------------------------------------------
echo   Test accounts:
echo     admin    / 123456   ^(ADMIN^)
echo     worker01 / 123456   ^(WORKER^)
echo     client01 / 123456   ^(CLIENT^)
echo --------------------------------------------------
echo   NOTE: free cpolar URL changes on every restart.
echo   Keep the 3 popped-up windows open while in use.
echo ==================================================

start http://localhost:5173/
pause
endlocal
