import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — notify app when session expires or access is denied
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const isAuthEndpoint =
      url.includes('/auth/login') || url.includes('/auth/change-password')

    if (!isAuthEndpoint && (status === 401 || status === 403)) {
      const hasToken = !!localStorage.getItem('token')
      if (hasToken) {
        const message =
          status === 401
            ? 'Your session has expired. Please log out and log in again to continue.'
            : error.response?.data?.message ||
              'Your session may have expired or access was denied (403). Please log out and log in again.'
        window.dispatchEvent(
          new CustomEvent('auth:session-expired', {
            detail: { status, message },
          })
        )
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────
export const login = (username, password) =>
  api.post('/auth/login', { username, password })

export const changePassword = (oldPassword, newPassword) =>
  api.post('/auth/change-password', { oldPassword, newPassword })

// ─── Doctor APIs ─────────────────────────────────────────────────────
export const getProfile = () => api.get('/doctor/profile')
export const getActivePeriod = () => api.get('/doctor/active-period')

export const getMyReport = (month, year) =>
  api.get('/doctor/reports', { params: { month, year } })

export const savePatient40Plus = (periodId, data) =>
  api.put(`/doctor/reports/${periodId}/40plus`, data)

export const saveOpd = (periodId, data) =>
  api.put(`/doctor/reports/${periodId}/opd`, data)

export const saveSchool = (periodId, data) =>
  api.put(`/doctor/reports/${periodId}/school`, data)

export const saveExtension = (periodId, data) =>
  api.put(`/doctor/reports/${periodId}/extension`, data)

export const addStudentRecord = (periodId, data) =>
  api.post(`/doctor/reports/${periodId}/students`, data)

export const updateStudentRecord = (periodId, studentId, data) =>
  api.put(`/doctor/reports/${periodId}/students/${studentId}`, data)

export const deleteStudentRecord = (periodId, studentId) =>
  api.delete(`/doctor/reports/${periodId}/students/${studentId}`)

export const submitReport = (periodId) =>
  api.post(`/doctor/reports/${periodId}/submit`)

export const getReportHistory = () => api.get('/doctor/reports/history')

// ─── Senior APIs ─────────────────────────────────────────────────────
export const getDashboard = (month, year) =>
  api.get('/senior/dashboard', { params: { month, year } })

export const getAllReports = (month, year) =>
  api.get('/senior/reports', { params: { month, year } })

export const getDoctorReport = (doctorId, month, year) =>
  api.get(`/senior/reports/${doctorId}`, { params: { month, year } })

export const saveCampProgramme = (periodId, entries) =>
  api.put(`/senior/camp/${periodId}`, entries)

export const getCampProgramme = (periodId) =>
  api.get(`/senior/camp/${periodId}`)

export const saveCataractTargets = (year, targets) =>
  api.put(`/senior/targets/${year}`, targets)

export const getAchievement = (year) =>
  api.get('/senior/achievement', { params: { year } })

export const reopenReport = (reportId) =>
  api.post(`/senior/reports/${reportId}/reopen`)

export const exportExcel = (month, year) =>
  api.get('/senior/export', { params: { month, year }, responseType: 'blob' })

export const getUsers = () => api.get('/senior/users')

export const createUser = (data) => api.post('/senior/users', data)

export const updateUser = (id, data) => api.put(`/senior/users/${id}`, data)

export const deactivateUser = (id) => api.delete(`/senior/users/${id}`)

export const activateUser = (id) => api.post(`/senior/users/${id}/activate`)

export const resetPassword = (id) =>
  api.post(`/senior/users/${id}/reset-password`)

export const getWorkstations = () => api.get('/senior/workstations')

export const updateWorkstation = (id, data) =>
  api.put(`/senior/workstations/${id}`, data)

export const getPeriods = () => api.get('/senior/periods')

export const createPeriod = (data) => api.post('/senior/periods', data)

export const closePeriod = (id) => api.put(`/senior/periods/${id}/close`)

export const reopenPeriod = (id) => api.put(`/senior/periods/${id}/reopen`)
