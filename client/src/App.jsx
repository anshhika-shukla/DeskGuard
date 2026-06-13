import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import SeatMap from './pages/SeatMap'
import MyBooking from './pages/MyBooking'
import AdminDashboard from './pages/AdminDashboard'
import { getToken, getUser } from './services/auth'

const Protected = ({ children }) => {
  const token = getToken();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

const AdminOnly = ({ children }) => {
  const user = getUser();
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/seatmap" element={<Protected><SeatMap /></Protected>} />
      <Route path="/my" element={<Protected><MyBooking /></Protected>} />
      <Route path="/admin" element={<Protected><AdminOnly><AdminDashboard /></AdminOnly></Protected>} />
    </Routes>
  )
}
