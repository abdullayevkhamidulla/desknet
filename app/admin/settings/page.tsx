'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Settings, Users, Shield, Globe, Clock, Bell,
  Save, Plus, Trash2, Edit, ChevronDown, ChevronRight,
  RefreshCw, Wrench, AlertCircle
} from 'lucide-react'

interface ServiceType { id: string; name: string; description: string }
interface CountryRate { id: string; country: string; currency: string; hourly_rate: number; half_day_rate: number; full_day_rate: number }
interface SlaRule { id: string; name: string; priority: string; response_hours: number; resolution_hours: number }
interface UserRole { id: string; email: string; name: string; role: string; permissions: string[] }

export default function SettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('roles')
  const [saveMsg, setSaveMsg] = useState('')

  // State for each settings section
  const [roles, setRoles] = useState<UserRole[]>([
    { id: '1', email: 'admin@fixoreit.com', name: 'System Admin', role: 'admin', permissions: ['all'] },
  ])
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([
    { id: '1', name: 'Break-Fix', description: 'On-site hardware/software repair' },
    { id: '2', name: 'IMAC', description: 'Install, Move, Add, Change' },
    { id: '3', name: 'Preventive Maintenance', description: 'Scheduled maintenance visits' },
    { id: '4', name: 'Network Support', description: 'Network infrastructure support' },
    { id: '5', name: 'Data Center', description: 'Data center hands & eyes support' },
  ])
  const [countryRates, setCountryRates] = useState<CountryRate[]>([
    { id: '1', country: 'South Africa', currency: 'ZAR', hourly_rate: 450, half_day_rate: 1800, full_day_rate: 3200 },
    { id: '2', country: 'United Kingdom', currency: 'GBP', hourly_rate: 55, half_day_rate: 220, full_day_rate: 400 },
    { id: '3', country: 'United States', currency: 'USD', hourly_rate: 75, half_day_rate: 300, full_day_rate: 550 },
    { id: '4', country: 'United Arab Emirates', currency: 'AED', hourly_rate: 250, half_day_rate: 1000, full_day_rate: 1800 },
  ])
  const [slaRules, setSlaRules] = useState<SlaRule[]>([
    { id: '1', name: 'Critical', priority: 'critical', response_hours: 1, resolution_hours: 4 },
    { id: '2', name: 'High', priority: 'high', response_hours: 4, resolution_hours: 8 },
    { id: '3', name: 'Medium', priority: 'medium', response_hours: 8, resolution_hours: 24 },
    { id: '4', name: 'Low', priority: 'low', response_hours: 24, resolution_hours: 72 },
  ])
  const [editingRate, setEditingRate] = useState<string | null>(null)
  const [newRate, setNewRate] = useState<Partial<CountryRate>>({})
  const [showAddRate, setShowAddRate] = useState(false)
  const [editingService, setEditingService] = useState<string | null>(null)
  const [newService, setNewService] = useState({ name: '', description: '' })
  const [showAddService, setShowAddService] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    setLoading(false)
  }, [router])

  const handleSave = () => {
    setSaveMsg('Settings saved successfully')
    setTimeout(() => setSaveMsg(''), 3000)
  }

  const addCountryRate = () => {
    if (!newRate.country || !newRate.currency) return
    setCountryRates([...countryRates, { ...newRate, id: Date.now().toString(), hourly_rate: newRate.hourly_rate || 0, half_day_rate: newRate.half_day_rate || 0, full_day_rate: newRate.full_day_rate || 0 } as CountryRate])
    setNewRate({})
    setShowAddRate(false)
  }

  const addServiceType = () => {
    if (!newService.name) return
    setServiceTypes([...serviceTypes, { id: Date.now().toString(), ...newService }])
    setNewService({ name: '', description: '' })
    setShowAddService(false)
  }

  const sections = [
    { id: 'roles', label: 'User Roles & Permissions', icon: Shield },
    { id: 'services', label: 'Service Types', icon: Wrench },
    { id: 'rates', label: 'Country Rates', icon: Globe },
    { id: 'sla', label: 'SLA Rules', icon: Clock },
    { id: 'notifications', label: 'Notification Templates', icon: Bell },
  ]

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage system configuration, roles, rates, and SLA rules</p>
        </div>
        {saveMsg && <span className="text-sm text-green-600 font-medium bg-green-50 px-3 py-1.5 rounded-lg">{saveMsg}</span>}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Settings Navigation */}
        <div className="lg:w-64 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-3 space-y-0.5">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button key={section.id} onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeSection === section.id ? 'bg-red-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`}>
                    <Icon size={16} className={activeSection === section.id ? 'text-white' : 'text-gray-400'} />
                    {section.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          {/* User Roles & Permissions */}
          {activeSection === 'roles' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">User Roles & Permissions</h3>
                  <p className="text-sm text-gray-500 mt-1">Manage admin users and their access levels</p>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {roles.map((role) => (
                  <div key={role.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center">
                        <Shield size={16} className="text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{role.name}</p>
                        <p className="text-xs text-gray-500">{role.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">{role.role}</span>
                      <span className="text-xs text-gray-400">{role.permissions.join(', ')}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200">
                <p className="text-xs text-gray-400 flex items-center gap-1"><AlertCircle size={12} /> Role management is controlled at the system level. Contact your system administrator for changes.</p>
              </div>
            </div>
          )}

          {/* Service Types */}
          {activeSection === 'services' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Service Types</h3>
                  <p className="text-sm text-gray-500 mt-1">Define the service categories available for tickets</p>
                </div>
                <button onClick={() => setShowAddService(true)} className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                  <Plus size={14} /> Add Service
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {serviceTypes.map((svc) => (
                  <div key={svc.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{svc.name}</p>
                      <p className="text-xs text-gray-500">{svc.description}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><Edit size={14} className="text-gray-400" /></button>
                      <button onClick={() => setServiceTypes(serviceTypes.filter(s => s.id !== svc.id))} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} className="text-red-400" /></button>
                    </div>
                  </div>
                ))}
              </div>
              {showAddService && (
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex gap-3">
                    <input type="text" placeholder="Service name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                      className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <input type="text" placeholder="Description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                      className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <button onClick={addServiceType} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Add</button>
                    <button onClick={() => setShowAddService(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Country Rates */}
          {activeSection === 'rates' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Country Rates</h3>
                  <p className="text-sm text-gray-500 mt-1">Set currency and rate structures per country</p>
                </div>
                <button onClick={() => setShowAddRate(true)} className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                  <Plus size={14} /> Add Country
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Country</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Currency</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Hourly</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Half Day</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Full Day</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {countryRates.map((rate) => (
                      <tr key={rate.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{rate.country}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{rate.currency}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{rate.hourly_rate}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{rate.half_day_rate}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{rate.full_day_rate}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={14} className="text-gray-400" /></button>
                            <button onClick={() => setCountryRates(countryRates.filter(r => r.id !== rate.id))} className="p-1.5 hover:bg-red-50 rounded-lg"><Trash2 size={14} className="text-red-400" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {showAddRate && (
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                    <input type="text" placeholder="Country" value={newRate.country || ''} onChange={(e) => setNewRate({ ...newRate, country: e.target.value })}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <input type="text" placeholder="Currency" value={newRate.currency || ''} onChange={(e) => setNewRate({ ...newRate, currency: e.target.value })}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <input type="number" placeholder="Hourly" value={newRate.hourly_rate || ''} onChange={(e) => setNewRate({ ...newRate, hourly_rate: Number(e.target.value) })}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <input type="number" placeholder="Half Day" value={newRate.half_day_rate || ''} onChange={(e) => setNewRate({ ...newRate, half_day_rate: Number(e.target.value) })}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <input type="number" placeholder="Full Day" value={newRate.full_day_rate || ''} onChange={(e) => setNewRate({ ...newRate, full_day_rate: Number(e.target.value) })}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                    <div className="flex gap-2">
                      <button onClick={addCountryRate} className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Add</button>
                      <button onClick={() => setShowAddRate(false)} className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200">Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SLA Rules */}
          {activeSection === 'sla' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">SLA Rules</h3>
                <p className="text-sm text-gray-500 mt-1">Define response and resolution time targets by priority</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Priority</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Response Time</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Resolution Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {slaRules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                            rule.priority === 'critical' ? 'bg-red-50 text-red-700' :
                            rule.priority === 'high' ? 'bg-orange-50 text-orange-700' :
                            rule.priority === 'medium' ? 'bg-amber-50 text-amber-700' :
                            'bg-blue-50 text-blue-700'
                          }`}>
                            {rule.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{rule.response_hours}h</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{rule.resolution_hours}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-gray-200">
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                  <Save size={14} /> Save Changes
                </button>
              </div>
            </div>
          )}

          {/* Notification Templates */}
          {activeSection === 'notifications' && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Notification Templates</h3>
                <p className="text-sm text-gray-500 mt-1">Configure email and in-app notification templates</p>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { name: 'New Ticket Created', trigger: 'When a client creates a new ticket', enabled: true },
                  { name: 'Quotation Sent', trigger: 'When a quotation is sent to client', enabled: true },
                  { name: 'Quotation Approved', trigger: 'When client approves a quotation', enabled: true },
                  { name: 'Engineer Assigned', trigger: 'When an engineer is assigned to a ticket', enabled: true },
                  { name: 'Job Completed', trigger: 'When an on-site job is completed', enabled: true },
                  { name: 'Invoice Generated', trigger: 'When an invoice is issued', enabled: false },
                  { name: 'Payment Received', trigger: 'When a payment is recorded', enabled: false },
                ].map((template, i) => (
                  <div key={i} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{template.name}</p>
                      <p className="text-xs text-gray-500">{template.trigger}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" defaultChecked={template.enabled} className="sr-only peer" />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-600" />
                      </label>
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg"><Edit size={14} className="text-gray-400" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-gray-200">
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                  <Save size={14} /> Save Changes
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
