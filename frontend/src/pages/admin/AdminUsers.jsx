import { useState, useEffect } from 'react'
import api from '../../services/api'
import Spinner from '../../components/Spinner'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/admin/users')
      .then(({ data }) => setUsers(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="py-20"><Spinner /></div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">Registered Users</h1>
          <p className="text-gray-400 text-sm">Total {users.length} users registered</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-xl font-bold text-lg">
            {users.length} Users
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-gray-800">{users.length}</p>
          <p className="text-sm text-gray-500 mt-1">Total Users</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-green-600">{users.filter(u => u.role === 'admin').length}</p>
          <p className="text-sm text-gray-500 mt-1">Admins</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-center">
          <p className="text-3xl font-extrabold text-indigo-600">{users.filter(u => u.role === 'customer').length}</p>
          <p className="text-sm text-gray-500 mt-1">Customers</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">#</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">User</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Email</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Phone</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Role</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Orders</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Total Spent</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-500">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">No users found</td></tr>
            ) : filtered.map((u, i) => (
              <tr key={u.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-gray-400 font-medium">{i + 1}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                      {(u.full_name || 'U')[0].toUpperCase()}
                    </div>
                    <span className="font-semibold text-gray-800">{u.full_name || '—'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{u.email}</td>
                <td className="px-6 py-4 text-gray-600">{u.phone || '—'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${u.role === 'admin' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 font-semibold text-gray-800">{u.orders}</td>
                <td className="px-6 py-4 font-bold text-green-600">${u.totalSpent}</td>
                <td className="px-6 py-4 text-gray-400 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
