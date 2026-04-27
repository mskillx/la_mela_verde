import { Link } from 'react-router-dom'
import { ArrowRight, PawPrint } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center bg-gradient-to-br from-green-900 via-green-800 to-green-900 overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-700/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 pt-40 w-full">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-lime-400/20 border border-lime-400/30 rounded-full text-lime-300 text-sm font-medium mb-8">
            <PawPrint className="w-4 h-4" />
            Professional Dog Care & Training — Milan
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-[1.1] tracking-tight">
            Your Dog Deserves
            <span className="block bg-gradient-to-r from-lime-300 to-lime-500 bg-clip-text text-transparent">
              The Very Best
            </span>
          </h1>

          <p className="text-lg md:text-xl text-green-200 max-w-2xl mx-auto mb-10 leading-relaxed">
            Premium grooming services and expert training workshops for your beloved companion.
            Trusted by hundreds of happy dogs and their owners across Milan.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-lime-400 hover:bg-lime-300 text-green-900 font-bold text-lg rounded-2xl transition-all duration-200 shadow-xl hover:shadow-lime-400/30 hover:-translate-y-0.5"
            >
              Book Appointment
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/30 hover:border-white/60 text-white rounded-2xl transition-all duration-200 hover:bg-white/5 text-lg font-medium"
            >
              Explore Services
            </a>
          </div>

          <div className="mt-16 flex flex-wrap justify-center gap-6">
            {[
              '✓ No hidden fees',
              '✓ Fully insured',
              '✓ Breed specialists',
              '✓ Fear-free approach',
            ].map((item) => (
              <span key={item} className="text-green-300 text-sm font-medium">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 40 C360 80 1080 0 1440 40 L1440 80 L0 80 Z" fill="white" />
        </svg>
      </div>
    </section>
  )
}
