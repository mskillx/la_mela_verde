import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  LogOut,
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  Trash2,
  Filter,
  RefreshCw,
  PawPrint,
  ChevronDown,
  Scissors,
} from 'lucide-react'
import api from '../api/client'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_STYLES = {
  pending: 'bg-amber-50  text-amber-700  border-amber-200',
  confirmed: 'bg-blue-50   text-blue-700   border-blue-200',
  completed: 'bg-green-50  text-green-700  border-green-200',
  cancelled: 'bg-red-50    text-red-600    border-red-200',
}

const STATUS_OPTIONS = ['pending', 'confirmed', 'completed', 'cancelled']

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ title, value, icon, gradient }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
      <div
        className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-sm`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-3xl font-extrabold text-gray-900 leading-tight">{value ?? '–'}</p>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold border ${STATUS_STYLES[status] ?? ''}`}
    >
      {capitalize(status)}
    </span>
  )
}

function AppointmentRow({ apt, onStatusChange, onDelete }) {
  const dt = new Date(apt.appointment_datetime)
  return (
    <tr className="hover:bg-gray-50/70 transition-colors group">
      <td className="px-5 py-4 whitespace-nowrap">
        <p className="text-sm font-semibold text-gray-900">{format(dt, 'dd MMM yyyy')}</p>
        <p className="text-xs text-gray-400 mt-0.5">{format(dt, 'HH:mm')}</p>
      </td>
      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-gray-900">{apt.owner_name}</p>
        <p className="text-xs text-gray-400 truncate max-w-[180px]">{apt.owner_email}</p>
      </td>
      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-gray-900">🐶 {apt.dog_name}</p>
        {apt.service && (
          <p className="text-xs text-green-600 font-medium mt-0.5">
            {apt.service.emoji} {apt.service.name}
          </p>
        )}
        {apt.notes && (
          <p className="text-xs text-gray-400 truncate max-w-[160px] mt-0.5" title={apt.notes}>
            {apt.notes}
          </p>
        )}
      </td>
      <td className="px-5 py-4 whitespace-nowrap">
        <p className="text-sm text-gray-600">{apt.owner_phone}</p>
      </td>
      <td className="px-5 py-4">
        <div className="relative inline-block">
          <select
            value={apt.status}
            onChange={(e) => onStatusChange(apt.id, e.target.value)}
            className={`appearance-none pl-2.5 pr-7 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-400 ${STATUS_STYLES[apt.status]}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {capitalize(s)}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3 h-3 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </td>
      <td className="px-5 py-4">
        <button
          onClick={() => onDelete(apt.id, apt.dog_name, apt.owner_name)}
          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          title="Delete appointment"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ date: '', customer: '', dog_name: '', status: '' })

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/appointments/stats/dashboard')
      setStats(data)
    } catch {
      // Non-blocking — stats failure shouldn't crash the page
    }
  }, [])

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
      const { data } = await api.get('/appointments/', { params })
      setAppointments(data)
    } catch {
      toast.error('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])
  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/appointments/${id}`, { status: newStatus })
      toast.success('Status updated')
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)))
      fetchStats()
    } catch {
      toast.error('Failed to update status')
    }
  }

  const handleDelete = async (id, dogName, ownerName) => {
    if (
      !window.confirm(`Delete ${dogName}'s appointment for ${ownerName}?\nThis cannot be undone.`)
    )
      return
    try {
      await api.delete(`/appointments/${id}`)
      toast.success('Appointment deleted')
      setAppointments((prev) => prev.filter((a) => a.id !== id))
      fetchStats()
    } catch {
      toast.error('Failed to delete appointment')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    navigate('/admin/login')
  }

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }))
  const clearFilters = () => setFilters({ date: '', customer: '', dog_name: '', status: '' })
  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Top nav ── */}
      <header className="bg-green-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-lime-400 rounded-lg flex items-center justify-center text-lg leading-none">
            🐾
          </div>
          <div>
            <p className="font-bold text-base leading-tight">La Mela Verde</p>
            <p className="text-green-400 text-xs">Admin Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/services"
            className="flex items-center gap-2 px-3 py-2 bg-green-800 hover:bg-green-700 rounded-xl transition text-sm font-medium"
          >
            <Scissors className="w-4 h-4" />
            <span className="hidden sm:inline">Services</span>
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
        {/* ── Stats cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard
            title="Today's Bookings"
            value={stats?.today}
            icon={<Calendar className="w-5 h-5" />}
            gradient="from-green-500 to-emerald-600"
          />
          <StatCard
            title="Upcoming"
            value={stats?.upcoming}
            icon={<Clock className="w-5 h-5" />}
            gradient="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Completed"
            value={stats?.completed}
            icon={<CheckCircle2 className="w-5 h-5" />}
            gradient="from-lime-500 to-green-600"
          />
          <StatCard
            title="Total Bookings"
            value={stats?.total}
            icon={<Users className="w-5 h-5" />}
            gradient="from-purple-500 to-violet-600"
          />
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-gray-700 font-semibold text-sm">
              <Filter className="w-4 h-4 text-green-600" />
              Filter Appointments
            </div>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition"
              >
                <RefreshCw className="w-3 h-3" />
                Clear filters
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilter('date', e.target.value)}
              className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <input
              type="text"
              placeholder="Customer name…"
              value={filters.customer}
              onChange={(e) => setFilter('customer', e.target.value)}
              className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <input
              type="text"
              placeholder="Dog name…"
              value={filters.dog_name}
              onChange={(e) => setFilter('dog_name', e.target.value)}
              className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            />
            <select
              value={filters.status}
              onChange={(e) => setFilter('status', e.target.value)}
              className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition bg-white"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {capitalize(s)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Appointments table ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 text-sm">
              Appointments
              {!loading && (
                <span className="ml-2 text-gray-400 font-normal">({appointments.length})</span>
              )}
            </h2>
            <button
              onClick={() => {
                fetchAppointments()
                fetchStats()
              }}
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-gray-400 text-sm">Loading appointments…</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="py-20 text-center">
              <PawPrint className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No appointments found</p>
              <p className="text-gray-300 text-sm mt-1">
                {hasFilters ? 'Try adjusting your filters.' : 'Bookings will appear here.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Date & Time', 'Owner', 'Dog', 'Phone', 'Status', ''].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {appointments.map((apt) => (
                    <AppointmentRow
                      key={apt.id}
                      apt={apt}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDelete}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
