cd D:\LifeDrop\frontend
npx tsc --noEmit --project tsconfig.json >c:\ts_output.txt 2>&1
echo ERRORLEVEL=%errorlevel%
type c:\ts_output.txt