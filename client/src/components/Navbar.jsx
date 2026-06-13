import React from 'react'
import { Link } from 'react-router-dom'
import { logout, getUser } from '../services/auth'

export default function Navbar(){
  const user = getUser()
  return (
    <div className="bg-white shadow py-3 px-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Link to="/dashboard" className="text-xl font-bold text-blue-600">DeskGuard</Link>
        <Link to="/seatmap" className="text-sm text-gray-600">Seat Map</Link>
        <Link to="/my" className="text-sm text-gray-600">My Booking</Link>
      </div>
      <div className="flex items-center gap-4">
        {user?.role === 'admin' && <Link to="/admin" className="text-sm text-gray-600">Admin</Link>}
        <div className="text-sm text-gray-700">{user?.name}</div>
        <button onClick={logout} className="text-sm text-red-600">Logout</button>
      </div>
    </div>
  )
}
