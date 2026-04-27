import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="contact" className="bg-green-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-lime-400 rounded-xl flex items-center justify-center text-xl">
                🐾
              </div>
              <div>
                <div className="font-bold text-xl">La Mela Verde</div>
                <div className="text-green-300 text-sm">Dog Spa & Training Academy</div>
              </div>
            </div>
            <p className="text-green-300 text-sm leading-relaxed max-w-xs">
              Professional dog grooming and expert training workshops. Because your best friend
              deserves the very best care.
            </p>
            <Link
              to="/book"
              className="mt-6 inline-block px-6 py-2.5 bg-lime-400 hover:bg-lime-300 text-green-900 font-semibold text-sm rounded-xl transition-colors"
            >
              Book an Appointment
            </Link>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { label: 'Services', href: '#services' },
                { label: 'Pricing', href: '#pricing' },
                { label: 'Workshops', href: '#workshop' },
                { label: 'Testimonials', href: '#testimonials' },
              ].map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-green-300 hover:text-lime-400 text-sm transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/admin/login"
                  className="text-green-500 hover:text-green-300 text-sm transition-colors"
                >
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Contact</h4>
            <ul className="space-y-3">
              {[
                { icon: MapPin, text: 'Via Roma 42, Milano, Italy' },
                { icon: Phone, text: '+39 02 1234 5678' },
                { icon: Mail, text: 'info@lamelaverde.it' },
                { icon: Clock, text: 'Mon – Sat, 09:00 – 18:00' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-green-300 text-sm">
                  <Icon className="w-4 h-4 mt-0.5 flex-shrink-0 text-lime-400" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-green-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p className="text-green-400">© {year} La Mela Verde. All rights reserved.</p>
          <p className="text-green-600">Made with ♥ for dogs everywhere</p>
        </div>
      </div>
    </footer>
  )
}
