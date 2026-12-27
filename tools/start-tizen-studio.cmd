@echo off
rem Aufruf: start-tizen-studio.cmd [TV-IP]
rem Startet Tizen Studio 6.1 am fehlerhaften eclipse.ini vorbei:
rem Die Option --add-modules=ALL-SYSTEM kennt das mitgelieferte JDK 8 nicht.
start "" /D C:\tizen-studio\ide C:\tizen-studio\jdk\bin\javaw.exe -Dfile.encoding=UTF-8 -Xms256m -Xmx1024m -jar plugins\org.eclipse.equinox.launcher_1.4.0.v20161219-1356.jar -nl en
rem TV verbinden, damit der Certificate Manager die Geraetekennung (DUID) lesen kann.
if not "%~1"=="" C:\tizen-studio\tools\sdb.exe connect %~1
