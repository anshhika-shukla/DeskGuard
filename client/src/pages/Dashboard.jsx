import React, { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import { Link } from 'react-router-dom'

export default function Dashboard(){
  const [stats, setStats] = useState({ total: 0, available: 0, occupied: 0, away: 0 })

  useEffect(()=>{
    const fetchStats = async () => {
      try{
        const res = await API.get('/seats/stats')
        setStats(res.data)
      }catch(err){
        // ignore
      }
    }
    fetchStats()
  },[])

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-xl font-bold mb-4">Dashboard</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded text-center">
              <div className="text-sm text-gray-600">Total Seats</div>
              <div className="text-2xl font-bold">{stats.total}</div>
            </div>
            <div className="bg-green-50 p-4 rounded text-center">
              <div className="text-sm text-gray-600">Available</div>
              <div className="text-2xl font-bold">{stats.available}</div>
            </div>
            <div className="bg-red-50 p-4 rounded text-center">
              <div className="text-sm text-gray-600">Occupied</div>
              <div className="text-2xl font-bold">{stats.occupied}</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded text-center">
              <div className="text-sm text-gray-600">Away</div>
              <div className="text-2xl font-bold">{stats.away}</div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold mb-2">Quick Actions</h3>
            <div className="flex gap-2">
              <Link to="/seatmap" className="px-3 py-2 bg-blue-600 text-white rounded">Open Seat Map</Link>
              <Link to="/my" className="px-3 py-2 bg-gray-200 rounded">My Booking</Link>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white rounded shadow p-6">
          <h3 className="font-semibold mb-3">Recent Activity</h3>
          <p className="text-sm text-gray-600">Recent bookings and releases will appear here in future versions. For now use the seat map to see live status.</p>
        </div>
      </div>
    </div>
  )
}
