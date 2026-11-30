# JobModalProlong Pauznutá kusovka Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show paused kusovka rows in Prolong as **Pauznutý** + advertised range, and Nové období as **Zbývá N dní** + from–to from `remainingDays`, with a Storybook story.

**Architecture:** Branch in `jobModalPlaces.ts` helpers consumed by `JobModalActionPlaces` (via `JobModalProlong`). Add `remainingDays` on place type; `status: 'disabled'` → run status `paused`.

**Tech Stack:** React, TypeScript, Vitest, Storybook

## Global Constraints

- Model: `status: 'disabled'` + `remainingDays` for paused kusovka path
- Nové období range uses `formatPublicationRange` (same style as Inzerováno)
- Confirm mix: paused = republish
- No commit unless user asks
- TDD: failing tests before production code

---

### Task 1: Helpers — paused status + formatNewPeriod

**Files:**
- Modify: `src/components/JobModals/types.ts`
- Modify: `src/components/JobModals/jobModalPlaces.ts`
- Modify: `src/components/JobModals/jobModalPlaces.test.ts`

**Interfaces:**
- Produces: `remainingDays?: number` on place; `JobModalPlaceRunStatus` includes `'paused'`; `placeStatusLabel('paused')` → `'Pauznutý'`; `formatNewPeriod` paused branch

- [x] **Step 1: Write failing tests** in `jobModalPlaces.test.ts` for paused status, label, formatNewPeriod with remainingDays: 5, confirm label republish-only
- [x] **Step 2: Run** `npm test -- src/components/JobModals/jobModalPlaces.test.ts` — expect FAIL
- [x] **Step 3: Implement** type + helpers (disabled → paused before end-date logic; Zbývá title; range via formatPublicationRange; isRepublishPlace includes paused)
- [x] **Step 4: Run tests** — expect PASS

### Task 2: Fixture + Story

**Files:**
- Modify: `src/components/JobModals/fixtures.ts`
- Modify: `src/components/JobModals/JobModalProlong.stories.tsx`

- [x] **Step 1: Add** `pausedKusovkaPlaces` fixture (`disabled`, `remainingDays: 5`, credits, past advertised range)
- [x] **Step 2: Add** story `KusovkyPauznutyInzerat` / name `Kusovky pauznutý inzerát`, `defaultOpen`, optional play asserting Pauznutý + Zbývá 5 dní
- [x] **Step 3: Run** helper tests again to confirm green
