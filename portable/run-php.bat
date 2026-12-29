@echo off
rem Chay SourceVibe voi backend PHP thuan + PDO (mon PSQL)
cd /d "%~dp0"

rem Dong backend Laravel/Node con mo (chung port 4000)
docker compose stop backend-laravel backend 2>nul

docker compose up backend-php backend-frontend db --build -d

echo.
echo   Frontend:  http://localhost:4200
echo   API:       http://localhost:4000/api
echo   Admin:     admin@sourcevibe.com / Admin@123
echo   (DB moi chua co admin: chay run-laravel.bat truong truyen mot lan)
pause
