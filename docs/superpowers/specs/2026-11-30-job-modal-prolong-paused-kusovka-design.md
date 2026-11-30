# JobModalProlong — Pauznutá kusovka Design Spec

**Date:** 2026-11-30  
**Status:** Approved (pending user review of this file)  
**Related:** `JobModalProlong`, `JobModalActionPlaces`, `jobModalPlaces.ts`

## Summary

Support a paused piece-ad (kusovka) row in the Prolong modal: Inzerováno keeps the advertised range and shows **Pauznutý 11.1.2026**; Nové období shows **Zbývá N dní** until `endDate` with the same from–to as Inzerováno; Cena is **zdarma**. Story: **Kusovky pauznutý inzerát**.

## Decisions

- **Identity:** `status: 'disabled'` + `pausedAt` (e.g. `'11.1.2026'`).
- **Inzerováno:** `formatAdvertisedFrom` + status `Pauznutý ${formatPausedAtCompact(pausedAt)}`.
- **Nové období:** remaining calendar days until `endDate`; range = same as Inzerováno. If period already ended → 30-day republish fallback.
- **Cena:** always `zdarma` when paused.
- **Confirm mix:** paused = republish.

## Data model

```ts
pausedAt?: string // pause timestamp; rendered as D.M.YYYY
```

| Field | Example |
| --- | --- |
| `status` | `'disabled'` |
| `pausedAt` | `'11.1.2026'` |
| `startDate` / `endDate` | Advertised period (end still in the future for Zbývá) |
