#!/usr/bin/env node
// PreToolUse(Bash) guard: every `git commit` subject line must start with a
// conventional-commit prefix (feat/fix/docs/refactor/test/chore/style/perf/build/ci).
// Enforced here (not just in the git-push skill) so it applies no matter how the
// commit is made.

const VALID_PREFIX =
  /^(feat|fix|docs|refactor|test|chore|style|perf|build|ci):\s+\S/;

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
  if (!/\bgit\s+commit\b/i.test(cmd)) process.exit(0);

  // Extract the -m/--message value, quote-aware (handles both a plain
  // "type: subject" string and the project's heredoc commit style:
  // -m "$(cat <<'EOF'\n...\nEOF\n)")
  const mMatch = cmd.match(/(?:-m|--message)[=\s]+(["'])((?:\\.|(?!\1)[\s\S])*)\1/);

  if (!mMatch) {
    deny(
      'Blocked: `git commit` must pass -m "<prefix>: <summary>" directly (no interactive editor commits). ' +
        "Valid prefixes: feat/fix/docs/refactor/test/chore/style/perf/build/ci."
    );
    return;
  }

  let body = mMatch[2];

  // Heredoc form: pull the block between <<DELIM ... DELIM and use its first line.
  const heredoc = body.match(/<<\s*['"]?(\w+)['"]?/);
  if (heredoc) {
    const delim = heredoc[1];
    const blockRe = new RegExp(
      "<<\\s*['\"]?" + delim + "['\"]?\\r?\\n([\\s\\S]*?)\\r?\\n\\s*" + delim
    );
    const block = body.match(blockRe);
    body = block ? block[1] : body;
  }

  const subject = body.split("\n")[0].trim();

  if (!VALID_PREFIX.test(subject)) {
    deny(
      `Blocked: commit subject "${subject}" has no conventional-commit prefix. ` +
        "Use one of feat:/fix:/docs:/refactor:/test:/chore:/style:/perf:/build:/ci: followed by a summary."
    );
    return;
  }

  process.exit(0);
});

function deny(reason) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    })
  );
  process.exit(0);
}
