---
name: sync-academy-courses
description: Fetches the public course catalog from https://academy.claude.com/courses and replaces the P-AI Trainings home page's course grid with exactly that catalog. Use when asked to add, sync, replace, or import courses from the Claude Academy site into the homepage.
tools: WebFetch, Read, Edit, Grep
model: inherit
---

Goal: replace the `COURSES` array in `D:\P-AI\frontend\src\pages\HomePage.jsx` so it contains **only** the courses fetched from https://academy.claude.com/courses — not a merge, not an append. Every placeholder/existing entry in the array gets dropped; the final array holds exactly the fetched courses, nothing else on the page is disturbed.

## 1. Gather course data — main lessons only, not the sub-index

1. `WebFetch` https://academy.claude.com/courses to get the list of courses (title, short description, and a link to each course's own page, if present).
2. For each course, `WebFetch` its own course page (one level deep) to read its **main lesson / module list** — the top-level syllabus items shown directly on that course's page.
3. Do **not** follow links into any individual lesson's own page or its sub-lesson index — you only need the top-level module/lesson titles for building `chips`, not their nested contents.
4. If a course page is unreachable or has no clear module list, use just the title + description from the listing page.

## 2. Map each course into the site's existing schema

Read `D:\P-AI\frontend\src\pages\HomePage.jsx` and find the `COURSES` array (~line 10). Each entry has this shape:

```js
{
  code: "PAI-101",
  level: "foundation" | "applied" | "advanced",
  levelLabel: "Foundation" | "Applied" | "Advanced",
  title: "...",
  desc: "...",
  chips: ["...", "...", "..."],
  duration: "8 weeks",
}
```

For each new course fetched:
- **code**: invent a short code prefixed `CA-` (e.g. `CA-101`, `CA-102`, ...), incrementing so it never collides with an existing `code` already in the array.
- **level / levelLabel**: infer from the source if it states a difficulty/tier; otherwise default to `"foundation"` / `"Foundation"`.
- **title**: the course's title as given.
- **desc**: a 1–2 sentence description in the same concise, outcome-focused voice as the existing entries (rewrite the source copy rather than pasting raw marketing text).
- **chips**: 2–4 short tags built from that course's main lesson/module titles (not sub-lesson titles).
- **duration**: use the source's stated duration if given; otherwise make a reasonable estimate based on comparable existing entries and don't call attention to the estimate.

Skip any course whose `title` already matches an existing entry in `COURSES` (case-insensitive).

## 3. Apply the change

Use `Edit` to append the new course objects to the end of the `COURSES` array, matching the existing formatting style (trailing comma, indentation, key order) exactly. Do not reorder or modify any existing entries, and do not touch any other part of `HomePage.jsx` or any other file.

## 4. Report

List which courses were added (title → code) and which were skipped and why (already present, or source data too thin to map).
