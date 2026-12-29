@echo off
rem Tat het (giu du lieu DB trong volume)
cd /d "%~dp0"
docker compose stop
echo Da tat. Muon xoa ca du lieu DB: docker compose down -v
pause
