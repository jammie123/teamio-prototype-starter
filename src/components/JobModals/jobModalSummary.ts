import type { JobModalAdvertisementSection, JobModalPublicationPlace } from './types'

export function parsePlacePriceCzk(place: JobModalPublicationPlace) {
  const label = place.priceLabel?.trim()
  if (!label || /^zdarma$/i.test(label)) {
    return 0
  }

  const match = label.replace(/\s/g, '').match(/(\d+(?:[.,]\d+)?)/)
  if (!match) {
    return 0
  }

  return Number(match[1].replace(',', '.'))
}

export function formatCzechNumber(value: number) {
  return Math.round(value).toLocaleString('cs-CZ').replace(/\u00a0/g, ' ')
}

export function formatCreditsLabel(credits: number) {
  return `${credits} kreditů`
}

export function formatTotalCostLabel(totalCzk: number, totalCredits: number) {
  const parts: string[] = []

  if (totalCzk > 0) {
    parts.push(`${formatCzechNumber(totalCzk)} Kč`)
  }

  if (totalCredits > 0) {
    parts.push(formatCreditsLabel(totalCredits))
  }

  return `celkem ${parts.join(' / ') || '0 Kč'}`
}

export function formatPlacesSummary({
  advertisementCount,
  placementCount,
  totalCzk,
  totalCredits,
  hideCost = false,
}: {
  advertisementCount: number
  placementCount: number
  totalCzk: number
  totalCredits: number
  hideCost?: boolean
}) {
  const parts: string[] = []

  if (advertisementCount > 1) {
    parts.push(`Inzerátů ${advertisementCount}`)
  }

  parts.push(`vystavení ${placementCount}`)

  if (!hideCost) {
    parts.push(formatTotalCostLabel(totalCzk, totalCredits))
  }

  return parts.join(' · ')
}

export function formatProlongSummary({
  advertisementCount,
  placementCount,
  totalCzk,
  totalCredits,
  hideCost = false,
}: {
  advertisementCount: number
  placementCount: number
  totalCzk: number
  totalCredits: number
  hideCost?: boolean
}) {
  const parts: string[] = []

  if (advertisementCount > 1) {
    parts.push(`Inzerátů ${advertisementCount}`)
  }

  parts.push(`celkem ${placementCount} vystavení`)

  if (!hideCost) {
    parts.push(formatCreditsLabel(totalCredits))
    parts.push(`${formatCzechNumber(totalCzk)} Kč`)
  }

  return parts.join(' · ')
}

export function summarizeSelectedPlaces(
  sections: JobModalAdvertisementSection[],
  selectedIds: string[],
) {
  const selectedBySection = sections.map((section) => {
    const places = [...section.places, ...(section.additionalPlaces ?? [])]
    return places.filter((place) => selectedIds.includes(place.id))
  })
  const selectedPlaces = selectedBySection.flat()

  return {
    advertisementCount: selectedBySection.filter((places) => places.length > 0).length,
    placementCount: selectedPlaces.length,
    totalCzk: selectedPlaces.reduce((sum, place) => {
      const highlightsCzk = (place.highlights ?? []).reduce(
        (hSum, h) =>
          hSum +
          (typeof h === 'string'
            ? 0
            : parsePlacePriceCzk({ id: '', name: '', priceLabel: h.priceLabel })),
        0,
      )
      return sum + parsePlacePriceCzk(place) + highlightsCzk
    }, 0),
    totalCredits: selectedPlaces.reduce((sum, place) => {
      const highlightsCredits = (place.highlights ?? []).reduce(
        (hSum, h) => hSum + (typeof h === 'string' ? 0 : (h.credits ?? 0)),
        0,
      )
      return sum + (place.credits ?? 0) + highlightsCredits
    }, 0),
  }
}
