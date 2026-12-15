# Home page tree: short design

**Status:** approved by Allan on 2026-12-15, with two later changes: the person card keeps the short introduction, and the tree fills the whole window.

## Why

The current home page is a long list of cards with thin banners. It doesn't invite clicks, and visitors can't tell how many projects there are without scrolling. The tree shows every project at once, with its image, and tells the story of learning since 2021.

## Goals

- Every published project visible without scrolling on a 1440×900 screen, each with its own image.
- The tree reads as progress: fields branch off in the order they were started, and projects run from old to new along a branch.
- Adding a project never means choosing coordinates.

**Non-goals:** redesigning post pages or field pages. Field pages keep the current card list.

**Failure would be:** a pretty tree where the projects are hard to read, click or find.

## Approaches

| Approach | Trade-off |
|---|---|
| Image grid | Clearest and cheapest, but looks like any portfolio. |
| Timeline | Clear on dates and easy to extend, but feels like a CV. |
| **Tree (picked by Allan)** | Memorable and shows growth. More work, and needs a separate phone layout. |

For the tree's shape:

| Shape | Trade-off |
|---|---|
| **Drawn by code, as in the mockup (proposed)** | Full control, so projects always have room. Not a real simulation. |
| Exported from the tree growth project | A demo of Allan's own work, but the shape is hard to control and the export is unchecked. Can replace the drawn shape later. |

## What visitors get

**Wide screens (1000 px and up)**

- A person card at the top left: photo, name, role, the short introduction, project count, GitHub and LinkedIn. Its corner is reserved: no project, branch label or leaf goes there.
- The tree fills the window below the menu at any size. The space between projects stretches; the projects themselves keep their shape.
- The tree as in the mockup. Hover or keyboard focus shows a larger image, one short line and the period. Click opens the post.
- It grows once per browser session, in about 3.5 seconds. After that the full tree shows straight away. The year slider and "Grow again" stay.
- Active projects get a small green dot next to their title. The separate Active and Finished sections go away.
- Branch labels link to the field page. A row under the tree links to all fields, including Embedded, which has no branch of its own because the greenhouse sits on Hardware.

**Phones and narrow windows**

- Two-column image list grouped by field, with the trunk down the left side, newest field first. No animation.

**Always**

- With reduced motion turned on, the full tree shows without animation.
- Without JavaScript, all projects still show as links; only the drawn wood and leaves are missing.

## Content

- A project sits on the branch of the **first** field in its `fields` list. For Gerstner Water and Planet Generation, Graphics moves to first place, as in the mockup.
- Three new optional post settings: `started` (year and month, falls back to `date`), `short` (short title) and `line` (one short line, falls back to `summary`).
- Existing posts get these filled from the mockup, for Allan to edit.
- Drafts stay hidden on the live site. Branch years come from published posts only, so AI still says 2026.
- Sensiks needs a banner image before it is published. Until then it shows a plain colour.

## Building it

- Each field has one branch curve, set once. Projects are spaced along it automatically, oldest nearest the trunk. Graphics has a side branch that takes overflow.
- The branch layout is a plain function with tests: no two projects overlap, all stay inside the stage, and order follows start date. Also tested with one more project per field than today. If a branch is full, the build fails with a clear message instead of overlapping.
- A field without a curve also fails the build with a clear message.
- The drawing code is a small script with no new dependency.
- Update the home page tests that expect the old cards and chips.
- Remove `src/pages/mockups/`, and any component only the old home page used.
- Check at 1440×900, 1024 px wide and phone size, with keyboard, with reduced motion and without JavaScript.
