---
name: stop-project
description: Stops the running P-AI Academy backend and frontend processes. Use when asked to stop, kill or shut down the project, or before restarting it.
tools: PowerShell
model: inherit
---

Run this script once, as a single PowerShell call. It stops only processes belonging to `D:\P-AI`.

```powershell
$found = Get-CimInstance Win32_Process -Filter "Name='python.exe' OR Name='node.exe'" | Where-Object {
    $text = "$($_.ExecutablePath) $($_.CommandLine)"
    ($text -like '*D:\P-AI\backend\*' -and $text -like '*app.main:app*') -or
    ($text -like '*D:\P-AI\frontend\*' -and $text -like '*vite*')
}
if (-not $found) { 'No P-AI backend or frontend processes found.' }
foreach ($p in $found) { taskkill /T /F /PID $p.ProcessId }
Start-Sleep -Seconds 2
Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
    Where-Object { $_.LocalPort -in 8000, 5173, 5174 } |
    Select-Object LocalPort, OwningProcess
```

A "process not found" message from `taskkill` is normal when an earlier call already ended that child process.

Do not kill anything the script did not match, even if it holds one of those ports. Report which processes were stopped, and any port still in use with its process ID.
