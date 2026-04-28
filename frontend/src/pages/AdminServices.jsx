import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  PawPrint,
  RefreshCw,
  LayoutDashboard,
  Clock,
  Star,
  EyeOff,
} from 'lucide-react'
import { getAllServicesAdmin, createService, updateService, deleteService } from '../api/services'

const COLOR_SCHEMES = [
  { value: 'blue', label: 'Blue', preview: 'bg-blue-100' },
  { value: 'purple', label: 'Purple', preview: 'bg-purple-100' },
  { value: 'amber', label: 'Amber', preview: 'bg-amber-100' },
  { value: 'rose', label: 'Rose', preview: 'bg-rose-100' },
  { value: 'green', label: 'Green', preview: 'bg-green-100' },
  { value: 'indigo', label: 'Indigo', preview: 'bg-indigo-100' },
]

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  duration_minutes: 60,
  emoji: '',
  color_scheme: 'green',
  is_featured: false,
  is_active: true,
  sort_order: 0,
}

function ServiceModal({ service, onClose, onSaved }) {
  const [form, setForm] = useState(
    service
      ? {
          ...service,
          price: service.price != null ? String(service.price) : '',
        }
      : { ...EMPTY_FORM }
  )
  const [saving, setSaving] = useState(false)

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }
    if (!form.duration_minutes || form.duration_minutes <= 0) {
      toast.error('Duration must be greater than 0')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        price: form.price !== '' ? parseFloat(form.price) : null,
        duration_minutes: parseInt(form.duration_minutes, 10),
        sort_order: parseInt(form.sort_order, 10) || 0,
      }
      if (service) {
        await updateService(service.id, payload)
        toast.success('Service updated')
      } else {
        await createService(payload)
        toast.success('Service created')
      }
      onSaved()
    } catch (err) {
      const detail = err.response?.data?.detail
      toast.error(typeof detail === 'string' ? detail : 'Failed to save service')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">
            {service ? 'Edit Service' : 'New Service'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name + Emoji */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Full Grooming"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
              <input
                value={form.emoji}
                onChange={(e) => set('emoji', e.target.value)}
                placeholder="✂️"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-center text-xl"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              placeholder="Short description of the service…"
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />
          </div>

          {/* Price + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (€)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="25.00"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (min) *
              </label>
              <input
                type="number"
                min="1"
                value={form.duration_minutes}
                onChange={(e) => set('duration_minutes', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Color scheme */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Color Scheme</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_SCHEMES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => set('color_scheme', c.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    form.color_scheme === c.value
                      ? 'border-green-500 ring-2 ring-green-300 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${c.preview}`} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
            <input
              type="number"
              min="0"
              value={form.sort_order}
              onChange={(e) => set('sort_order', e.target.value)}
              className="w-32 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Toggles */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => set('is_featured', e.target.checked)}
                className="w-4 h-4 accent-green-600"
              />
              <span className="text-sm text-gray-700">Featured (Most Popular)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set('is_active', e.target.checked)}
                className="w-4 h-4 accent-green-600"
              />
              <span className="text-sm text-gray-700">Active (visible on site)</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 text-gray-600 font-medium rounded-xl hover:bg-gray-50 transition text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-xl transition text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {service ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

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

function ServiceCard({ service, onEdit, onDelete }) {
  const gradient = COLOR_GRADIENT[service.color_scheme] ?? COLOR_GRADIENT.green
  const accent = COLOR_ACCENT[service.color_scheme] ?? COLOR_ACCENT.green

  return (
    <div
      className={`relative bg-gradient-to-br ${gradient} border border-white rounded-2xl p-5 shadow-sm ${
        service.is_featured ? 'ring-2 ring-green-500 ring-offset-1' : ''
      } ${!service.is_active ? 'opacity-50' : ''}`}
    >
      {service.is_featured && (
        <div className="absolute -top-3 left-5 px-2.5 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
          <Star className="w-3 h-3" /> Featured
        </div>
      )}
      {!service.is_active && (
        <div className="absolute top-3 right-3">
          <EyeOff className="w-4 h-4 text-gray-400" />
        </div>
      )}
      <div
        className={`inline-flex items-center justify-center w-11 h-11 ${accent} rounded-xl text-2xl mb-3`}
      >
        {service.emoji || '🐾'}
      </div>
      <h3 className="font-bold text-gray-900 text-sm mb-1">{service.name}</h3>
      {service.description && (
        <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
          {service.description}
        </p>
      )}
      <div className="flex items-center justify-between text-xs mb-4">
        <span className="flex items-center gap-1 text-gray-400">
          <Clock className="w-3 h-3" /> {service.duration_minutes} min
        </span>
        <span className="font-bold text-green-700">
          {service.price != null ? `€${parseFloat(service.price).toFixed(2)}` : '—'}
        </span>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onEdit(service)}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-medium border border-gray-200 rounded-xl hover:bg-white transition text-gray-600"
        >
          <Pencil className="w-3 h-3" /> Edit
        </button>
        <button
          onClick={() => onDelete(service)}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-medium border border-red-100 rounded-xl hover:bg-red-50 text-red-500 transition"
        >
          <Trash2 className="w-3 h-3" /> Delete
        </button>
      </div>
    </div>
  )
}

export default function AdminServices() {
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'create' | service object

  const fetchServices = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await getAllServicesAdmin()
      setServices(data)
    } catch {
      toast.error('Failed to load services')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchServices()
  }, [fetchServices])

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete "${service.name}"? This cannot be undone.`)) return
    try {
      await deleteService(service.id)
      toast.success('Service deleted')
      setServices((prev) => prev.filter((s) => s.id !== service.id))
    } catch {
      toast.error('Failed to delete service')
    }
  }

  const handleSaved = () => {
    setModal(null)
    fetchServices()
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-green-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-lime-400 rounded-lg flex items-center justify-center text-lg leading-none">
            🐾
          </div>
          <div>
            <p className="font-bold text-base leading-tight">La Mela Verde</p>
            <p className="text-green-400 text-xs">Services Management</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2 px-3 py-2 bg-green-800 hover:bg-green-700 rounded-xl transition text-sm font-medium"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 bg-green-800 hover:bg-green-700 rounded-xl transition text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Services</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Manage your grooming and training services.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchServices}
              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setModal('create')}
              className="flex items-center gap-2 px-4 py-2.5 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-xl transition text-sm"
            >
              <Plus className="w-4 h-4" /> New Service
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-gray-400 text-sm">Loading services…</p>
          </div>
        ) : services.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
            <PawPrint className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No services yet</p>
            <p className="text-gray-300 text-sm mt-1">Click "New Service" to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((svc) => (
              <ServiceCard
                key={svc.id}
                service={svc}
                onEdit={(s) => setModal(s)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {modal && (
        <ServiceModal
          service={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
