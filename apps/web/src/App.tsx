import { useEffect, useState } from 'react'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { AccountListingsPage } from './features/account/AccountListingsPage'
import { AdminPage } from './features/admin/AdminPage'
import { BrowsePage } from './features/browse/BrowsePage'
import { HomePage } from './features/home/HomePage'
import { ListingDetailPage } from './features/listing/ListingDetailPage'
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
  if (hash === '#account' || hash.startsWith('#account?')) {
    return (
      <div className="ct-home-wrapper">
        <SiteHeader active="account" />
        <main className="page-shell">
          <AccountListingsPage initialTab="account" />
        </main>
        <div className="ct-footer-wrap">
          <SiteFooter />
        </div>
      </div>
    )
  }
  if (hash === '#post' || hash.startsWith('#post?')) {
    return (
      <div className="ct-home-wrapper">
        <SiteHeader active="post" />
        <main className="page-shell">
          <AccountListingsPage initialTab="post" />
        </main>
        <div className="ct-footer-wrap">
          <SiteFooter />
        </div>
      </div>
    )
  }
  if (hash === '#my-listings' || hash.startsWith('#my-listings?')) {
    return (
      <div className="ct-home-wrapper">
        <SiteHeader active="mine" />
        <main className="page-shell">
          <AccountListingsPage initialTab="mine" />
        </main>
        <div className="ct-footer-wrap">
          <SiteFooter />
        </div>
      </div>
    )
  }
  if (hash === '#admin' || hash.startsWith('#admin?')) {
    return <AdminPage />
  }
  return <HomePage />
}

export default App