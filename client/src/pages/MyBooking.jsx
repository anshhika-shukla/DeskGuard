import React, { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'

export default function MyBooking(){
  const [booking, setBooking] = useState(null)

  const fetch = async () => {
    try{
      const res = await API.get('/seats/my')
      setBooking(res.data)
    }catch(err){
      setBooking(null)
    }
  }

  useEffect(()=>{ fetch() }, [])

  const release = async () => {
    try{
      await API.post(`/seats/release/${booking._id}`)
      fetch()
    }catch(err){ alert('Release failed') }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-xl font-bold mb-4">My Booking</h2>
          {!booking && <div>No current booking. Use the seat map to book a seat.</div>}
          {booking && (
            <div>
              <div className="mb-2">Seat: <strong>{booking.seatNumber}</strong></div>
              <div className="mb-2">Status: <strong>{booking.status}</strong></div>
              <div className="mb-2">Booked At: <strong>{new Date(booking.bookedAt).toLocaleString()}</strong></div>
              <button onClick={release} className="mt-3 bg-red-600 text-white px-3 py-2 rounded">Leave Seat</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
