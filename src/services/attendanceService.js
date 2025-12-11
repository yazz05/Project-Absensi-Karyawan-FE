// src/services/attendanceService.js
import axios from 'axios'
import api from './api'

export async function getTodayAttendance() {
  try {
    const token = localStorage.getItem('access_token')
    const res = await axios.get('http://192.168.18.3:5000/attendance/today', {
      headers: { Authorization: `Bearer ${token}` }
    })
    return res.data
  } catch (error) {
    console.error('Error fetching today attendance:', error)
    return null
  }
}

export async function getDashboardData() {
  try {
    const { data } = await api.post('/dashboard')
    return data
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return null
  }
}