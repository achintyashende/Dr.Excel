import { useState, useEffect } from 'react'
import {
  getUsers,
  createUser,
  updateUser,
  deactivateUser,
  activateUser,
  resetPassword,
  getWorkstations,
  updateWorkstation,
  getPeriods,
  createPeriod,
  closePeriod,
  reopenPeriod,
} from '../services/api'
import Toast from '../components/Toast'
import Modal from '../components/Modal'
import {
  Users,
  UserPlus,
  Key,
  Ban,
  Calendar,
  Plus,
  CheckCircle,
  RotateCcw,
  Building,
  Edit3,
  Search,
  Lock,
  UserCheck,
  UserX,
  Layers,
  Hospital,
  Shield,
} from 'lucide-react'

// Official 25 Master Headquarters / Working Stations of Amravati District in Fixed Sequence
export const FIXED_WORKSTATIONS_MASTER = [
  { order: 1, name: 'R.H DHAMNGAON RAILWAY', block: 'DHAMGAON RLY', facilityType: 'R.H' },
  { order: 2, name: 'R.H CHANDUR RAILWAY', block: 'CHANDUR RLY', facilityType: 'R.H' },
  { order: 3, name: 'R.H NANDGAON KHANDESHWAR', block: 'NANDGAON KH', facilityType: 'RH' },
  { order: 4, name: 'SDH DARYAPUR', block: 'DARYAPUR', facilityType: 'SDH' },
  { order: 5, name: 'R.H.TIOSA', block: 'TIOSA', facilityType: 'R.H' },
  { order: 6, name: 'R.H.ANJANGAON SURJI', block: 'ANJANGAON SURJI', facilityType: 'R.H' },
  { order: 7, name: 'PHC LONI WARUD', block: 'WARUD', facilityType: 'PHC' },
  { order: 8, name: 'R.H.CHANDUR BAZAR', block: 'CHANDUR BZ.', facilityType: 'R.H' },
  { order: 9, name: 'R.H.WARUD', block: 'WARUD', facilityType: 'R.H' },
  { order: 10, name: 'PHC KURHA', block: 'TIOSA', facilityType: 'PHC' },
  { order: 11, name: 'R.H.BHATKULI', block: 'BHATKULI', facilityType: 'R.H' },
  { order: 12, name: 'PHC WALGAON', block: 'AMRAVATI', facilityType: 'PHC' },
  { order: 13, name: 'PHC YEODA', block: 'DARYAPUR', facilityType: 'PHC' },
  { order: 14, name: 'DWH AMRAVATI', block: 'AMRAVATI', facilityType: 'DWH' },
  { order: 15, name: 'DH AMRAVATI', block: 'AMRAVATI', facilityType: 'DH' },
  { order: 16, name: 'DH AMRAVATI', block: 'AMRAVATI', facilityType: 'DH' },
  { order: 17, name: 'PHC DHAMANGAON GADHI', block: 'ACHALPUR', facilityType: 'PHC' },
  { order: 18, name: 'SDH DHARNI', block: 'DHARNI', facilityType: 'SDH' },
  { order: 19, name: 'PHC BIJUDHAWADI', block: 'DHARNI', facilityType: 'PHC' },
  { order: 20, name: 'RH CHIKHALDARA', block: 'CHIKHALDARA', facilityType: 'RH' },
  { order: 21, name: 'RH CHURNI', block: 'CHIKHALDARA', facilityType: 'RH' },
  { order: 22, name: 'PHC SEMADOH', block: 'CHIKHALDARA', facilityType: 'PHC' },
  { order: 23, name: 'SDH ACHALPUR', block: 'ACHALPUR', facilityType: 'SDH' },
  { order: 24, name: 'SDH MORSHI', block: 'MORSHI', facilityType: 'SDH' },
  { order: 25, name: 'PHC KARAJGAON', block: 'CHANDUR BZ.', facilityType: 'PHC' },
]

