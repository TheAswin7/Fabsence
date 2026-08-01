@echo off
echo Starting Django server...
start cmd /k "cd backend && python manage.py runserver"

echo Starting React server...
start cmd /k "cd frontend && npm run dev"

echo Both servers are running!
pause

