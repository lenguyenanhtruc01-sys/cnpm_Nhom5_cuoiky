
import { useEffect, useState } from 'react'
import { HomePage } from './features/home/HomePage'
import { ListingDetailPage } from './features/listing/ListingDetailPage'
import { BrowsePage } from './features/browse/BrowsePage'
import { AccountListingsPage } from './features/account/AccountListingsPage'
import { SiteHeader } from './components/SiteHeader'
import { parseListingHash } from './services/listing-link'

function BrowseAccountHeader() {
  return <SiteHeader />
}

export function App() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash)
    }

    window.addEventListener('hashchange', onHashChange)

    return () => {
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  // Trang chi tiết tin đăng
  const listingRoute = parseListingHash(hash)

  if (listingRoute) {
    return (
      <ListingDetailPage
        id={listingRoute.id}
        tab={listingRoute.tab}
      />
    )
  }

  // Trang danh mục và danh sách tin
  if (hash.startsWith('#browse')) {
    return <BrowsePage />
  }

  if (hash.startsWith('#account')) {
    return (
      <div className="page-shell">
        <BrowseAccountHeader />
        <AccountListingsPage />
      </div>
    )
  }

  // Trang chủ: giới thiệu website
  return <HomePage />
}

export default App
