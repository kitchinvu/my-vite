import { Link } from 'react-router-dom'

/**
 * Header Component - Top navigation bar
 */
function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-primary-600">
              📋
            </div>
            <span className="text-xl font-semibold text-gray-900">
              Survey System
            </span>
          </Link>

          <nav className="flex items-center space-x-4">
            <Link
              to="/"
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/create"
              className="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              + สร้างแบบสอบถาม
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header
