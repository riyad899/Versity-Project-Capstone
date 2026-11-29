import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router'
import apiClient from '../Hooks/Axios'
import {
  Route as RouteIcon,
  Clock,
  ArrowRight,
  MapPin,
  Search,
  Radio,
  RotateCw,
  Map as MapIcon,
} from 'lucide-react'
import { Card } from '@/Components/ui/card'
import { Badge } from '@/Components/ui/badge'
import { Input } from '@/Components/ui/input'
import { Button } from '@/Components/ui/button'
import GoogleMapView from '@/Components/Map/GoogleMapView'

export default function RoutesPage() {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [previewRouteId, setPreviewRouteId] = useState(null)

  const fetchRoutes = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/api/v1/routes')
      setRoutes(res.data?.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load campus routes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRoutes()
  }, [fetchRoutes])

  const filteredRoutes = routes.filter((route) => {
    if (statusFilter === 'active' && route.status !== 'active') return false
    if (statusFilter === 'inactive' && route.status !== 'inactive') return false

    const q = searchQuery.trim().toLowerCase()
    if (!q) return true

    return (
      route.routeName?.toLowerCase().includes(q) ||
      route.startPoint?.toLowerCase().includes(q) ||
      route.endPoint?.toLowerCase().includes(q) ||
      route.stops?.some((s) => s.toLowerCase().includes(q))
    )
  })

  const activeCount = routes.filter((r) => r.status === 'active').length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700">
            <RouteIcon className="h-3.5 w-3.5" />
            Campus Route Network
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            Campus Routes, Stops &amp; Schedules
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore all configured origin-to-destination campus shuttle routes, intermediate stops, departure times, and map pathways.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs">
            Total Routes: <strong className="text-slate-950 font-black">{routes.length}</strong>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            Active: <strong className="font-black">{activeCount}</strong>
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
              placeholder="Search by route name, origin, destination, or stop..."
              className="pl-9 bg-slate-50/70 border-slate-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Routes' },
              { id: 'active', label: 'Active' },
              { id: 'inactive', label: 'Inactive' },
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
          <p className="text-sm font-medium">Loading campus routes...</p>
        </Card>
      ) : error ? (
        <Card className="p-12 text-center border-rose-200 bg-rose-50/50">
          <p className="text-sm font-bold text-rose-700">{error}</p>
          <Button onClick={fetchRoutes} variant="outline" size="sm" className="mt-3">
            Try Again
          </Button>
        </Card>
      ) : filteredRoutes.length === 0 ? (
        <Card className="p-12 text-center border-slate-200/90 shadow-sm bg-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <RouteIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900">No routes found</h3>
          <p className="mt-1 text-sm text-slate-500">
            No routes match your search or filter criteria.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredRoutes.map((route) => {
            const routeId = route._id || route.id
            const isPreviewing = previewRouteId === routeId
            const hasCoords =
              route.startCoordinates?.lat != null && route.endCoordinates?.lat != null

            return (
              <Card
                key={routeId}
                className="p-5 flex flex-col justify-between border-slate-200/90 shadow-sm hover:shadow-md transition-all bg-white space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <RouteIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-slate-950 truncate">
                            {route.routeName}
                          </h3>
                          <Badge
                            variant={route.status === 'active' ? 'softGreen' : 'secondary'}
                            className="text-[10px] px-2 py-0.5 capitalize"
                          >
                            {route.status || 'active'}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {route.stops?.length || 0} intermediate stops
                        </span>
                      </div>
                    </div>

                    {hasCoords && (
                      <Button
                        type="button"
                        size="sm"
                        variant={isPreviewing ? 'default' : 'outline'}
                        onClick={() => setPreviewRouteId(isPreviewing ? null : routeId)}
                        className="h-7 px-2.5 text-[11px] font-bold shrink-0"
                      >
                        <MapIcon className="h-3 w-3 mr-1" />
                        {isPreviewing ? 'Hide Map' : 'View Map'}
                      </Button>
                    )}
                  </div>

                  {/* Origin -> Destination */}
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-emerald-600 block">
                        Origin (A)
                      </span>
                      <span className="font-bold text-slate-900 truncate block">
                        {route.startPoint}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0 text-right">
                      <span className="text-[10px] font-bold uppercase text-purple-600 block">
                        Destination (B)
                      </span>
                      <span className="font-bold text-slate-900 truncate block">
                        {route.endPoint}
                      </span>
                    </div>
                  </div>

                  {/* Stops */}
                  {route.stops?.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Stops Along Route
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {route.stops.map((stop, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700"
                          >
                            <MapPin className="h-3 w-3 text-amber-500" />
                            #{idx + 1} {stop}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Schedules */}
                  {route.scheduleTimes?.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <div className="flex flex-wrap gap-1.5">
                        {route.scheduleTimes.map((t, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-blue-50 border border-blue-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Optional Inline Map Preview */}
                  {isPreviewing && hasCoords && (
                    <div className="pt-2">
                      <GoogleMapView
                        busLocation={{
                          latitude: Number(route.startCoordinates.lat),
                          longitude: Number(route.startCoordinates.lng),
                          heading: 0,
                          speed: 0,
                        }}
                        routeInfo={route}
                        height="260px"
                      />
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
