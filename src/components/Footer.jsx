/**
 * Footer Component - Bottom footer
 */
function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white border-t mt-auto">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="text-center text-gray-600 text-sm">
          <p>© {currentYear} Survey System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
