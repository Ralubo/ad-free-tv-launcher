@echo off
rem Usage: start-certificate-manager.cmd [TV-IP]
rem Starts the Certificate Manager without its broken eclipse.ini:
rem the bundled JDK 8 does not know the option --add-modules=ALL-SYSTEM.
start "" /D C:\tizen-studio\tools\certificate-manager C:\tizen-studio\jdk\bin\javaw.exe -Dfile.encoding=UTF-8 -Xms256m -Xmx1024m -jar plugins\org.eclipse.equinox.launcher_1.4.0.v20161219-1356.jar -nl en
if not "%~1"=="" C:\tizen-studio\tools\sdb.exe connect %~1
