import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

const PACKAGES = [
  { sessions: 'Single Session', price: '€45', desc: 'Great for a quick consultation' },
  { sessions: '3-Session Bundle', price: '€120', desc: 'Save €15 on three sessions' },
  { sessions: '6-Session Programme', price: '€225', desc: 'Full training transformation' },
]

const FEATURES = [
  'Basic obedience: sit, stay, come, heel',
  'Leash walking & recall training',
  'Socialisation & confidence building',
  'Puppy foundation programme',
  'Behavioural problem solving',
  'Take-home training materials included',
]

export default function WorkshopSection() {
  return (
    <section id="workshop" className="py-24 bg-green-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-lime-400/10 via-transparent to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="inline-block px-3 py-1 bg-lime-400/20 text-lime-300 text-xs font-semibold rounded-full uppercase tracking-wider mb-6">
              Dog Training
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
              Expert Handling & <br />
              <span className="text-lime-400">Training Workshops</span>
            </h2>
            <p className="text-green-200 text-lg leading-relaxed mb-8">
              Our one-on-one workshops are designed to strengthen the bond between you and your dog.
              Learn positive reinforcement techniques, master leash handling, and tackle behavioural
              challenges — all guided by our certified trainers.
            </p>
            <ul className="space-y-3 mb-10">
              {FEATURES.map((item) => (
                <li key={item} className="flex items-center gap-3 text-green-200 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-lime-400 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-8 py-4 bg-lime-400 hover:bg-lime-300 text-green-900 font-bold rounded-2xl transition-all duration-200 hover:-translate-y-0.5 shadow-lg"
            >
              Book a Workshop Session
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="relative">
            <div className="bg-green-800/60 border border-green-700 rounded-3xl p-8 backdrop-blur">
              <div className="text-6xl text-center mb-6">🎓</div>
              <h3 className="text-white font-bold text-xl text-center mb-6">Workshop Packages</h3>
              <div className="space-y-4">
                {PACKAGES.map((pkg) => (
                  <div
                    key={pkg.sessions}
                    className="flex items-center justify-between bg-green-900/60 rounded-xl px-4 py-3"
                  >
                    <div>
                      <div className="text-white font-semibold text-sm">{pkg.sessions}</div>
                      <div className="text-green-400 text-xs">{pkg.desc}</div>
                    </div>
                    <div className="text-lime-400 font-bold text-lg">{pkg.price}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -top-4 -right-4 bg-lime-400 text-green-900 rounded-2xl px-4 py-2 font-bold text-sm shadow-xl">
              💯 Certified Trainers
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
