import React, { useState } from 'react'
import API from '../services/api'
import { saveAuth } from '../services/auth'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try{
      const res = await API.post('/auth/register', { name, email, password })
      saveAuth(res.data.token, res.data.user)
      nav('/dashboard')
    }catch(err){
      setErr(err.response?.data?.message || 'Register failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white rounded shadow p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">Create Account</h1>
        {err && <div className="text-red-600 mb-2">{err}</div>}
        <form onSubmit={submit}>
          <label className="block text-sm mb-1">Name</label>
          <input className="w-full border rounded p-2 mb-3" value={name} onChange={e=>setName(e.target.value)} />
          <label className="block text-sm mb-1">Email</label>
          <input className="w-full border rounded p-2 mb-3" value={email} onChange={e=>setEmail(e.target.value)} />
          <label className="block text-sm mb-1">Password</label>
          <input type="password" className="w-full border rounded p-2 mb-3" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="w-full bg-blue-600 text-white p-2 rounded">Register</button>
        </form>
      </div>
    </div>
  )
}
