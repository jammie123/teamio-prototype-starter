# Jobs EmptyState Design Spec

**Date:** 2026-12-01  
**Status:** Approved for implementation  
**Related:** `EmptyJobSearch`, Jobs listing empty surfaces, Storybook `Jobs/*`

## Summary

Add a catalog component **`EmptyState`** for the Jobs list case where the **current tab has no nábor** and **no filters** are applied. It shows a shared illustration, tab-specific Czech copy, and a primary CTA **Vytvořit nábor** only on Otevřené and Zveřejněné. Publish it in Storybook under **`Jobs/EmptyState`**.

This is complementary to **`EmptyJobSearch`** (nothing found after search/filters). Do not refactor or merge the two.

## Decisions

| Topic | Choice |
| --- | --- |
| Name / Storybook | `EmptyState` · title `Jobs/EmptyState` |
| Placement | New folder `src/components/EmptyState/` (sibling to `EmptyJobSearch`) |
| Variants | `open` \| `published` \| `unpublished` \| `draft` \| `archived` (default `open`) |
| CTA API | `onCreateJob?: () => void` — rendered only for `open` and `published` |
| Copy | Fixed Czech strings per variant (not overridable props) |
| Illustration | Isolated in `EmptyStateIllustration.tsx` (PNG 200×142, decorative) |
| Visual rhythm | Centered column aligned with `EmptyJobSearch` (gap, padding, typography tokens) |
| Scope | Catalog only: no product page in `App.tsx`; no job-listing wiring; no changes to `EmptyJobSearch` behavior |

## Copy (fixed)

- **open** — Title: `Nemáte žádné otevřené nábory` · Description: `Tady najdete všechny nábory, které jsou v běhu, i ty s ukončenou inzercí, dokud je nearchivujete.` · CTA: `Vytvořit nábor`
- **published** — Title: `Žádný nábor zatím není zveřejněný` · Description: `Nábory se zveřejněnou inzercí se objeví tady. Zkontrolujte záložku Nezveřejněné, možná inzerce doběhla.` · CTA: `Vytvořit nábor`
- **unpublished** — Title: `Nemáte žádné nezveřejněné nábory` · Description: `Tady najdete nábory, jejichž inzerce skončila, a také ty, které zatím neinzerujete.` · no CTA
- **draft** — Title: `Nemáte žádný rozpracovaný nábor` · Description: `Nábory, které jste nedokončili, se uloží tady, takže se k nim můžete kdykoli vrátit.` · no CTA
- **archived** — Title: `Archiv je zatím prázdný` · Description: `Nábory, které archivujete, najdete tady. Máte je po ruce, ale nepřekážejí vám mezi aktivními.` · no CTA

## API

```ts
export type EmptyStateVariant =
  | 'open'
  | 'published'
  | 'unpublished'
  | 'draft'
  | 'archived'

export interface EmptyStateProps extends StyleProps {
  variant?: EmptyStateVariant
  onCreateJob?: () => void
}
```

Constants for copy live next to the component (`EMPTY_STATE_COPY`) mirroring `EMPTY_JOB_SEARCH_COPY`.

`unpublished`, `draft`, and `archived` never render the CTA, even when `onCreateJob` is passed.

## Layout

1. Root: `role="status"`, `data-testid="empty-state"`, full-width flex column, centered, `tm-text-center`, spacing similar to `EmptyJobSearch` (`tm-gap-6`, `tm-px-6`, `tm-py-16`).
2. Illustration (`EmptyStateIllustration`) — decorative; `data-testid="empty-state-illustration"`, `alt=""`, `aria-hidden`.
3. Title (`h2`) + description (`p`) in a max-width text block (`tm-max-w-[32rem]`).
4. Primary `Button` labeled **Vytvořit nábor** only when the variant has a CTA; `onClick={onCreateJob}`.

Use existing `Button`, `cn`, `StyleProps`, and `tm-*` tokens only.

## Files

| File | Role |
| --- | --- |
| `src/components/EmptyState/EmptyState.tsx` | Component + copy constants |
| `src/components/EmptyState/EmptyStateIllustration.tsx` | PNG illustration wrapper |
| `src/components/EmptyState/empty-state.png` | Coffee-cup illustration asset |
| `src/components/EmptyState/EmptyState.stories.tsx` | Storybook `Jobs/EmptyState` |
| `src/components/EmptyState/EmptyState.test.tsx` | Unit tests |
| `src/components/EmptyState/index.ts` | Barrel |
| `src/components/index.ts` | Re-export component + types + copy |
| `src/components/index.test.ts` | Assert export exists |
| `.storybook/preview.ts` | Insert `EmptyState` in Jobs `storySort` (near `EmptyJobSearch`) |

## Storybook

- Stories: **Otevřené** (default), **Zveřejněné**, **Nezveřejněné**, **Rozpracované**, **Archivní**.
- `onCreateJob: fn()` for Actions.
- Decorator: light cover background padding consistent with other Jobs empty stories.
- Play functions asserting heading, description, and CTA visibility.

## Tests

- Each variant renders its title and description.
- `open` / `published` show **Vytvořit nábor**; clicking CTA calls `onCreateJob`.
- `unpublished` / `draft` / `archived` hide the button even when `onCreateJob` is passed.
- Illustration is present (`empty-state-illustration`).

## Out of scope

- Extending `EmptyJobSearch` with this variant
- Overridable title/description/CTA props
- Wiring into a prototype page (consumers import from barrel when ready)
- Updating `docs/epic-vypis-naboru.md` (optional follow-up)
- Product pages in `App.tsx`

## Acceptance

- [x] Component available from `@teamio/starter/components` barrel
- [x] Story visible at `Jobs/EmptyState` in Storybook
- [x] Illustration and Czech copy match the brief for all five variants
- [x] CTA only on `open` and `published`
- [x] Unit tests pass
