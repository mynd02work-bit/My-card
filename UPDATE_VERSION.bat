@echo off
title Cap nhat phien ban FlashCardX
color 0b

echo =================================================================
echo             CONG CU CAP NHAT PHIEN BAN FLASHCARDX
echo =================================================================
echo.

:: 1. Doc phien ban hien tai tu package.json
set "CURRENT_VERSION=1.0.0"
for /f "tokens=2 delims=:," %%a in ('findstr /i "version" package.json') do (
    set "CURRENT_VERSION=%%a"
)
set "CURRENT_VERSION=%CURRENT_VERSION:"=%"
set "CURRENT_VERSION=%CURRENT_VERSION: =%"

:: 1.5. Tinh toan phien ban goi y (tang patch version len 1)
set "SUGGESTED_VERSION=1.0.1"
for /f "delims=" %%a in ('node -e "const fs=require('fs'); const pkg=JSON.parse(fs.readFileSync('package.json', 'utf8')); const parts=pkg.version.split('.').map(Number); parts[parts.length-1]++; console.log(parts.join('.'));" 2^>nul') do (
    set "SUGGESTED_VERSION=%%a"
)

echo Phien ban hien tai trong package.json la: v%CURRENT_VERSION%
echo.

:: 2. Nhap phien ban moi
:input_version
set /p "NEW_VERSION=Nhap phien ban moi (vi du: %SUGGESTED_VERSION%): "

if "%NEW_VERSION%"=="" (
    echo [ERROR] Phien ban khong duoc de trong!
    goto input_version
)

:: 3. Cap nhat package.json su dung Node.js
echo.
echo [1/3] Dang cap nhat phien ban sang v%NEW_VERSION% trong package.json...
node -e "const fs=require('fs'); const pkg=JSON.parse(fs.readFileSync('package.json', 'utf8')); pkg.version='%NEW_VERSION%'; fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n', 'utf8');"
if %errorlevel% neq 0 (
    echo [ERROR] Khong the cap nhat package.json. Hay kiem tra xem da cai Node.js chua.
    pause
    exit /b
)
echo Cap nhat package.json thanh cong.
echo.

:: 4. Chay kịch bản build de dong goi Android APK
echo [2/3] Chay quy trinh dong goi APK voi phien ban moi...
echo.
call BUILD_ANDROID.bat
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Co loi xay ra trong qua trinh build. Dung quy trinh trien khai.
    pause
    exit /b
)
echo.

:: 5. Trien khai len Cloudflare Pages
echo [3/3] Dang trien khai (deploy) len Cloudflare Pages...
cmd /c npx wrangler pages deploy dist
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Trien khai len Cloudflare Pages that bai.
    pause
    exit /b
)

:: 6. Dong bo phien ban sang Firestore
echo.
echo [INFO] Dang tu dong dong bo phien ban v%NEW_VERSION% len Firebase Firestore...
call node sync_firestore_version.cjs
echo.

echo =================================================================
echo             QUY TRINH CAP NHAT HOAN TAT THANH CONG!
echo =================================================================
echo.
echo Phien ban hien tai: v%NEW_VERSION%
echo.
echo Link tai APK: https://flashcardx.freely.id.vn/app/FlashCard_latest.apk
echo =================================================================
pause
