import { Outlet, Link } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

/**
 * Layout Component - Main layout wrapper with header and footer
 */
function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout
