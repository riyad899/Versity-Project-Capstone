import { Link } from 'react-router'
import {
  Bus,
  Radio,
  ShieldCheck,
  Navigation,
  Users,
  Clock,
  GitBranch,
  ArrowRight,
  MapPin,
} from 'lucide-react'
import { Card } from '@/Components/ui/card'
import { Button } from '@/Components/ui/button'

export default function AboutPage() {
  const highlights = [
    {
      icon: Radio,
      title: 'Live GPS Bus Tracking',
      desc: 'Track active campus shuttles in real time with live speed, compass bearing, and movement trails.',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: GitBranch,
      title: 'Traffic & Route Optimization',
      desc: 'Monitor corridor congestion levels and switch to less-traffic alternative bypass routes to reduce delays.',
      color: 'bg-cyan-50 text-cyan-600',
    },
    {
      icon: Clock,
      title: 'Schedules & Route Stops',
      desc: 'View departure schedules, origin-to-destination corridors, and intermediate stops across the campus network.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: ShieldCheck,
      title: 'Role-Based Transit Operations',
      desc: 'Dedicated dashboards for Students/Passengers, Drivers, Transportation Managers, and System Admins.',
      color: 'bg-indigo-50 text-indigo-600',
    },
  ]

  const roles = [
    {
      role: 'Passengers & Students',
      detail: 'Search campus routes, inspect bus schedules, check live traffic delays, and track shuttles on the map.',
    },
    {
      role: 'Bus Drivers',
      detail: 'Start and stop assigned trips, broadcast live GPS coordinates, report road conditions, and apply optimized routes.',
    },
    {
      role: 'Transportation Managers',
      detail: 'Manage fleet buses, configure routes & stop coordinates, assign drivers, and monitor live fleet operations.',
    },
    {
      role: 'Administrators',
      detail: 'Oversee platform users, role permissions, fleet telemetry, and system-wide transit analytics.',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Hero */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
            <Bus className="h-3.5 w-3.5" />
            About CampusMove
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Smart University Fleet &amp; Real-Time Transit Management
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            CampusMove is a modern campus transportation platform designed to connect students, drivers, and transit managers with live GPS tracking, traffic-aware route optimization, and reliable shuttle scheduling.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/live-map">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
                <Navigation className="h-4 w-4 mr-1.5" />
                Open Live Map
              </Button>
            </Link>
            <Link to="/buses">
              <Button variant="outline" className="font-bold">
                View All Buses
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Core Capabilities */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-950">Key Platform Capabilities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item) => {
            const Icon = item.icon
            return (
              <Card key={item.title} className="p-5 border-slate-200/90 shadow-sm bg-white space-y-3">
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Who Uses CampusMove */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-black text-slate-950">Designed for Every Campus Role</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <Card key={r.role} className="p-5 border-slate-200/90 shadow-sm bg-white flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-950">{r.role}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{r.detail}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
