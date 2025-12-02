@echo off
echo 🧹 University Eats - Clean Installation Script
echo.

echo Step 1: Please manually delete the node_modules folder
echo   - Go to Windows Explorer
echo   - Navigate to this project folder
echo   - Delete the "node_modules" folder
echo   - Press any key when done...
pause

echo.
echo Step 2: Installing fresh dependencies...
npm install

echo.
echo Step 3: Testing installation...
node -e "console.log('✅ Node.js working'); process.exit(0)"

echo.
echo ✅ Clean installation complete!
echo.
echo 🚀 Now you can run:
echo    npm start
echo    eas init
echo.
pause