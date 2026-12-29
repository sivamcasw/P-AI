---
name: git-push
description: Commit and push the current changes in the P-AI repo. The commit message's summary text must come from the developer (ask for it, never invent it), prefixed with a conventional-commit type (feat/fix/docs/refactor/test/chore/style/perf/build/ci). Use when asked to push, commit and push, or ship the current changes to Git.
---

# Git push — developer writes the message, prefix is required

The commit summary text is never invented by Claude. **Always ask the
developer for it first**, using `AskUserQuestion` (or a direct question
if that tool isn't available) — something like: "What should the
commit message say?" Do this even if the change set is small or the
intent seems obvious from the diff.

Once you have their wording, the subject line must start with one of
these prefixes, followed by `: `:

| Prefix | Use for |
|---|---|
| `feat:` | a new feature or capability |
| `fix:` | a bug fix |
| `docs:` | documentation only (README, CLAUDE.md, comments) |
| `refactor:` | code change that neither fixes a bug nor adds a feature |
| `test:` | adding or correcting tests |
| `chore:` | tooling, config, deps, repo housekeeping |
| `style:` | formatting only, no logic change |
| `perf:` | a performance improvement |
| `build:` | build system or packaging |
| `ci:` | CI/CD pipeline changes |

Example: `feat: group homepage courses by level`

## Steps

1. **Survey the change.** Run `git status` and `git diff` (staged +
   unstaged) to see what's actually changing, and `git log -10
   --oneline` to confirm this repo's existing message style. Never use
   `-uall` on `git status`.

2. **Stage specific files.** Add the relevant files by name. Do not use
   `git add -A` or `git add .` — re-check `git status` after staging to
   make sure nothing unintended (especially `backend/.env` — see the
   project's `.claude/hooks/block-env-exposure.js`, which will already
   block any attempt to stage it) got swept in.

3. **Ask the developer for the commit message, as an open question with
   no candidate wording.** Do not use `AskUserQuestion` with
   Claude-written option labels for this — selecting a pre-written
   option is Claude authoring the message, not the developer. Ask a
   plain open question in chat ("What should the commit message say?")
   and wait for their actual typed words. `AskUserQuestion` is fine
   only for the prefix choice (step below), never for the summary text
   itself.

   - If what they give you already starts with a valid prefix (e.g.
     "feat: add X"), use it as-is.
   - If it doesn't, ask them which prefix fits (feat/fix/docs/refactor/
     test/chore/style/perf/build/ci) rather than silently picking one
     for them, then combine: `<prefix>: <their summary>`.

4. **Commit with a HEREDOC**, message formatted as `<prefix>: <summary
   from the developer>`, optionally with a short body — only if the
   developer gave one, or to explain *why* in their own words, never
   invented commentary. Example:

   ```bash
   git commit -m "$(cat <<'EOF'
   feat: group homepage courses by level

   Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
   EOF
   )"
   ```

   If the resulting message does **not** start with one of the valid
   prefixes, stop and fix it before committing — never let an
   unprefixed commit through this skill. (A repo-wide hook,
   `.claude/hooks/require-commit-prefix.js`, also blocks this at the
   tool level regardless of this skill.)

5. **Confirm before pushing.** Run `git status` once more to confirm
   the working tree matches what was intended, then `git push` (no
   `--force`, no `--no-verify`, no skipped hooks). If the branch has no
   upstream yet, use `git push -u origin <branch>`. If `git push` is
   rejected (non-fast-forward), do not force-push — tell the user and
   let them decide how to reconcile (`pull --rebase` vs. merge).

6. **Report** the commit hash, its prefixed message, and the branch/
   remote pushed to.

## If asked to push an existing commit that lacks a prefix

Do not amend or rewrite a commit that isn't the one you just made
(amending someone else's or an already-shared commit rewrites history).
Tell the user the existing message doesn't carry a valid prefix and
ask whether they want it amended (only safe if that commit hasn't been
pushed/shared yet) or left as-is.
