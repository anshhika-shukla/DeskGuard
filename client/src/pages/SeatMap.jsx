import React, { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'

const Seat = ({ s, onBook, onRelease }) => {
  const color = s.status === 'available' ? 'bg-green-400' : s.status === 'occupied' ? 'bg-red-500' : 'bg-yellow-400'
  return (
    <div className={`p-3 rounded text-white flex items-center justify-center cursor-pointer ${color}`} onClick={() => {
      if (s.status === 'available') onBook(s)
      else if (s.status === 'occupied') onRelease(s)
    }}>
      {s.seatNumber}
    </div>
  )
}

export default function SeatMap(){
  const [seats, setSeats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchSeats = async () => {
    try{
      const res = await API.get('/seats')
      setSeats(res.data)
      setLoading(false)
    }catch(err){
      setError('Could not fetch seats')
      setLoading(false)
    }
  }

  useEffect(()=>{
    fetchSeats()
    const iv = setInterval(fetchSeats, 5000)
    return () => clearInterval(iv)
  }, [])

  const book = async (seat) => {
    try{
      await API.post(`/seats/book/${seat._id}`)
      fetchSeats()
    }catch(err){
      alert(err.response?.data?.message || 'Booking failed')
    }
  }

  const release = async (seat) => {
    try{
      await API.post(`/seats/release/${seat._id}`)
      fetchSeats()
    }catch(err){
      alert(err.response?.data?.message || 'Release failed')
    }
  }

  const grouped = { A: [], B: [], C: [], D: [] }
  seats.forEach(s => grouped[s.seatNumber[0]]?.push(s))

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-xl font-bold mb-4">Interactive Seat Map</h2>

          {loading && <div>Loading seats...</div>}
          {error && <div className="text-red-600">{error}</div>}

          <div className="space-y-6">
            {['A','B','C','D'].map(row => (
              <div key={row}>
                <div className="text-sm font-semibold mb-2">Row {row}</div>
                <div className="grid grid-cols-8 gap-3">
                  {(grouped[row] || []).sort((a,b)=>a.seatNumber.localeCompare(b.seatNumber)).map(s => (
                    <Seat key={s._id} s={s} onBook={book} onRelease={release} />
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}
