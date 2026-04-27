const STATS = [
  { value: '500+', label: 'Happy Dogs Groomed' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '6 yrs', label: 'In Business' },
  { value: '100%', label: 'Satisfaction Guarantee' },
]

export default function StatsSection() {
  return (
    <section className="bg-white py-12">
      <div className="max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-green-700 mb-1">{value}</div>
              <div className="text-sm text-gray-500 font-medium">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
