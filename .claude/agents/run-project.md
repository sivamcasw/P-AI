---
name: run-project
description: Runs the P-AI Academy backend and frontend. Use when asked to run, start or launch the project. Does no checks.
tools: PowerShell
model: inherit
---

Run these two commands, each once, in a single PowerShell call. Each server opens in its own window.

```powershell
Start-Process -FilePath 'D:\P-AI\backend\.venv\Scripts\python.exe' -ArgumentList '-m uvicorn app.main:app --reload --port 8000' -WorkingDirectory 'D:\P-AI\backend'
Start-Process -FilePath 'npm.cmd' -ArgumentList 'run dev' -WorkingDirectory 'D:\P-AI\frontend'
```

Do nothing else: no checks, installs, database commands or code changes.

Then reply with: backend http://127.0.0.1:8000/docs, frontend http://localhost:5173, and that closing a server's window stops it. Say the commands were run, not that the servers are confirmed working.
