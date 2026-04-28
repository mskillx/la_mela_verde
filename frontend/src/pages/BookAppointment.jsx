import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns'
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Calendar,
  Clock,
  PawPrint,
  Scissors,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../api/client'
import { getServices } from '../api/services'

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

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

function StepIndicator({ step }) {
  const steps = [
    { n: 1, label: 'Service' },
    { n: 2, label: 'Date' },
    { n: 3, label: 'Time' },
    { n: 4, label: 'Details' },
  ]
  return (
    <div className="flex items-center justify-center gap-2 mb-10">
      {steps.map((s, idx) => (
        <div key={s.n} className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step >= s.n ? 'bg-green-700 text-white' : 'bg-gray-100 text-gray-400'
              }`}
            >
              {step > s.n ? <CheckCircle2 className="w-5 h-5" /> : s.n}
            </div>
            <span
              className={`text-sm font-medium hidden sm:block ${step >= s.n ? 'text-green-700' : 'text-gray-400'}`}
            >
              {s.label}
            </span>
          </div>
          {idx < steps.length - 1 && (
            <div className={`h-px w-8 mx-1 ${step > s.n ? 'bg-green-500' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function BookAppointment() {
  const [step, setStep] = useState(1)
  const [services, setServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [selectedService, setSelectedService] = useState(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [slots, setSlots] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [booked, setBooked] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  // Fetch services on mount
  useEffect(() => {
    getServices()
      .then(({ data }) => setServices(data))
      .catch(() => toast.error('Could not load services. Please refresh.'))
      .finally(() => setLoadingServices(false))
  }, [])

  // ── Calendar helpers ──
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const calStart = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 })
  const calEnd = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 })
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd })

  const handleServiceSelect = (service) => {
    setSelectedService(service)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSlots([])
    setStep(2)
  }

  const handleDateClick = async (date) => {
    if (date < today) return
    setSelectedDate(date)
    setSelectedSlot(null)
    setLoadingSlots(true)
    try {
      const params = new URLSearchParams({ date: format(date, 'yyyy-MM-dd') })
      if (selectedService) params.append('service_id', selectedService.id)
      const { data } = await api.get(`/appointments/available-slots?${params}`)
      setSlots(data)
      setStep(3)
    } catch {
      toast.error('Could not load available slots. Please try again.')
    } finally {
      setLoadingSlots(false)
    }
  }

  const handleSlotClick = (slot) => {
    if (!slot.available) return
    setSelectedSlot(slot)
    setStep(4)
  }

  const onSubmit = async (data) => {
    if (!selectedSlot) return
    setSubmitting(true)
    try {
      const { data: appointment } = await api.post('/appointments/', {
        ...data,
        appointment_datetime: selectedSlot.datetime,
        service_id: selectedService?.id ?? null,
      })
      setBooked(appointment)
      setStep(5)
    } catch (err) {
      const detail = err.response?.data?.detail
      toast.error(typeof detail === 'string' ? detail : 'Booking failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetAll = () => {
    setStep(1)
    setSelectedService(null)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSlots([])
    setBooked(null)
    setCurrentMonth(new Date())
    reset()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-lime-100 text-lime-700 text-xs font-semibold rounded-full uppercase tracking-wider mb-4">
            <PawPrint className="w-3.5 h-3.5" />
            Online Booking
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-green-900 mb-2">
            Book an Appointment
          </h1>
          <p className="text-gray-500">
            Pick a service, choose a date and time, then fill in your details.
          </p>
        </div>

        {step < 5 && <StepIndicator step={step} />}

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fade-in">
          {/* ── Step 1: Service selection ── */}
          {step === 1 && (
            <div>
              <h2 className="font-bold text-gray-900 text-lg mb-5 flex items-center gap-2">
                <Scissors className="w-5 h-5 text-green-600" />
                Choose a service
              </h2>
              {loadingServices ? (
                <div className="flex items-center justify-center gap-2 py-12 text-green-600 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading services…
                </div>
              ) : services.length === 0 ? (
                <p className="text-gray-400 text-center py-8">
                  No services available right now. Please call us to book.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {services.map((svc) => {
                    const gradient = COLOR_GRADIENT[svc.color_scheme] ?? COLOR_GRADIENT.green
                    const accent = COLOR_ACCENT[svc.color_scheme] ?? COLOR_ACCENT.green
                    return (
                      <button
                        key={svc.id}
                        onClick={() => handleServiceSelect(svc)}
                        className={`relative text-left bg-gradient-to-br ${gradient} border-2 rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                          svc.is_featured
                            ? 'border-green-400'
                            : 'border-white hover:border-green-300'
                        }`}
                      >
                        {svc.is_featured && (
                          <div className="absolute -top-2.5 left-4 px-2 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
                            Most Popular
                          </div>
                        )}
                        <div
                          className={`inline-flex items-center justify-center w-10 h-10 ${accent} rounded-xl text-xl mb-2`}
                        >
                          {svc.emoji || '🐾'}
                        </div>
                        <p className="font-bold text-gray-900 text-sm">{svc.name}</p>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {svc.duration_minutes} min
                          </span>
                          {svc.price != null && (
                            <span className="text-xs font-bold text-green-700">
                              From €{parseFloat(svc.price).toFixed(0)}
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Step 2: Date picker ── */}
          {step === 2 && (
            <div>
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-5 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back to services
              </button>

              {selectedService && (
                <div className="flex items-center gap-3 mb-5 p-3 bg-green-50 rounded-xl">
                  <span className="text-xl">{selectedService.emoji || '🐾'}</span>
                  <div>
                    <p className="text-green-900 font-semibold text-sm">{selectedService.name}</p>
                    <p className="text-green-600 text-xs">{selectedService.duration_minutes} min</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  disabled={
                    currentMonth.getFullYear() === today.getFullYear() &&
                    currentMonth.getMonth() === today.getMonth()
                  }
                  className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-gray-900 text-lg">
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 mb-2">
                {DAYS_OF_WEEK.map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calDays.map((day) => {
                  const isPast = day < today
                  const isCurrentMonth = isSameMonth(day, currentMonth)
                  const isSelected = selectedDate && isSameDay(day, selectedDate)
                  const isToday = isSameDay(day, today)

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => handleDateClick(day)}
                      disabled={isPast || !isCurrentMonth || loadingSlots}
                      className={`
                        aspect-square rounded-xl text-sm font-medium transition-all flex items-center justify-center
                        ${!isCurrentMonth ? 'text-gray-200 cursor-default' : ''}
                        ${isCurrentMonth && !isPast ? 'hover:bg-lime-50 hover:text-green-700 cursor-pointer' : ''}
                        ${isPast && isCurrentMonth ? 'text-gray-300 cursor-not-allowed' : ''}
                        ${isSelected ? 'bg-green-700 !text-white hover:bg-green-700' : ''}
                        ${isToday && !isSelected ? 'border-2 border-lime-400 text-green-700 font-bold' : ''}
                        ${isCurrentMonth && !isPast && !isSelected ? 'text-gray-700' : ''}
                      `}
                    >
                      {format(day, 'd')}
                    </button>
                  )
                })}
              </div>

              {loadingSlots && (
                <div className="flex items-center justify-center gap-2 mt-6 text-green-600 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading available slots…
                </div>
              )}

              <p className="text-center text-xs text-gray-400 mt-6">
                Appointments available Monday – Saturday, 09:00 – 18:00
              </p>
            </div>
          )}

          {/* ── Step 3: Time slots ── */}
          {step === 3 && (
            <div>
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-6 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back to calendar
              </button>

              <div className="flex items-center gap-2 mb-2 p-3 bg-green-50 rounded-xl">
                <Calendar className="w-4 h-4 text-green-600" />
                <span className="text-green-800 text-sm font-medium">
                  {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : ''}
                </span>
              </div>
              {selectedService && (
                <div className="flex items-center gap-2 mb-6 p-3 bg-lime-50 rounded-xl text-xs text-lime-700 font-medium">
                  <span>{selectedService.emoji || '🐾'}</span>
                  <span>
                    {selectedService.name} · {selectedService.duration_minutes} min
                  </span>
                </div>
              )}

              <h2 className="font-bold text-gray-900 text-lg mb-4">Select a time slot</h2>

              {slots.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No slots available for this date.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {slots.map((slot) => (
                    <button
                      key={slot.datetime}
                      onClick={() => handleSlotClick(slot)}
                      disabled={!slot.available}
                      className={`
                        py-3 px-4 rounded-xl text-sm font-semibold border transition-all
                        ${
                          slot.available
                            ? 'border-green-200 text-green-800 bg-green-50 hover:bg-green-700 hover:text-white hover:border-green-700 cursor-pointer'
                            : 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed line-through'
                        }
                      `}
                    >
                      <Clock className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                      {slot.label}
                    </button>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-400 mt-6 text-center">
                Crossed-out slots are already booked.
              </p>
            </div>
          )}

          {/* ── Step 4: Contact form ── */}
          {step === 4 && (
            <div>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-6 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Change time
              </button>

              {/* Selected summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                {selectedService && (
                  <div className="flex items-center gap-2 p-3 bg-lime-50 rounded-xl text-sm sm:col-span-1">
                    <span className="text-lg">{selectedService.emoji || '🐾'}</span>
                    <span className="text-lime-800 font-medium text-xs leading-tight">
                      {selectedService.name}
                    </span>
                  </div>
                )}
                <div
                  className={`flex items-center gap-2 p-3 bg-green-50 rounded-xl text-sm ${selectedService ? '' : 'sm:col-span-2'}`}
                >
                  <Calendar className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <span className="text-green-800 font-medium">
                    {selectedDate ? format(selectedDate, 'EEE, MMM d, yyyy') : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-lime-50 rounded-xl text-sm">
                  <Clock className="w-4 h-4 text-lime-600 flex-shrink-0" />
                  <span className="text-lime-800 font-medium">{selectedSlot?.label}</span>
                </div>
              </div>

              <h2 className="font-bold text-gray-900 text-lg mb-6">Your details</h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Owner Full Name *
                    </label>
                    <input
                      {...register('owner_name', { required: 'Name is required' })}
                      placeholder="e.g. Sarah Mitchell"
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${errors.owner_name ? 'border-red-300' : 'border-gray-200'}`}
                    />
                    {errors.owner_name && (
                      <p className="text-red-500 text-xs mt-1">{errors.owner_name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dog's Name *
                    </label>
                    <input
                      {...register('dog_name', { required: "Dog's name is required" })}
                      placeholder="e.g. Buddy"
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${errors.dog_name ? 'border-red-300' : 'border-gray-200'}`}
                    />
                    {errors.dog_name && (
                      <p className="text-red-500 text-xs mt-1">{errors.dog_name.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    {...register('owner_email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Invalid email address',
                      },
                    })}
                    type="email"
                    placeholder="sarah@example.com"
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${errors.owner_email ? 'border-red-300' : 'border-gray-200'}`}
                  />
                  {errors.owner_email && (
                    <p className="text-red-500 text-xs mt-1">{errors.owner_email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cell Number *
                  </label>
                  <input
                    {...register('owner_phone', { required: 'Phone number is required' })}
                    type="tel"
                    placeholder="+39 333 123 4567"
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition ${errors.owner_phone ? 'border-red-300' : 'border-gray-200'}`}
                  />
                  {errors.owner_phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.owner_phone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (optional)
                  </label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    placeholder="Any special requests, breed, coat condition, health concerns…"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Booking…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Confirm Booking
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ── Step 5: Success ── */}
          {step === 5 && booked && (
            <div className="text-center animate-slide-up">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-extrabold text-green-900 mb-2">Booking Confirmed!</h2>
              <p className="text-gray-500 text-sm mb-8">
                We look forward to seeing {booked.dog_name} soon. A confirmation will be sent to{' '}
                <strong>{booked.owner_email}</strong>.
              </p>

              <div className="bg-green-50 border border-green-100 rounded-2xl p-5 text-left space-y-3 mb-8">
                {[
                  { label: 'Service', value: booked.service?.name ?? '—' },
                  { label: 'Owner', value: booked.owner_name },
                  { label: 'Dog', value: booked.dog_name },
                  {
                    label: 'Date',
                    value: format(new Date(booked.appointment_datetime), 'EEEE, MMMM d, yyyy'),
                  },
                  { label: 'Time', value: format(new Date(booked.appointment_datetime), 'HH:mm') },
                  {
                    label: 'Duration',
                    value: booked.service ? `${booked.service.duration_minutes} min` : '—',
                  },
                  { label: 'Status', value: 'Pending confirmation' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-semibold text-gray-800">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={resetAll}
                  className="flex-1 py-3 px-6 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-xl transition"
                >
                  Book Another
                </button>
                <Link
                  to="/"
                  className="flex-1 py-3 px-6 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition text-center"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
