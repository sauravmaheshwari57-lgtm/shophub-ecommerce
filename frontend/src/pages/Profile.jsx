import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState({ full_name: '', phone: '' })
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [newAddr, setNewAddr] = useState(null)

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      setProfile({ full_name: data.full_name || '', phone: data.phone || '' })
    })
    api.get('/users/addresses').then(({ data }) => setAddresses(data || []))
  }, [])

  const saveProfile = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.put('/users/profile', profile)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const deleteAddress = async (id) => {
    await api.delete(`/users/addresses/${id}`)
    setAddresses(addresses.filter((a) => a.id !== id))
    toast.success('Address deleted')
  }

  const saveAddress = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/users/addresses', newAddr)
      setAddresses([...addresses, data])
      setNewAddr(null)
      toast.success('Address saved!')
    } catch {
      toast.error('Failed to save address')
    }
  }

  const emptyAddr = { full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', postal_code: '', country: 'US', is_default: false }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
        <div className="flex items-center gap-5 mb-7">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600">
            {(profile.full_name || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-gray-900 text-lg">{profile.full_name || 'No name set'}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-semibold capitalize">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+1 234 567 8900"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl hover:bg-indigo-700 transition font-medium disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Addresses */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-800 text-lg">Saved Addresses</h2>
          <button
            onClick={() => setNewAddr(emptyAddr)}
            className="text-sm bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-100 transition font-medium"
          >
            + Add Address
          </button>
        </div>

        {addresses.length === 0 && !newAddr && (
          <p className="text-gray-400 text-sm">No saved addresses yet.</p>
        )}

        <div className="space-y-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="border border-gray-200 rounded-xl p-4 flex justify-between items-start text-sm">
              <div>
                <p className="font-semibold text-gray-800">
                  {addr.full_name}
                  {addr.is_default && <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Default</span>}
                </p>
                <p className="text-gray-500 mt-0.5">{addr.address_line1}, {addr.city}, {addr.state} {addr.postal_code}</p>
                {addr.phone && <p className="text-gray-400">{addr.phone}</p>}
              </div>
              <button
                onClick={() => deleteAddress(addr.id)}
                className="text-red-400 hover:text-red-600 transition text-xs"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {newAddr && (
          <form onSubmit={saveAddress} className="mt-4 border border-indigo-200 rounded-xl p-5 space-y-3 bg-indigo-50">
            <h3 className="font-semibold text-gray-700 text-sm">New Address</h3>
            {[
              ['full_name', 'Full Name'], ['phone', 'Phone'], ['address_line1', 'Address Line 1'],
              ['address_line2', 'Address Line 2'], ['city', 'City'], ['state', 'State'],
              ['postal_code', 'Postal Code'], ['country', 'Country'],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                <input
                  type="text"
                  value={newAddr[name]}
                  onChange={(e) => setNewAddr({ ...newAddr, [name]: e.target.value })}
                  required={!['address_line2', 'phone'].includes(name)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={newAddr.is_default}
                onChange={(e) => setNewAddr({ ...newAddr, is_default: e.target.checked })}
                className="rounded"
              />
              Set as default address
            </label>
            <div className="flex gap-3">
              <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
                Save
              </button>
              <button type="button" onClick={() => setNewAddr(null)} className="text-gray-500 px-5 py-2 rounded-lg hover:bg-gray-100 transition text-sm">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
