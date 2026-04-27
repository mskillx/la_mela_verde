import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'

const PRICING = [
  {
    name: 'Basic Wash',
    price: '30',
    description: 'Perfect for a regular refresh',
    features: [
      'Shampoo & Conditioning',
      'Professional Blow Dry',
      'Brush Out',
      'Nail Trim',
      'Ear Check',
    ],
    cta: 'Book Basic Wash',
    popular: false,
  },
  {
    name: 'Full Groom',
    price: '60',
    description: 'Our most popular package',
    features: [
      'Everything in Basic',
      'Breed-specific Haircut',
      'Deep Coat Treatment',
      'Paw Balm & Care',
      'Cologne & Bandana',
    ],
    cta: 'Book Full Groom',
    popular: true,
  },
  {
    name: 'Workshop',
    price: '45',
    unit: '/session',
    description: 'Expert training for you & your dog',
    features: [
      '1-on-1 Instruction',
      'Basic Commands',
      'Leash Training',
      'Socialisation Tips',
      'Take-home Training Guide',
    ],
    cta: 'Book Workshop',
    popular: false,
  },
]

export default function PricingSection() {
  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 bg-lime-100 text-lime-700 text-xs font-semibold rounded-full uppercase tracking-wider mb-4">
            Transparent Pricing
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4">
            Simple, Honest Prices
          </h2>
          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            No hidden fees, no surprises. Just great care at fair prices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {PRICING.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 flex flex-col ${
                plan.popular
                  ? 'bg-green-900 text-white shadow-2xl scale-105'
                  : 'bg-gray-50 border border-gray-100 shadow-sm'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-lime-400 text-green-900 text-xs font-bold rounded-full whitespace-nowrap">
                  ⭐ Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3
                  className={`text-xl font-bold mb-1 ${plan.popular ? 'text-white' : 'text-green-900'}`}
                >
                  {plan.name}
                </h3>
                <p className={`text-sm ${plan.popular ? 'text-green-300' : 'text-gray-500'}`}>
                  {plan.description}
                </p>
              </div>
              <div className="mb-8">
                <span
                  className={`text-5xl font-extrabold ${plan.popular ? 'text-lime-400' : 'text-green-900'}`}
                >
                  €{plan.price}
                </span>
                <span className={`text-sm ${plan.popular ? 'text-green-400' : 'text-gray-400'}`}>
                  {plan.unit || ' per session'}
                </span>
              </div>
              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle2
                      className={`w-4 h-4 flex-shrink-0 ${plan.popular ? 'text-lime-400' : 'text-green-500'}`}
                    />
                    <span className={plan.popular ? 'text-green-200' : 'text-gray-600'}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/book"
                className={`block text-center py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 ${
                  plan.popular
                    ? 'bg-lime-400 hover:bg-lime-300 text-green-900 shadow-lg'
                    : 'bg-green-700 hover:bg-green-800 text-white'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Prices may vary based on breed, coat condition, and dog size. Contact us for a
          personalised quote.
        </p>
      </div>
    </section>
  )
}