export default function UserManagement() {
  const [activeTab, setActiveTab] = useState('workstations') // 'workstations' | 'accounts' | 'periods'
  const [users, setUsers] = useState([])
  const [workstations, setWorkstations] = useState([])
  const [periods, setPeriods] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  // Filters
  const [stationSearch, setStationSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')

  // New user modal form state
  const [showAddModal, setShowAddModal] = useState(false)
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: 'DOCTOR',
    doctorName: '',
    workstationId: '',
    workingStation: FIXED_WORKSTATIONS_MASTER[0].name,
    block: FIXED_WORKSTATIONS_MASTER[0].block,
    facilityType: FIXED_WORKSTATIONS_MASTER[0].facilityType,
  })

  // Edit Workstation Assignment Modal State
  const [showWorkstationModal, setShowWorkstationModal] = useState(false)
  const [selectedStation, setSelectedStation] = useState(null)
  const [stationForm, setStationForm] = useState({
    doctorName: '',
    userId: '',
    isVacant: false,
    deputedTo: '',
  })

  // Edit Doctor Account Modal State
  const [showEditUserModal, setShowEditUserModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [editUserForm, setEditUserForm] = useState({
    doctorName: '',
    workstationId: '',
    workingStation: '',
    block: '',
    facilityType: '',
    password: '',
  })

  // New period form state
  const [newMonth, setNewMonth] = useState(5)
  const [newYear, setNewYear] = useState(new Date().getFullYear())

  // Confirmation Modals State
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    confirmVariant: 'primary',
    action: null,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [uRes, pRes, wRes] = await Promise.all([
        getUsers(),
        getPeriods(),
        getWorkstations().catch(() => ({ data: [] })),
      ])
      setUsers(uRes.data || [])
      setPeriods(pRes.data || [])
      setWorkstations(wRes.data || [])
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to load system management data' })
    } finally {
      setLoading(false)
    }
  }

  const closeConfirmModal = () => {
    setConfirmModal({
      open: false,
      title: '',
      message: '',
      confirmText: 'Confirm',
      confirmVariant: 'primary',
      action: null,
    })
  }

  // Workstation selection helper
  const handleSelectWorkstationForNewUser = (stationName, stationOrder) => {
    const master = FIXED_WORKSTATIONS_MASTER.find(
      (m) => m.name === stationName && (!stationOrder || m.order === Number(stationOrder))
    ) || FIXED_WORKSTATIONS_MASTER[0]

    // Find current doctor assigned if any
    const existingStation = workstations.find(
      (w) => w.displayOrder === master.order || w.workingStation === master.name
    )

    setNewUser({
      ...newUser,
      workstationId: existingStation ? existingStation.id : '',
      workingStation: master.name,
      block: master.block,
      facilityType: master.facilityType,
      doctorName: existingStation && !existingStation.isVacant && existingStation.doctorName !== 'VACANT'
        ? existingStation.doctorName
        : newUser.doctorName,
    })
  }

  // 1. Create User
  const handleCreateUser = async (e) => {
    e.preventDefault()
    try {
      await createUser(newUser)
      setToast({ type: 'success', message: 'Doctor account created and assigned to workstation successfully' })
      setShowAddModal(false)
      setNewUser({
        username: '',
        password: '',
        role: 'DOCTOR',
        doctorName: '',
        workstationId: '',
        workingStation: FIXED_WORKSTATIONS_MASTER[0].name,
        block: FIXED_WORKSTATIONS_MASTER[0].block,
        facilityType: FIXED_WORKSTATIONS_MASTER[0].facilityType,
      })
      loadData()
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to create user' })
    }
  }

  // 2. Open Edit Workstation Modal
  const openEditWorkstationModal = (station) => {
    setSelectedStation(station)
    setStationForm({
      doctorName: station.doctorName || '',
      userId: station.userId ? String(station.userId) : '',
      isVacant: Boolean(station.isVacant),
      deputedTo: station.deputedTo || '',
    })
    setShowWorkstationModal(true)
  }

  // Save Workstation Assignment
  const handleSaveWorkstation = async (e) => {
    e.preventDefault()
    if (!selectedStation) return
    try {
      await updateWorkstation(selectedStation.id, {
        doctorName: stationForm.doctorName,
        userId: stationForm.userId ? Number(stationForm.userId) : 0,
        isVacant: stationForm.isVacant,
        deputedTo: stationForm.deputedTo,
      })
      setToast({
        type: 'success',
        message: `Workstation #${selectedStation.displayOrder} (${selectedStation.workingStation}) doctor assigned successfully`,
      })
      setShowWorkstationModal(false)
      loadData()
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update workstation assignment',
      })
    }
  }

  // 3. Open Edit Doctor Account Modal
  const openEditUserModal = (user) => {
    setSelectedUser(user)
    const currentStation = workstations.find((w) => w.userId === user.id)
    setEditUserForm({
      doctorName: user.doctorName || '',
      workstationId: currentStation ? String(currentStation.id) : '',
      workingStation: user.workingStation || (currentStation ? currentStation.workingStation : ''),
      block: user.block || (currentStation ? currentStation.block : ''),
      facilityType: user.facilityType || (currentStation ? currentStation.facilityType : ''),
      password: '',
    })
    setShowEditUserModal(true)
  }

  // Save Edit Doctor Account
  const handleSaveEditUser = async (e) => {
    e.preventDefault()
    if (!selectedUser) return
    try {
      await updateUser(selectedUser.id, {
        username: selectedUser.username,
        role: selectedUser.role,
        doctorName: editUserForm.doctorName,
        workstationId: editUserForm.workstationId ? Number(editUserForm.workstationId) : null,
        workingStation: editUserForm.workingStation,
        block: editUserForm.block,
        facilityType: editUserForm.facilityType,
        password: editUserForm.password ? editUserForm.password : undefined,
      })
      setToast({
        type: 'success',
        message: `Doctor account ${selectedUser.username} updated and workstation assigned!`,
      })
      setShowEditUserModal(false)
      loadData()
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update doctor account',
      })
    }
  }

  // 4. Block / Deactivate User
  const confirmBlockUser = (u) => {
    setConfirmModal({
      open: true,
      title: `Block Doctor Access?`,
      message: `Are you sure you want to block ${u.doctorName || u.username} (${u.username})? They will be immediately locked out and cannot log in or enter reports.`,
      confirmText: 'Yes, Block Doctor',
      confirmVariant: 'danger',
      action: async () => {
        try {
          await deactivateUser(u.id)
          setToast({ type: 'success', message: `Access blocked for ${u.username}` })
          loadData()
        } catch (err) {
          setToast({ type: 'error', message: 'Failed to block doctor' })
        }
      },
    })
  }

  // 5. Restore Access
  const confirmRestoreUser = (u) => {
    setConfirmModal({
      open: true,
      title: `Restore Access for Doctor?`,
      message: `Do you want to restore and reactivate login access for ${u.doctorName || u.username} (${u.username})? They will be able to log in and fill their monthly reports again.`,
      confirmText: 'Yes, Restore Access',
      confirmVariant: 'success',
      action: async () => {
        try {
          await activateUser(u.id)
          setToast({ type: 'success', message: `Access restored for ${u.username}!` })
          loadData()
        } catch (err) {
          setToast({ type: 'error', message: 'Failed to restore access' })
        }
      },
    })
  }

  // 6. Reset Password
  const confirmResetPassword = (u) => {
    setConfirmModal({
      open: true,
      title: `Reset Password for ${u.username}?`,
      message: `This will reset the password for ${u.doctorName || u.username} back to the default temporary password: Doctor@123. The doctor will be required to change their password upon their next login.`,
      confirmText: 'Reset Password',
      confirmVariant: 'primary',
      action: async () => {
        try {
          await resetPassword(u.id)
          setToast({
            type: 'success',
            message: `Password for ${u.username} reset to Doctor@123 (First-time password reset enabled)`,
          })
          loadData()
        } catch (err) {
          setToast({ type: 'error', message: 'Failed to reset password' })
        }
      },
    })
  }

  // 7. Periods management
  const confirmClosePeriod = (p) => {
    setConfirmModal({
      open: true,
      title: `Close Reporting Window for ${p.month}/${p.year}?`,
      message: `Closing this reporting period will prevent all doctors from entering or modifying their monthly data for ${p.month}/${p.year}. You can reopen it at any time if needed.`,
      confirmText: 'Yes, Close Window',
      confirmVariant: 'warning',
      action: async () => {
        try {
          await closePeriod(p.id)
          setToast({ type: 'success', message: `Reporting window for ${p.month}/${p.year} closed` })
          loadData()
        } catch (err) {
          setToast({ type: 'error', message: 'Failed to close period' })
        }
      },
    })
  }

  const confirmReopenPeriod = (p) => {
    setConfirmModal({
      open: true,
      title: `Reopen Reporting Window for ${p.month}/${p.year}?`,
      message: `Reopening this period will allow doctors to continue entering, correcting, and submitting their monthly reports for ${p.month}/${p.year}.`,
      confirmText: 'Yes, Reopen Window',
      confirmVariant: 'primary',
      action: async () => {
        try {
          await reopenPeriod(p.id)
          setToast({ type: 'success', message: `Reporting window for ${p.month}/${p.year} reopened!` })
          loadData()
        } catch (err) {
          setToast({ type: 'error', message: 'Failed to reopen period' })
        }
      },
    })
  }

  const handleCreatePeriod = async () => {
    try {
      await createPeriod({ month: newMonth, year: newYear })
      setToast({ type: 'success', message: `Period ${newMonth}/${newYear} opened successfully` })
      loadData()
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to create period' })
    }
  }

  // Filtered lists
  const filteredWorkstations = workstations.filter((w) => {
    const q = stationSearch.toLowerCase()
    return (
      w.workingStation.toLowerCase().includes(q) ||
      (w.doctorName && w.doctorName.toLowerCase().includes(q)) ||
      (w.block && w.block.toLowerCase().includes(q)) ||
      (w.username && w.username.toLowerCase().includes(q)) ||
      String(w.displayOrder).includes(q)
    )
  })

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase()
    return (
      u.username.toLowerCase().includes(q) ||
      (u.doctorName && u.doctorName.toLowerCase().includes(q)) ||
      (u.workingStation && u.workingStation.toLowerCase().includes(q))
    )
  })

  const vacantCount = workstations.filter((w) => w.isVacant).length
  const activeCount = workstations.length - vacantCount

  return (
      <div className="space-y-6 max-w-6xl">
        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                  Workstation & User Management
                </h1>
                <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full flex items-center gap-1 shrink-0">
                  <Shield size={12} /> Admin Only
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                25 Fixed Amravati Working Stations • Doctor Allocation • Login Accounts & Reporting Cycles
              </p>
          </div>

          <button
            onClick={() => {
              const masterFirst = FIXED_WORKSTATIONS_MASTER[0]
              const existingStation = workstations.find((w) => w.displayOrder === 1)
              setNewUser({
                username: '',
                password: '',
                role: 'DOCTOR',
                doctorName: existingStation ? existingStation.doctorName : '',
                workstationId: existingStation ? existingStation.id : '',
                workingStation: masterFirst.name,
                block: masterFirst.block,
                facilityType: masterFirst.facilityType,
              })
              setShowAddModal(true)
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold sm:font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors shrink-0"
          >
            <UserPlus size={16} /> Add Doctor Account
          </button>
        </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 gap-1 sm:gap-2 overflow-x-auto -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
              <button
                onClick={() => setActiveTab('workstations')}
                className={`pb-3 px-3 sm:px-4 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 sm:gap-2 border-b-2 transition-all ${activeTab === 'workstations'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
              >
                <Building size={16} className="shrink-0" />
                <span>Workstations</span>
                <span className="px-2 py-0.5 text-[11px] sm:text-xs bg-slate-100 text-slate-700 rounded-full font-bold">
                  25
                </span>
              </button>

            <button
              onClick={() => setActiveTab('accounts')}
              className={`pb-3 px-3 sm:px-4 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 sm:gap-2 border-b-2 transition-all ${activeTab === 'accounts'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              <Users size={16} className="shrink-0" />
              <span>Doctor Accounts</span>
              <span className="px-2 py-0.5 text-[11px] sm:text-xs bg-slate-100 text-slate-700 rounded-full font-bold">
                {users.length}
              </span>
            </button>

                  <button
                    onClick={() => setActiveTab('periods')}
                    className={`pb-3 px-3 sm:px-4 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 sm:gap-2 border-b-2 transition-all ${activeTab === 'periods'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    <Calendar size={16} className="shrink-0" />
                    <span>Reporting Windows</span>
                    <span className="px-2 py-0.5 text-[11px] sm:text-xs bg-slate-100 text-slate-700 rounded-full font-bold">
                      {periods.length}
                    </span>
                  </button>
                </div>

      {/* ───────────────────────────────────────────────────────────── */ }
      {/* TAB 1: FIXED WORKSTATIONS & DOCTOR ALLOCATION */ }
      {/* ───────────────────────────────────────────────────────────── */ }
      { activeTab === 'workstations' && (
                  <div className="space-y-5">
                    {/* Rule Notification Banner */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-5 shadow-sm">
                      <div className="flex items-start gap-3.5">
                        <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs shrink-0 mt-0.5">
                          <Lock size={18} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-slate-900">
                              Fixed Sequence & Read-Only for Doctors
                            </h4>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              The sequence and list of the <strong>25 Working Stations / Headquarters</strong> of Amravati District remain <strong>permanently fixed (1 to 25)</strong> to match official government Excel registers. Doctors <strong>cannot edit</strong> their workstation. Only the Admin has authority to assign or reassign doctors and login credentials to these fixed workstations.
                            </p>
                            <div className="flex items-center gap-4 mt-3 text-xs font-semibold">
                              <span className="flex items-center gap-1.5 text-slate-700">
                                <span className="w-2 h-2 rounded-full bg-blue-600"></span> Total: 25 Fixed Stations
                              </span>
                              <span className="flex items-center gap-1.5 text-emerald-700">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active Assigned: {activeCount}
                              </span>
                              <span className="flex items-center gap-1.5 text-amber-700">
                                <span className="w-2 h-2 rounded-full bg-amber-500"></span> Vacant / Deputed: {vacantCount}
                              </span>
                            </div>
                        </div>
                      </div>
                    </div>

                    {/* Search bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                      <div className="relative w-full sm:w-80">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search workstation, doctor, block..."
                          value={stationSearch}
                          onChange={(e) => setStationSearch(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        />
                      </div>
                      <p className="text-xs text-slate-500">
                        Showing {filteredWorkstations.length} of {workstations.length} workstations
                      </p>
                    </div>

                    {/* Workstations Mobile Cards */}
                    <div className="lg:hidden space-y-3">
                      {filteredWorkstations.map((w) => (
                        <div key={w.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 space-y-3 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-mono font-bold rounded text-[11px]">
                                  #{w.displayOrder}
                                </span>
                                <span className="font-bold text-slate-900 text-sm">{w.workingStation}</span>
                              </div>
                              <p className="text-slate-500 mt-0.5">
                                {w.block} • <span className="font-semibold text-slate-600">{w.facilityType}</span>
                              </p>
                            </div>
                            {w.isVacant ? (
                              <span className="inline-flex items-center px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px] shrink-0">
                                VACANT
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px] shrink-0">
                                ACTIVE
                              </span>
                            )}
                          </div>

                          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">Doctor:</span>
                              {w.isVacant ? (
                                <span className="font-bold text-amber-700">VACANT{w.deputedTo ? ` (${w.deputedTo})` : ''}</span>
                              ) : (
                                <span className="font-semibold text-slate-800 text-right">{w.doctorName || '—'}</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">Account:</span>
                              {w.username ? (
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-mono font-bold rounded-md border border-blue-200/50">
                                  @{w.username}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">No Login Linked</span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => openEditWorkstationModal(w)}
                            className="w-full py-2.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors text-xs"
                          >
                            <Edit3 size={13} /> Assign / Change Doctor
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Workstations Table (Desktop) */}
                    <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                          <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-5 py-3.5 w-16 text-center">Seq #</th>
                              <th className="px-6 py-3.5">Working Station / Head Quarter</th>
                              <th className="px-5 py-3.5">Block / Taluka</th>
                              <th className="px-6 py-3.5">Assigned Doctor</th>
                              <th className="px-5 py-3.5">Linked Login Account</th>
                              <th className="px-5 py-3.5 text-center">Station Status</th>
                              <th className="px-6 py-3.5 text-right">Admin Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredWorkstations.map((w) => (
                              <tr key={w.id} className="hover:bg-blue-50/40 transition-colors">
                                <td className="px-5 py-3.5 font-mono font-bold text-slate-800 text-center bg-slate-50/50">
                                  #{w.displayOrder}
                                </td>

                                <td className="px-6 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-900">{w.workingStation}</span>
                                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-semibold rounded">
                                      {w.facilityType}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-5 py-3.5 font-medium text-slate-600">
                                  {w.block}
                                </td>

                                <td className="px-6 py-3.5">
                                  {w.isVacant ? (
                                    <div className="space-y-0.5">
                                      <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                                        <UserX size={12} /> VACANT
                                      </span>
                                      {w.deputedTo && (
                                        <p className="text-[11px] text-amber-600 font-medium">
                                          Deputed: {w.deputedTo}
                                        </p>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                      <UserCheck size={13} className="text-emerald-600 shrink-0" />
                                      <span>{w.doctorName || '—'}</span>
                                    </div>
                                  )}
                                </td>

                                <td className="px-5 py-3.5">
                                  {w.username ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 font-mono font-bold rounded-lg border border-blue-200/50">
                                      @{w.username}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 italic text-[11px]">
                                      No Login Linked
                                    </span>
                                  )}
                                </td>

                                <td className="px-5 py-3.5 text-center">
                                  {w.isVacant ? (
                                    <span className="inline-flex items-center px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px]">
                                      VACANT
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px]">
                                      ACTIVE
                                    </span>
                                  )}
                                </td>

                                <td className="px-6 py-3.5 text-right">
                                  <button
                                    onClick={() => openEditWorkstationModal(w)}
                                    className="px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-semibold rounded-lg flex items-center gap-1.5 transition-colors text-xs ml-auto shadow-2xs"
                                  >
                                    <Edit3 size={12} /> Assign / Change Doctor
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
      )}

                    {/* ───────────────────────────────────────────────────────────── */}
                    {/* TAB 2: DOCTOR ACCOUNTS & CREDENTIALS */}
                    {/* ───────────────────────────────────────────────────────────── */}
                    {activeTab === 'accounts' && (
                      <div className="space-y-4">
                        {/* Search bar */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                          <div className="relative w-full sm:w-80">
                            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Search username, doctor name, station..."
                              value={userSearch}
                              onChange={(e) => setUserSearch(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                            />
                          </div>
                          <p className="text-xs text-slate-500">
                            Total {filteredUsers.length} user accounts registered
                          </p>
                        </div>

                                    {/* Doctor Accounts Mobile Cards */}
                                    <div className="lg:hidden space-y-3">
                                      {filteredUsers.map((u) => (
                                        <div key={u.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 space-y-3 text-xs">
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                              <p className="font-bold text-slate-900 text-sm truncate">{u.doctorName || '—'}</p>
                                              <p className="font-mono text-slate-500 mt-0.5">@{u.username} • <span className="font-sans font-semibold text-blue-700">{u.role}</span></p>
                                            </div>
                                            <span
                                              className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                                                u.active
                                                  ? 'bg-emerald-100 text-emerald-800'
                                                  : 'bg-red-100 text-red-800'
                                              }`}
                                            >
                                              {u.active ? 'ACTIVE' : 'BLOCKED'}
                                            </span>
                                          </div>

                                          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                              <span className="text-slate-500 shrink-0">Station:</span>
                                              <span className="font-medium text-slate-700 text-right truncate">
                                                {u.workingStation || 'No Station Assigned'}
                                              </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                              <span className="text-slate-500">Password:</span>
                                              {u.mustChangePassword ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-amber-800">
                                                  <Key size={11} /> Reset Required
                                                </span>
                                              ) : (
                                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                                  <CheckCircle size={11} /> Active
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          <div className="flex flex-wrap gap-2">
                                            {u.role === 'DOCTOR' && (
                                              <button
                                                onClick={() => openEditUserModal(u)}
                                                className="flex-1 min-w-[100px] py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors"
                                              >
                                                <Edit3 size={12} /> Edit Station
                                              </button>
                                            )}
                                            <button
                                              onClick={() => confirmResetPassword(u)}
                                              className="flex-1 min-w-[90px] py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors"
                                            >
                                              <Key size={12} /> Reset PW
                                            </button>
                                            {u.active ? (
                                              <button
                                                onClick={() => confirmBlockUser(u)}
                                                className="flex-1 min-w-[80px] py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors"
                                              >
                                                <Ban size={12} /> Block
                                              </button>
                                            ) : (
                                              <button
                                                onClick={() => confirmRestoreUser(u)}
                                                className="flex-1 min-w-[90px] py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors"
                                              >
                                                <CheckCircle size={12} /> Restore
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>

                                    {/* Doctor Accounts Table (Desktop) */}
                                    <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-left text-sm text-slate-600">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                          <tr>
                                            <th className="px-6 py-3.5">Username</th>
                                            <th className="px-6 py-3.5">Doctor Full Name</th>
                                            <th className="px-6 py-3.5">Assigned Workstation (Fixed)</th>
                                            <th className="px-6 py-3.5">Role</th>
                                            <th className="px-6 py-3.5">Account Status</th>
                                            <th className="px-6 py-3.5">Password State</th>
                                            <th className="px-6 py-3.5 text-right">Actions</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                          {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-800">
                        {u.username}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {u.doctorName || '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-xs font-medium">
                        {u.workingStation ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-lg">
                            <Building size={12} className="text-blue-600" />
                            {u.workingStation}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">No Station Assigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${
                            u.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {u.active ? 'Active' : 'Blocked / Deactivated'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {u.mustChangePassword ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800"
                            title="Doctor must change password on their next login"
                          >
                            <Key size={11} /> Reset Required
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                            <CheckCircle size={11} className="text-emerald-600" /> Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {u.role === 'DOCTOR' && (
                            <button
                              onClick={() => openEditUserModal(u)}
                              title="Reassign workstation or edit doctor name"
                              className="px-2.5 py-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-medium flex items-center gap-1 transition-colors"
                            >
                              <Edit3 size={12} /> Edit Station
                            </button>
                          )}

                          <button
                            onClick={() => confirmResetPassword(u)}
                            title="Reset Password to Doctor@123"
                            className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium flex items-center gap-1 transition-colors"
                          >
                            <Key size={12} /> Reset PW
                          </button>

                                        {u.active ? (
                                          <button
                                            onClick={() => confirmBlockUser(u)}
                                            title="Block doctor login access"
                                            className="px-2.5 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-medium flex items-center gap-1 transition-colors"
                                          >
                                            <Ban size={12} /> Block
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => confirmRestoreUser(u)}
                                            title="Unblock and restore login access"
                                            className="px-3 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1 transition-colors shadow-xs"
                                          >
                                            <CheckCircle size={12} /> Restore
                                          </button>
                                        )}
                                    </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
          </div>
              </div>
      )}

              {/* ───────────────────────────────────────────────────────────── */}
              {/* TAB 3: REPORTING PERIODS */}
              {/* ───────────────────────────────────────────────────────────── */}
              {activeTab === 'periods' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        <Calendar size={18} className="text-blue-600" />
                        Monthly Reporting Windows
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Doctors can only submit data for OPEN reporting windows.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={newMonth}
                        onChange={(e) => setNewMonth(Number(e.target.value))}
                        className="flex-1 sm:flex-none px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm sm:text-xs font-semibold text-slate-700 outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                          <option key={m} value={m}>
                            Month {m}
                          </option>
                        ))}
                  </select>
                  <select
                    value={newYear}
                    onChange={(e) => setNewYear(Number(e.target.value))}
                    className="flex-1 sm:flex-none px-3 py-2.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm sm:text-xs font-semibold text-slate-700 outline-none"
                  >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 1 + i).map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleCreatePeriod}
                    className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-xl text-sm sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Plus size={14} /> Open Month
                  </button>
                </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
            {periods.map((p) => (
              <div
                key={p.id}
                className={`p-4 rounded-xl border transition-all ${p.status === 'OPEN'
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                  } flex items-center justify-between`}
              >
                <div>
                  <p className="font-bold text-slate-800 text-base">
                    Month {p.month} / {p.year}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 mt-1 text-[11px] font-bold rounded-full ${p.status === 'OPEN'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                      }`}
                  >
                    {p.status === 'OPEN' ? 'ACTIVE & OPEN' : 'CLOSED'}
                  </span>
                </div>

                <div>
                  {p.status === 'OPEN' ? (
                    <button
                      onClick={() => confirmClosePeriod(p)}
                      className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Close Window
                    </button>
                  ) : (
                    <button
                      onClick={() => confirmReopenPeriod(p)}
                      className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <RotateCcw size={12} /> Reopen
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 1: ADD DOCTOR ACCOUNT */}
        {/* ───────────────────────────────────────────────────────────── */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Create New Doctor Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assign a login credential to one of the 25 fixed Amravati workstations.
                </p>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fixed Working Station / Facility <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={newUser.workingStation}
                    onChange={(e) => handleSelectWorkstationForNewUser(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {FIXED_WORKSTATIONS_MASTER.map((m) => (
                      <option key={`${m.order}-${m.name}`} value={m.name}>
                        #{m.order} - {m.name} ({m.block} • {m.facilityType})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Workstations are strictly fixed to Amravati District sequence (1 to 25).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. kiran.chavan"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Minimum 6 characters"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    The doctor will be prompted to reset this temporary password on their first login.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor / Officer Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DR. KIRAN CHAVAN"
                    value={newUser.doctorName}
                    onChange={(e) => setNewUser({ ...newUser, doctorName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-500 uppercase">Block / Taluka</span>
                    <span className="text-xs font-bold text-slate-800">{newUser.block}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-500 uppercase">Facility Type</span>
                    <span className="text-xs font-bold text-slate-800">{newUser.facilityType}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Create & Assign Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 2: EDIT WORKSTATION DOCTOR ASSIGNMENT */}
        {/* ───────────────────────────────────────────────────────────── */}
        {showWorkstationModal && selectedStation && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-bold rounded">
                    Seq #{selectedStation.displayOrder}
                  </span>
                  <h3 className="text-lg font-bold text-slate-800">
                    {selectedStation.workingStation}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Block: <strong>{selectedStation.block}</strong> • Type: <strong>{selectedStation.facilityType}</strong> (Fixed Workstation)
                </p>
              </div>

              <form onSubmit={handleSaveWorkstation} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Doctor / Officer Full Name
                  </label>
                  <input
                    type="text"
                    required={!stationForm.isVacant}
                    placeholder="e.g. DR. KIRAN CHAVAN"
                    value={stationForm.doctorName}
                    onChange={(e) => setStationForm({ ...stationForm, doctorName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Link Login Account (Doctor Username)
                      </label>
                      <select
                        value={stationForm.userId}
                        onChange={(e) => setStationForm({ ...stationForm, userId: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">— No User Login Linked (Offline / Paper Reporting) —</option>
                        {users
                          .filter((u) => u.role === 'DOCTOR')
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              @{u.username} ({u.doctorName || 'No Name'})
                            </option>
                          ))}
                      </select>
                      <p className="text-[11px] text-slate-500 mt-1">
                        When linked, this doctor will automatically submit reports for {selectedStation.workingStation}.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={stationForm.isVacant}
                          onChange={(e) => {
                            const checked = e.target.checked
                            setStationForm({
                              ...stationForm,
                              isVacant: checked,
                              doctorName: checked && (!stationForm.doctorName || stationForm.doctorName === 'VACANT')
                                ? 'VACANT'
                                : stationForm.doctorName,
                            })
                          }}
                          className="w-4 h-4 text-amber-600 rounded"
                        />
                    <span className="text-xs font-bold text-slate-800">
                      Mark Workstation as VACANT
                    </span>
                  </label>

                  {stationForm.isVacant && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Deputed Doctor / Temporary Coverage (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. KAMINI KHADSE"
                        value={stationForm.deputedTo}
                        onChange={(e) => setStationForm({ ...stationForm, deputedTo: e.target.value })}
                        className="w-full px-3 py-1.5 border rounded-lg text-xs outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowWorkstationModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Save Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ───────────────────────────────────────────────────────────── */}
        {/* MODAL 3: EDIT DOCTOR & REASSIGN WORKSTATION */}
        {/* ───────────────────────────────────────────────────────────── */}
        {showEditUserModal && selectedUser && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Edit Doctor & Reassign Workstation
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update details for account <strong>@{selectedUser.username}</strong>
                </p>
              </div>

              <form onSubmit={handleSaveEditUser} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Fixed Workstation (Amravati Master List)
                  </label>
                  <select
                    value={editUserForm.workingStation}
                    onChange={(e) => {
                      const master = FIXED_WORKSTATIONS_MASTER.find((m) => m.name === e.target.value)
                      const st = workstations.find((w) => w.workingStation === e.target.value)
                      setEditUserForm({
                        ...editUserForm,
                        workstationId: st ? String(st.id) : '',
                        workingStation: e.target.value,
                        block: master ? master.block : editUserForm.block,
                        facilityType: master ? master.facilityType : editUserForm.facilityType,
                      })
                    }}
                    className="w-full px-3 py-2 border rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {FIXED_WORKSTATIONS_MASTER.map((m) => (
                      <option key={`${m.order}-${m.name}`} value={m.name}>
                        #{m.order} - {m.name} ({m.block} • {m.facilityType})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Doctors cannot edit their assigned workstation. Reassigning here updates where their returns are filed.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Doctor Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DR. KIRAN CHAVAN"
                    value={editUserForm.doctorName}
                    onChange={(e) => setEditUserForm({ ...editUserForm, doctorName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    New Password (Optional, leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    placeholder="Leave empty to keep current password"
                    value={editUserForm.password}
                    onChange={(e) => setEditUserForm({ ...editUserForm, password: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowEditUserModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        <Modal
          isOpen={confirmModal.open}
          title={confirmModal.title}
          message={confirmModal.message}
          confirmText={confirmModal.confirmText}
          confirmVariant={confirmModal.confirmVariant}
          onConfirm={async () => {
            if (confirmModal.action) {
              await confirmModal.action()
            }
            closeConfirmModal()
          }}
          onCancel={closeConfirmModal}
        />
      </div>
      )
}
