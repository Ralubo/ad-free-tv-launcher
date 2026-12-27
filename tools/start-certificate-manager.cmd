@echo off
rem Aufruf: start-certificate-manager.cmd [TV-IP]
rem Startet den Certificate Manager am fehlerhaften eclipse.ini vorbei:
rem Die Option --add-modules=ALL-SYSTEM kennt das mitgelieferte JDK 8 nicht.
start "" /D C:\tizen-studio\tools\certificate-manager C:\tizen-studio\jdk\bin\javaw.exe -Dfile.encoding=UTF-8 -Xms256m -Xmx1024m -jar plugins\org.eclipse.equinox.launcher_1.4.0.v20161219-1356.jar -nl en
if not "%~1"=="" C:\tizen-studio\tools\sdb.exe connect %~1
