import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Workshop', href: '#workshop' },
  { label: 'Reviews', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-green-900/95 backdrop-blur-sm border-b border-green-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-lime-400 rounded-lg flex items-center justify-center text-lg leading-none group-hover:scale-105 transition-transform">
              🐾
            </div>
            <span className="text-white font-bold text-lg tracking-tight">La Mela Verde</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-green-200 hover:text-lime-400 text-sm font-medium transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:block">
            <Link
              to="/book"
              className="px-5 py-2 bg-lime-400 hover:bg-lime-300 text-green-900 font-semibold text-sm rounded-xl transition-all duration-200 hover:-translate-y-px shadow-md hover:shadow-lime-400/30"
            >
              Book Now
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white p-1"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden py-4 border-t border-green-800 animate-fade-in">
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-green-200 hover:text-white py-1 text-sm font-medium"
                >
                  {l.label}
                </a>
              ))}
              <Link
                to="/book"
                onClick={() => setOpen(false)}
                className="mt-2 px-5 py-2.5 bg-lime-400 text-green-900 font-semibold rounded-xl text-center text-sm"
              >
                Book Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
