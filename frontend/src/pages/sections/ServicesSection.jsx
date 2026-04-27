import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Scissors,
  Droplets,
  Sparkles,
  Heart,
  GraduationCap,
  PawPrint,
} from 'lucide-react'

const SERVICES = [
  {
    icon: Droplets,
    emoji: '🛁',
    title: 'Bath & Blow Dry',
    description:
      'A thorough wash with premium, dog-safe products followed by a professional blow-dry. Your pup leaves clean, fresh, and fluffy.',
    duration: '45–60 min',
    price: 'From €25',
    color: 'from-blue-50 to-cyan-50',
    accent: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Scissors,
    emoji: '✂️',
    title: 'Nail Trimming',
    description:
      'Careful nail trimming and filing using professional-grade tools. Keeps your dog comfortable and prevents painful overgrowth.',
    duration: '15–20 min',
    price: 'From €15',
    color: 'from-purple-50 to-pink-50',
    accent: 'bg-purple-100 text-purple-600',
  },
  {
    icon: Sparkles,
    emoji: '🪮',
    title: 'Coat Treatment',
    description:
      'Deep conditioning and de-shedding treatments to improve coat health, shine, and manageability. Tailored to breed and coat type.',
    duration: '30–45 min',
    price: 'From €20',
    color: 'from-amber-50 to-orange-50',
    accent: 'bg-amber-100 text-amber-600',
  },
  {
    icon: Heart,
    emoji: '🐶',
    title: 'Puppy Care',
    description:
      'Gentle, patient grooming sessions designed for puppies experiencing their first groom. We build trust and positive associations from day one.',
    duration: '30–45 min',
    price: 'From €30',
    color: 'from-rose-50 to-pink-50',
    accent: 'bg-rose-100 text-rose-600',
  },
  {
    icon: PawPrint,
    emoji: '✨',
    title: 'Full Grooming',
    description:
      'Complete head-to-paw grooming: bath, blow-dry, breed-specific haircut, nail trim, ear cleaning, and paw balm treatment.',
    duration: '90–120 min',
    price: 'From €55',
    color: 'from-green-50 to-emerald-50',
    accent: 'bg-green-100 text-green-600',
    featured: true,
  },
  {
    icon: GraduationCap,
    emoji: '🎓',
    title: 'Training Workshop',
    description:
      'Professional one-on-one dog handling and obedience workshops. Learn to communicate effectively with your dog and build a stronger bond.',
    duration: '60 min',
    price: 'From €45',
    color: 'from-indigo-50 to-violet-50',
    accent: 'bg-indigo-100 text-indigo-600',
  },
]

export default function ServicesSection() {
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className={`relative bg-gradient-to-br ${service.color} border border-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 ${service.featured ? 'ring-2 ring-green-500 ring-offset-2' : ''}`}
            >
              {service.featured && (
                <div className="absolute -top-3 left-6 px-3 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
                  Most Popular
                </div>
              )}
              <div
                className={`inline-flex items-center justify-center w-12 h-12 ${service.accent} rounded-xl text-2xl mb-4`}
              >
                {service.emoji}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">{service.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">{service.duration}</span>
                <span className="font-bold text-green-700">{service.price}</span>
              </div>
            </div>
          ))}
        </div>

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
