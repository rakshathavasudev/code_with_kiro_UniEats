@echo off
echo 🔧 Fixing University Eats Dependencies...
echo.

echo 📦 Removing corrupted node_modules...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo 📥 Clearing npm cache...
npm cache clean --force

echo 📦 Reinstalling dependencies...
npm install

echo ✅ Dependencies fixed!
echo.
echo 🚀 Now you can run:
echo    eas init
echo    npm start
pause