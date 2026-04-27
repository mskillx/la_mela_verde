import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CtaSection() {
  return (
    <section className="py-20 bg-gradient-to-r from-green-700 to-green-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-lime-400/10 via-transparent to-transparent pointer-events-none" />
      <div className="relative max-w-3xl mx-auto text-center px-4">
        <div className="text-5xl mb-6">🐾</div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
          Ready to Treat Your Dog?
        </h2>
        <p className="text-green-200 text-lg mb-10 max-w-xl mx-auto">
          Book your appointment online in under 2 minutes. Choose your service, pick a time, and
          we'll take care of the rest.
        </p>
        <Link
          to="/book"
          className="inline-flex items-center gap-2 px-10 py-5 bg-lime-400 hover:bg-lime-300 text-green-900 font-bold text-xl rounded-2xl transition-all duration-200 shadow-2xl hover:shadow-lime-400/30 hover:-translate-y-1"
        >
          Book an Appointment
          <ArrowRight className="w-6 h-6" />
        </Link>
      </div>
    </section>
  )
}
