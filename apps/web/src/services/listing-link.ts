export type ListingTab = '' | 'lien-he' | 'tuong-tu'

export function listingHref(id: string, tab: ListingTab = ''): string {
  const safeId = encodeURIComponent(id)
  return tab ? `#/tin/${safeId}/${tab}` : `#/tin/${safeId}`
}

export function parseListingHash(
  hash: string,
): { id: string; tab: ListingTab } | null {
  const match = /^#\/tin\/([^/]+)(?:\/(lien-he|tuong-tu))?$/.exec(hash)
  if (!match) return null
  const id = decodeURIComponent(match[1])
  const tab = (match[2] as ListingTab | undefined) ?? ''
  return { id, tab }
}