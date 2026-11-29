import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router'
import apiClient from '../Hooks/Axios'
import {
  Bus,
  Route as RouteIcon,
  Clock,
  ArrowRight,
  MapPin,
  User,
  Navigation,
  Search,
  Users,
  Radio,
  RotateCw,
} from 'lucide-react'
import { Card } from '@/Components/ui/card'
import { Badge } from '@/Components/ui/badge'
import { Input } from '@/Components/ui/input'
import { Button } from '@/Components/ui/button'

export default function BusesPage() {
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchBuses = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/api/v1/buses')
      setBuses(res.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load campus buses')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBuses()
  }, [fetchBuses])

  const filteredBuses = buses.filter((bus) => {
    if (statusFilter === 'on_trip' && bus.tripStatus !== 'on_trip') return false
    if (statusFilter === 'active' && bus.status !== 'active') return false
    if (statusFilter === 'maintenance' && bus.status !== 'maintenance') return false

    const q = searchQuery.trim().toLowerCase()
    if (!q) return true

    return (
      bus.busNumber?.toLowerCase().includes(q) ||
      bus.name?.toLowerCase().includes(q) ||
      bus.licensePlate?.toLowerCase().includes(q) ||
      bus.assignedDriver?.name?.toLowerCase().includes(q) ||
      bus.assignedRoute?.routeName?.toLowerCase().includes(q) ||
      bus.assignedRoute?.startPoint?.toLowerCase().includes(q) ||
      bus.assignedRoute?.endPoint?.toLowerCase().includes(q) ||
      bus.assignedRoute?.stops?.some((s) => s.toLowerCase().includes(q))
    )
  })

  const activeCount = buses.filter((b) => b.status === 'active').length
  const onTripCount = buses.filter((b) => b.tripStatus === 'on_trip').length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
            <Bus className="h-3.5 w-3.5" />
            Campus Transit Fleet
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            All Campus Buses &amp; Assigned Routes
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse all buses added by the transportation manager, including assigned drivers, routes, stops, and live trip status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs">
            Total: <strong className="text-slate-950 font-black">{buses.length}</strong>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            Active: <strong className="font-black">{activeCount}</strong>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-semibold text-blue-800">
            On Trip: <strong className="font-black">{onTripCount}</strong>
          </div>
          <Link to="/live-map">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
              <Radio className="h-3.5 w-3.5 mr-1.5 animate-pulse" />
              Live Map
            </Button>
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <Card className="p-4 border-slate-200/90 shadow-sm bg-white">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by bus number, name, plate, driver, route, or stop..."
              className="pl-9 bg-slate-50/70 border-slate-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Buses' },
              { id: 'active', label: 'Active' },
              { id: 'on_trip', label: 'On Trip' },
              { id: 'maintenance', label: 'Maintenance' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Content */}
      {loading ? (
        <Card className="p-16 text-center text-slate-500 border-slate-200 bg-white">
          <RotateCw className="h-7 w-7 animate-spin mx-auto text-blue-600 mb-2" />
          <p className="text-sm font-medium">Loading campus buses...</p>
        </Card>
      ) : error ? (
        <Card className="p-12 text-center border-rose-200 bg-rose-50/50">
          <p className="text-sm font-bold text-rose-700">{error}</p>
          <Button onClick={fetchBuses} variant="outline" size="sm" className="mt-3">
            Try Again
          </Button>
        </Card>
      ) : filteredBuses.length === 0 ? (
        <Card className="p-12 text-center border-slate-200/90 shadow-sm bg-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Bus className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900">No buses found</h3>
          <p className="mt-1 text-sm text-slate-500">
            No buses match your search or filter criteria.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBuses.map((bus) => {
            const isOnTrip = bus.tripStatus === 'on_trip'
            return (
              <Card
                key={bus._id || bus.id}
                className="p-5 flex flex-col justify-between border-slate-200/90 shadow-sm hover:shadow-md transition-all bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Bus className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                            #{bus.busNumber}
                          </span>
                          <Badge
                            variant={bus.status === 'active' ? 'softGreen' : 'secondary'}
                            className="text-[10px] px-2 py-0.5 capitalize"
                          >
                            {bus.status}
                          </Badge>
                          {isOnTrip && (
                            <Badge variant="softBlue" className="text-[10px] px-2 py-0.5">
                              On Trip
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-950 truncate mt-0.5">
                          {bus.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700">
                      {bus.licensePlate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {bus.capacity} seats
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {bus.assignedDriver?.name || 'Unassigned'}
                    </span>
                  </div>

                  {/* Route Box */}
                  {bus.assignedRoute ? (
                    <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        <RouteIcon className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">{bus.assignedRoute.routeName}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="truncate font-medium">{bus.assignedRoute.startPoint}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                        <span className="truncate font-medium">{bus.assignedRoute.endPoint}</span>
                      </div>

                      {bus.assignedRoute.stops?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {bus.assignedRoute.stops.map((stop, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              <MapPin className="h-2.5 w-2.5 text-slate-400" />
                              {stop}
                            </span>
                          ))}
                        </div>
                      )}

                      {bus.assignedRoute.scheduleTimes?.length > 0 && (
                        <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
                          <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                          <div className="flex flex-wrap gap-1">
                            {bus.assignedRoute.scheduleTimes.map((t, idx) => (
                              <span
                                key={idx}
                                className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-700"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl bg-slate-50/70 border border-dashed border-slate-200 p-3.5 text-xs text-slate-400 italic">
                      Route not assigned yet
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    {isOnTrip ? 'Live GPS active' : 'Ready at terminal'}
                  </span>
                  <Link
                    to="/live-map"
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <Navigation className="h-3 w-3" />
                    Track on Map
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
