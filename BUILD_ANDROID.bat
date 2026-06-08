@echo off
title Dong goi Android APK - FlashCard

echo =================================================================
echo        QUI TRINH TU DONG DONG GOI ANDROID APK - FLASHCARD
echo =================================================================
echo.

:: 1. Kiem tra moi truong Node.js
echo [1/7] Kiem tra moi truong Node.js...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Khong tim thay Node.js. Vui long cai dat Node.js truoc.
    pause
    exit /b
)
echo Node.js da san sang.
echo.

:: 2. Sao chep Logo va Man hinh chao sang thu muc assets
echo [2/7] Chuan bi tai nguyen hinh anh Logo va Splash Screen...
if not exist assets mkdir assets

if exist "assets\logo-removebg.png" (
    copy /Y "assets\logo-removebg.png" "assets\icon.png" >nul 2>&1
) else (
    copy /Y "C:\Users\Administrator\.gemini\antigravity\brain\13ec8741-adbb-4e61-b6e8-fac4db42ec26\app_logo_1780889045744.png" "assets\icon.png" >nul 2>&1
)
copy /Y "C:\Users\Administrator\.gemini\antigravity\brain\13ec8741-adbb-4e61-b6e8-fac4db42ec26\app_splash_1780889060003.png" "assets\splash.png" >nul 2>&1

:: Ban du phong neu file khong ton tai
if not exist assets\icon.png (
    echo [WARN] Khong tim thay file Logo tu he thong.
)
if not exist assets\splash.png (
    echo [WARN] Khong tim thay file Splash tu he thong.
)
echo Da chuan bi xong assets/icon.png va assets/splash.png.
echo.

:: 3. Cai dat cac goi Capacitor va Assets Generator (Chi cai dat neu chua co node_modules)
if not exist node_modules (
    echo [3/7] Cai dat cac thu vien Capacitor va Assets Generator...
    cmd /c npm install @capacitor/core @capacitor/cli @capacitor/android
    cmd /c npm install -D @capacitor/assets
    if %errorlevel% neq 0 (
        echo [ERROR] Cai dat cac thu vien NPM that bai.
        pause
        exit /b
    )
    echo Cai dat thu vien hoan tat.
) else (
    echo [3/7] node_modules da ton tai. Bo qua buoc cai dat thu vien de tang toc.
)
echo.

:: 4. Build ma nguon React (Vite) sang thu muc dist
echo [4/7] Bien dich ma nguon React (Vite)...
cmd /c npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Loi bien dich React [npm run build] that bai.
    pause
    exit /b
)
echo Bien dich React thanh cong. Thu muc 'dist' da san sang.
echo.

:: 5. Khoi tao du an Android cua Capacitor
echo [5/7] Thiet lap cau truc du an Android...
if not exist android (
    echo Dang tao thu muc du an Android goc...
    cmd /c npx cap add android
    if %errorlevel% neq 0 (
        echo [ERROR] Them nen tang Android that bai.
        pause
        exit /b
    )
) else (
    echo Thu muc android da ton tai. Dang dong bo cau hinh...
)
echo Cau hinh Android thanh cong.
echo.

:: 6. Tu dong tao Icon va Splash Screen cho Android (chong vo hinh)
echo [6/7] Tu dong sinh Logo va Man hinh chao chuan Android...
cmd /c npx @capacitor/assets generate --android
if %errorlevel% neq 0 (
    echo [WARN] Sinh assets icons/splash bi loi. Tiep tuc build...
) else (
    echo Da cap nhat toan bo mipmap icons va splash screens.
)
echo.

:: 7. Dong bo ma nguon web vao ung dung Android
echo [7/7] Dong bo ma nguon web va bien dich APK...
cmd /c npx cap sync android
if %errorlevel% neq 0 (
    echo [ERROR] Dong bo ma nguon Capacitor [sync android] that bai.
    pause
    exit /b
)

:: Kiem tra va thiet lap JDK tuong thich tu Android Studio de tranh loi phien ban Java
echo.
echo Kiem tra JDK tuong thich...
set "STUDIO_JDK="
if exist "C:\Program Files\Android\Android Studio\jbr" set "STUDIO_JDK=C:\Program Files\Android\Android Studio\jbr"
if not defined STUDIO_JDK if exist "P:\Android\Android Studio\jbr" set "STUDIO_JDK=P:\Android\Android Studio\jbr"
if not defined STUDIO_JDK if exist "%LOCALAPPDATA%\Programs\Android Studio\jbr" set "STUDIO_JDK=%LOCALAPPDATA%\Programs\Android Studio\jbr"
if not defined STUDIO_JDK if exist "C:\Program Files\Android\Android Studio\jre" set "STUDIO_JDK=C:\Program Files\Android\Android Studio\jre"
if not defined STUDIO_JDK if exist "P:\Android\Android Studio\jre" set "STUDIO_JDK=P:\Android\Android Studio\jre"
if not defined STUDIO_JDK if exist "%LOCALAPPDATA%\Programs\Android Studio\jre" set "STUDIO_JDK=%LOCALAPPDATA%\Programs\Android Studio\jre"

