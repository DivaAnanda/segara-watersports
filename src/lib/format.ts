const IDR = new Intl.NumberFormat('en-US')

export function formatIdr(amount: number): string {
  return `IDR ${IDR.format(amount)}`
}

export function priceLabel(amount: number, unit: 'person' | 'booking' | 'boat', partySize: number): string {
  if (unit === 'person') return `${formatIdr(amount)} per person`
  if (unit === 'boat') return `${formatIdr(amount)} per boat, up to ${partySize}`
  return `${formatIdr(amount)} for ${partySize}`
}

export const CATEGORY_LABELS: Record<string, string> = {
  surface: 'On the water',
  air: 'In the air',
  underwater: 'Under the water',
  seabed: 'On the seabed',
  extreme: 'Hardest first',
  family: 'Dry and easy'
}
