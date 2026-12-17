' RusYar launcher: starts the local server (hidden) and opens the app in its own window
Option Explicit
Dim sh, fso, d, http, i, ok, url, args
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
d = fso.GetParentFolderName(WScript.ScriptFullName)
url = "http://localhost:8765/"
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & d & "\server.ps1""", 0, False
ok = False
For i = 1 To 40
  On Error Resume Next
  Set http = CreateObject("MSXML2.XMLHTTP")
  http.Open "GET", url & "__ping?" & i, False
  http.Send
  If Err.Number = 0 Then If http.Status = 204 Then ok = True
  On Error GoTo 0
  If ok Then Exit For
  WScript.Sleep 250
Next
If Not ok Then
  MsgBox "RusYar server could not start.", vbExclamation, "RusYar"
  WScript.Quit 1
End If
args = " --app=" & url & " --window-size=1100,900 --no-first-run"
On Error Resume Next
sh.Run "msedge" & args, 1, False
If Err.Number <> 0 Then
  Err.Clear
  sh.Run "chrome" & args, 1, False
  If Err.Number <> 0 Then sh.Run url, 1, False
End If
On Error GoTo 0
' online: check GitHub for a newer version in the background (applied on next start)
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & d & "\update.ps1""", 0, False
