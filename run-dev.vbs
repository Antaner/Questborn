Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\Anwender\questborn"

' Startet den Dev-Server (0 = unsichtbar, 1 = sichtbar für Fehlersuche)
WshShell.Run "cmd /c npm.cmd run dev", 0, False

' Wartet kurz, bis der Server bereit ist
WScript.Sleep 5000

' Öffnet die Website im Standardbrowser
WshShell.Run "http://localhost:5173", 1, False