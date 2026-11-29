import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react'
import { Card } from '@/Components/ui/card'
import { Input } from '@/Components/ui/input'
import { Button } from '@/Components/ui/button'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in your name, email, and message.')
      return
    }
    setSubmitted(true)
    toast.success('Your message has been sent to the CampusMove Transit Office!')
    setFormData({
      name: '',
      email: '',
      topic: 'General Inquiry',
      message: '',
    })
  }

  const contactCards = [
    {
      icon: Phone,
      title: 'Dispatch Hotline',
      value: '+880 1700-000111',
      sub: 'Available during shuttle hours',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Mail,
      title: 'Transit Support Email',
      value: 'transport@campusmove.edu',
      sub: 'Response within 24 hours',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: MapPin,
      title: 'Transport Office',
      value: 'Main Gate Terminal, Campus',
      sub: 'Daffodil Smart City',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Clock,
      title: 'Service Hours',
      value: '6:30 AM – 9:30 PM',
      sub: 'Saturday to Thursday',
      color: 'bg-indigo-50 text-indigo-600',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
          <MessageSquare className="h-3.5 w-3.5" />
          Contact &amp; Support
        </span>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
          Get in Touch with CampusMove
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Have a question about bus schedules, route stops, lost items, or live GPS tracking? Reach out to our campus transportation team.
        </p>
      </div>

      {/* Contact Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {contactCards.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className="p-5 border-slate-200/90 shadow-sm bg-white space-y-2.5">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {item.title}
                </span>
                <p className="text-sm font-bold text-slate-950 mt-0.5">{item.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Contact Form */}
      <Card className="p-6 sm:p-8 border-slate-200/90 shadow-sm bg-white max-w-3xl">
        <h2 className="text-lg font-black text-slate-950 mb-1">Send a Message</h2>
        <p className="text-xs text-slate-500 mb-5">
          Submit route feedback, schedule requests, or technical issues directly to the transit team.
        </p>

        {submitted && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <strong className="block font-bold">Message Received!</strong>
              Thank you for contacting CampusMove. Our transportation manager will review your inquiry shortly.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Your Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Ayesha Rahman"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Email Address *</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                placeholder="e.g. ayesha@university.edu"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Topic</label>
            <select
              value={formData.topic}
              onChange={(e) => setFormData((p) => ({ ...p, topic: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="General Inquiry">General Inquiry</option>
              <option value="Route or Stop Request">Route or Stop Request</option>
              <option value="Bus Schedule Feedback">Bus Schedule Feedback</option>
              <option value="Lost & Found">Lost &amp; Found</option>
              <option value="Technical Support">Technical Support</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Message *</label>
            <textarea
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
              placeholder="Write your message or feedback here..."
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold">
            <Send className="h-4 w-4 mr-1.5" />
            Send Message
          </Button>
        </form>
      </Card>
    </div>
  )
}
