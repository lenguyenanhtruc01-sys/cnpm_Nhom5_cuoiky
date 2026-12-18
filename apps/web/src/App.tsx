import { useEffect, useState } from 'react'
import { HomePage } from './features/home/HomePage'
import { ListingDetailPage } from './features/listing/ListingDetailPage'
import { BrowsePage } from './features/browse/BrowsePage'
import { parseListingHash } from './services/listing-link'

export function App() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const listingRoute = parseListingHash(hash)
  if (listingRoute) {
    return <ListingDetailPage id={listingRoute.id} tab={listingRoute.tab} />
  }
  if (hash === '#browse' || hash.startsWith('#browse?')) {
    return <BrowsePage />
  }
  return <HomePage />
}

export default App