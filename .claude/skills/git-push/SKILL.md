---
name: git-push
description: Commit and push the current changes in the P-AI repo, enforcing a conventional-commit type prefix (feat/fix/docs/refactor/test/chore/style/perf/build/ci) on every commit message. Use when asked to push, commit and push, or ship the current changes to Git.
---

# Git push — conventional-commit prefix required

Every commit made through this skill, and every commit this skill
pushes, must have its subject line start with one of these prefixes,
followed by `: ` and an imperative, lower-case summary:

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

3. **Pick the prefix** from the table above based on the dominant
   nature of the change. If a change set spans multiple concerns
   (e.g. a feature plus incidental cleanup), pick the prefix for the
   change's primary intent — don't split a single logical change into
   multiple commits just to give each its own prefix unless the user
   asked for separate commits.

4. **Commit with a HEREDOC**, message formatted as `<prefix>: <summary>`,
   optionally with a short body explaining *why* (not *what* — the diff
   already shows what). Example:

   ```bash
   git commit -m "$(cat <<'EOF'
   feat: group homepage courses by level

   Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
   EOF
   )"
   ```

   If the commit message you're about to use does **not** start with
   one of the valid prefixes, stop and fix it before committing — never
   let an unprefixed commit through this skill.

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
