@echo off
cd D:\LifeDrop\frontend
npx tsc --noEmit --project tsconfig.json
echo.
echo Compilation complete. Press any key to continue...
pause >nul