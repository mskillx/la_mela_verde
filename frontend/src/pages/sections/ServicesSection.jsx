import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { getServices } from '../../api/services'

const COLOR_GRADIENT = {
  blue: 'from-blue-50 to-cyan-50',
  purple: 'from-purple-50 to-pink-50',
  amber: 'from-amber-50 to-orange-50',
  rose: 'from-rose-50 to-pink-50',
  green: 'from-green-50 to-emerald-50',
  indigo: 'from-indigo-50 to-violet-50',
}

const COLOR_ACCENT = {
  blue: 'bg-blue-100 text-blue-600',
  purple: 'bg-purple-100 text-purple-600',
  amber: 'bg-amber-100 text-amber-600',
  rose: 'bg-rose-100 text-rose-600',
  green: 'bg-green-100 text-green-600',
  indigo: 'bg-indigo-100 text-indigo-600',
}

function ServiceCard({ service }) {
  const gradient = COLOR_GRADIENT[service.color_scheme] ?? COLOR_GRADIENT.green
  const accent = COLOR_ACCENT[service.color_scheme] ?? COLOR_ACCENT.green

  return (
    <div
      className={`relative bg-gradient-to-br ${gradient} border border-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${
        service.is_featured ? 'ring-2 ring-green-500 ring-offset-2' : ''
      }`}
    >
      {service.is_featured && (
        <div className="absolute -top-3 left-6 px-3 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
          Most Popular
        </div>
      )}
      <div
        className={`inline-flex items-center justify-center w-12 h-12 ${accent} rounded-xl text-2xl mb-4`}
      >
        {service.emoji || '🐾'}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
      {service.description && (
        <p className="text-sm text-gray-600 leading-relaxed mb-4">{service.description}</p>
      )}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">{service.duration_minutes} min</span>
        {service.price != null && (
          <span className="font-bold text-green-700">
            From €{parseFloat(service.price).toFixed(0)}
          </span>
        )}
      </div>
    </div>
  )
}

export default function ServicesSection() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getServices()
      .then(({ data }) => setServices(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="services" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 bg-lime-100 text-lime-700 text-xs font-semibold rounded-full uppercase tracking-wider mb-4">
            What We Offer
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4">Our Services</h2>
          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            Tailored grooming and training solutions for every breed, size, and temperament.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="w-12 h-12 bg-gray-100 rounded-xl mb-4" />
                <div className="h-5 bg-gray-100 rounded w-2/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-full mb-1" />
                <div className="h-3 bg-gray-100 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        ) : null}

        <div className="mt-12 text-center">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-8 py-4 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-2xl transition-all duration-200 shadow-lg hover:-translate-y-0.5"
          >
            Book Any Service
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
