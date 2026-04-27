import { Star } from 'lucide-react'

const TESTIMONIALS = [
  {
    name: 'Sarah Mitchell',
    role: 'Owner of Buddy — Golden Retriever',
    rating: 5,
    text: "La Mela Verde completely transformed Buddy's grooming experience. He used to tremble at the sight of scissors but now practically pulls me through the door. The team are incredibly patient and professional.",
    avatar: 'SM',
    color: 'from-lime-400 to-green-500',
  },
  {
    name: 'Marco Rossi',
    role: 'Owner of Luna — Border Collie',
    rating: 5,
    text: 'The training workshop was a game-changer for us. Luna is so much calmer and responsive on walks now. I completed the 6-session package and the transformation is remarkable. Cannot recommend highly enough!',
    avatar: 'MR',
    color: 'from-green-400 to-teal-500',
  },
  {
    name: 'Emma Thompson',
    role: 'Owner of Pip — Toy Poodle',
    rating: 5,
    text: 'Pip always comes home looking like a show dog. The attention to detail in the grooming is impeccable, and the online booking system makes scheduling so easy. Our go-to groomer for the past two years.',
    avatar: 'ET',
    color: 'from-emerald-400 to-green-600',
  },
]

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-3 py-1 bg-lime-100 text-lime-700 text-xs font-semibold rounded-full uppercase tracking-wider mb-4">
            Client Stories
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4">
            Happy Dogs, Happy Owners
          </h2>
          <div className="flex justify-center items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-2 text-gray-500 text-sm font-medium">4.9 from 200+ reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
                >
                  {t.avatar}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                  <div className="text-gray-400 text-xs">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
