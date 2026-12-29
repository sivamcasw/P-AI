#!/usr/bin/env node
// PreToolUse(Bash) guard: backend/.env holds live DB creds + JWT secret (see CLAUDE.md)
// and must never be committed or printed to the terminal.

let input = "";
process.stdin.on("data", (d) => (input += d));
process.stdin.on("end", () => {
  let payload;
  try {
    payload = JSON.parse(input);
  } catch {
    process.exit(0);
  }

  const cmd = (payload.tool_input && payload.tool_input.command) || "";
  if (!cmd) process.exit(0);

  // Matches ".env" as a real file reference (path sep/space/quote-bounded),
  // excluding ".env.example" (the committed template).
  const hasRealEnvToken = /(^|[\/\\\s"'(=])\.env(?!\.example)\b/i.test(cmd);

  const readVerbs =
    /\b(cat|type|more|less|head|tail|get-content|gc|bat|nl|od|strings|findstr|select-string|sls)\b/i;
  const gitAddCommit = /\bgit\s+(add|commit|stage)\b/i;
  const broadAdd =
    /\bgit\s+add\b(?=.*(\s-A\b|\s--all\b|\s\.\s*($|[\s;&|])|\s\*(\s|$)))/i;

  let reason = null;
  if (readVerbs.test(cmd) && hasRealEnvToken) {
    reason =
      "Blocked: this command would print the contents of a .env file (backend/.env holds live DB credentials and the JWT secret per CLAUDE.md).";
  } else if (gitAddCommit.test(cmd) && hasRealEnvToken) {
    reason =
      "Blocked: this command would stage or commit a .env file. backend/.env must never be committed.";
  } else if (broadAdd.test(cmd)) {
    reason =
      'Blocked: broad "git add" (-A/--all/./*) could sweep backend/.env into the commit. Stage specific files instead.';
  }

  if (reason) {
    console.log(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason: reason,
        },
      })
    );
  }
  process.exit(0);
});
