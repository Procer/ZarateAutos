@echo off
color 0B
title Iniciador de ZarateAutos

echo ========================================================
echo       Iniciando Sistema Completo de ZarateAutos
echo ========================================================
echo.

cd /d "c:\laragon\www\ZarateAutos"

echo [*] Iniciando Bases de Datos con Docker Compose...
docker-compose up -d
echo [OK] Servicios orquestados correctamente.
echo.

:MENU
echo --------------------------------------------------------
echo OPCIONES DE DESARROLLO Y PRUEBA:
echo 1. Iniciar Servidor (Normal)
echo 2. Limpiar TODA la base de datos (Borrar publicaciones)
echo 3. Resetear Usuarios (2 Agencias, 1 Particular)
echo 4. Simular Pago Mercado Pago (+10 Slots)
echo 5. Salir
echo --------------------------------------------------------
set /p choice=Selecciona una opcion (1-5): 

if "%choice%"=="1" goto START_APP
if "%choice%"=="2" goto CLEAN_DB
if "%choice%"=="3" goto SEED_USERS
if "%choice%"=="4" goto TEST_MP
if "%choice%"=="5" goto END
goto MENU

:CLEAN_DB
echo [*] Limpiando publicaciones de la base de datos...
node clear_data.js
pause
goto MENU

:SEED_USERS
echo [*] Reseteando usuarios (Agencias y Particulares)...
node seed_users.js
pause
goto MENU

:TEST_MP
echo [*] Simulando compra de 10 slots...
node test_payment.js --agency 1 --slots 10
pause
goto MENU

:START_APP
echo [*] Abriendo el navegador web...
start "" "http://localhost:3000"
echo [*] Levantando el servidor backend en una NUEVA VENTANA...
start "ZarateAutos - SERVIDOR" cmd /k "node src/index.js"
echo [OK] Servidor iniciado en ventana aparte.
pause
goto MENU

:END
exit