if not "%STUDIO_JDK%"=="" (
    echo [INFO] Tim thay JDK tuong thich cua Android Studio tai: %STUDIO_JDK%
    echo Tam thoi override JAVA_HOME sang JDK nay de build...
    set "JAVA_HOME=%STUDIO_JDK%"
    set "PATH=%STUDIO_JDK%\bin;%PATH%"
) else (
    echo [WARN] Khong tim thay JDK mac dinh cua Android Studio.
    echo Dang dung JDK he thong...
)

echo Dang kiem tra moi truong Java JDK...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] Khong tim thay Java JDK tren he thong.
    echo [INFO] Vui long mo thu muc '%cd%\android' bang Android Studio de tu dong build.
    pause
    exit /b
)

echo Dang kiem tra Android SDK...
if "%ANDROID_HOME%"=="" (
    if exist "%LOCALAPPDATA%\Android\Sdk" (
        set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
    ) else if exist "P:\Android\Sdk" (
        set "ANDROID_HOME=P:\Android\Sdk"
    ) else (
        echo [WARN] Khong tim thay bien moi truong ANDROID_HOME.
        echo [INFO] Vui long mo thu muc '%cd%\android' bang Android Studio de hoan tat dong goi.
        pause
        exit /b
    )
)
echo.
echo [INFO] Dong bo hoa phien ban tu package.json vao android/app/build.gradle...
call node sync_version.cjs
echo.

echo Dang bat dau bien dich file APK bang Gradle...
set "GRADLE_USER_HOME=%PUBLIC%\.gradle"
cd android

:: Xoa file APK cu neu co de dam bao kiem tra chinh xac
if exist app\build\outputs\apk\debug\app-debug.apk del /Q /F app\build\outputs\apk\debug\app-debug.apk

echo [INFO] Dung cac Gradle Daemon chay ngam de giai phong khoa file va cong...
call gradlew.bat --stop

echo.
echo [INFO] Bat dau assembly du an Android bang Gradle...
call gradlew.bat assembleDebug

:: Kiem tra su ton tai cua file APK sau khi build de xac dinh thanh cong
if not exist app\build\outputs\apk\debug\app-debug.apk (
    echo.
    echo [ERROR] Loi bien dich Gradle. Khong tim thay file APK duoc tao ra.
    echo [INFO] Neu GAP LOI Java version, ban hay:
    echo 1. Mo Android Studio.
    echo 2. Chon File -^> Open -^> Chon thu muc '%cd%'.
    echo 3. Android Studio se tu dong build APK voi JDK tuong thich cua no.
    cd ..
    pause
    exit /b
)

cd ..

:: Doc phien ban ung dung tu package.json
set "APP_VERSION=1.0.0"
for /f "tokens=2 delims=:," %%a in ('findstr /i "version" package.json') do (
    set "APP_VERSION=%%a"
)
:: Lam sach dau ngoac kep va khoang trang trong version
set "APP_VERSION=%APP_VERSION:"=%"
set "APP_VERSION=%APP_VERSION: =%"

:: Tao thu muc xuat ban 'app' o thu muc goc neu chua co
if not exist app mkdir app
if not exist dist\app mkdir dist\app

:: Copy file APK thu duoc ra thu muc 'app' va 'dist/app' de ho tro deploy web
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "app\FlashCard_v%APP_VERSION%.apk" >nul 2>&1
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "dist\app\FlashCard_v%APP_VERSION%.apk" >nul 2>&1
copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "dist\app\FlashCard_latest.apk" >nul 2>&1

echo =================================================================
echo               DONG GOI THANH CONG FILE APK
echo =================================================================
echo.
echo File APK cai dat da duoc tu dong sao chep ra thu muc xuat ban:
echo %cd%\app\FlashCard_v%APP_VERSION%.apk
echo.
echo Ban co the copy file nay vao dien thoai Android va cai dat ngay lap tuc
echo =================================================================
