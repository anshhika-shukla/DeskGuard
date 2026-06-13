import React, { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'

export default function AdminDashboard(){
  const [seats, setSeats] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({})

  const fetch = async () => {
    try{
      const s = await API.get('/admin/seats')
      setSeats(s.data)
      const u = await API.get('/admin/users')
      setUsers(u.data)
      const st = await API.get('/admin/stats')
      setStats(st.data)
    }catch(err){ }
  }

  useEffect(()=>{ fetch() }, [])

  const release = async (id) => {
    try{
      await API.post(`/admin/release/${id}`)
      fetch()
    }catch(err){ alert('Release failed') }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Admin Dashboard</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded text-center">Total<br/><strong>{stats.total}</strong></div>
            <div className="bg-green-50 p-4 rounded text-center">Available<br/><strong>{stats.available}</strong></div>
            <div className="bg-red-50 p-4 rounded text-center">Occupied<br/><strong>{stats.occupied}</strong></div>
            <div className="bg-yellow-50 p-4 rounded text-center">Away<br/><strong>{stats.away}</strong></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded shadow p-4">
            <h3 className="font-semibold mb-2">Seats</h3>
            <div className="grid grid-cols-4 gap-2">
              {seats.map(s=> (
                <div key={s._id} className="p-2 border rounded">
                  <div className="text-sm font-medium">{s.seatNumber}</div>
                  <div className="text-xs text-gray-600">{s.status}</div>
                  <div className="text-xs text-gray-700">{s.bookedBy?.name || ''}</div>
                  <button onClick={()=>release(s._id)} className="mt-2 text-sm text-red-600">Release</button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded shadow p-4">
            <h3 className="font-semibold mb-2">Users</h3>
            <div>
              {users.map(u => (
                <div key={u._id} className="flex items-center justify-between border-b py-2">
                  <div>
                    <div className="text-sm font-medium">{u.name}</div>
                    <div className="text-xs text-gray-600">{u.email} - {u.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
