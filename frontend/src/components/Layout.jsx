import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { changePassword as apiChangePassword } from '../services/api'
import Toast from './Toast'
import {
  LayoutDashboard,
  FileText,
  History,
  Users,
  Calendar,
  Trophy,
  Download,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Key,
  Eye,
  EyeOff,
} from 'lucide-react'

const doctorLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/report', label: 'Monthly Report', icon: FileText },
  { to: '/report/history', label: 'History', icon: History },
]

const seniorLinks = [
  { to: '/senior', label: 'Senior Dashboard', icon: LayoutDashboard },
  { to: '/senior/camp', label: 'Camp Programme', icon: Calendar },
  { to: '/senior/achievement', label: 'Achievement', icon: Trophy },
  { to: '/senior/export', label: 'Excel Export', icon: Download },
  { to: '/senior/users', label: 'User Management', icon: Users },
]

function SidebarLink({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 lg:py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
          ? 'bg-blue-600 text-white'
          : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  )
}

function BottomNavLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex flex-col items-center justify-center gap-1 flex-1 min-w-0 py-2 px-1 text-[10px] font-semibold transition-colors ${isActive
          ? 'text-blue-600'
          : 'text-slate-500 hover:text-slate-800'
        }`
      }
    >
      <Icon size={20} className="shrink-0" />
      <span className="truncate max-w-full">{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout, isSenior } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  // Change Password Modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pwdLoading, setPwdLoading] = useState(false)
  const [pwdError, setPwdError] = useState('')
  const [toast, setToast] = useState(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeSidebar = () => setSidebarOpen(false)

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwdError('')

    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New password and confirm password do not match.')
      return
    }
    if (oldPassword === newPassword) {
      setPwdError('New password must be different from current password.')
      return
    }

    setPwdLoading(true)
    try {
      await apiChangePassword(oldPassword, newPassword)
      setShowPasswordModal(false)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setToast({ type: 'success', message: 'Password updated successfully!' })
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Failed to change password. Please check your current password.')
    } finally {
      setPwdLoading(false)
    }
  }

  return (
    <div className="flex h-dvh bg-slate-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-[1px]"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 sm:w-64 max-w-[85vw] bg-slate-900 flex flex-col transform transition-transform duration-200 ease-in-out pb-[env(safe-area-inset-bottom)] ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-700 shrink-0 pt-[env(safe-area-inset-top)]">
          <h1 className="text-xl font-bold text-white tracking-tight">
            Dr<span className="text-blue-400">.Excel</span>
          </h1>
          <button
            onClick={closeSidebar}
            aria-label="Close menu"
            className="lg:hidden p-2 -mr-2 text-slate-400 hover:text-white rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {/* Doctor links always visible */}
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Doctor
          </p>
          {doctorLinks.map((link) => (
            <SidebarLink key={link.to} {...link} onClick={closeSidebar} />
          ))}

          {/* Senior links only for seniors */}
          {isSenior && (
            <>
              <div className="my-4 border-t border-slate-700" />
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Senior
              </p>
              {seniorLinks.map((link) => (
                <SidebarLink key={link.to} {...link} onClick={closeSidebar} />
              ))}
            </>
          )}
        </nav>

        {/* User info at bottom */}
        <div className="p-4 border-t border-slate-700">
          <div className="text-sm text-slate-300 truncate">
            {user?.doctorName || user?.username}
          </div>
          <div className="text-xs text-slate-500 capitalize">
            {user?.role?.toLowerCase()}
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Top bar */}
        <header className="h-14 sm:h-16 bg-white border-b border-slate-200 flex items-center justify-between px-3 sm:px-4 lg:px-6 shrink-0 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu size={22} />
            </button>
            <span className="lg:hidden text-lg font-bold text-slate-900 tracking-tight truncate">
              Dr<span className="text-blue-600">.Excel</span>
            </span>
          </div>

          <div className="hidden lg:block" />

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm shrink-0">
                {(user?.doctorName || user?.username || 'U')[0].toUpperCase()}
              </div>
              <span className="hidden sm:inline font-medium max-w-44 truncate">
                {user?.doctorName || user?.username}
              </span>
              <ChevronDown size={16} className="shrink-0" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-xl shadow-xl border border-slate-200 z-20 py-1.5 divide-y divide-slate-100">
                  <div className="px-4 py-2.5">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {user?.doctorName || user?.username}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">
                      @{user?.username}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setUserMenuOpen(false)
                        setPwdError('')
                        setOldPassword('')
                        setNewPassword('')
                        setConfirmPassword('')
                        setShowPasswordModal(true)
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm sm:text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                    >
                      <Key size={15} />
                      Change Password
                    </button>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm sm:text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 lg:p-6">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-white border-t border-slate-200 flex items-stretch justify-around px-1 shrink-0 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(15,23,42,0.04)]"
        >
          {isSenior ? (
            <>
              <BottomNavLink to="/senior" label="Dashboard" icon={LayoutDashboard} />
              <BottomNavLink to="/senior/camp" label="Camp" icon={Calendar} />
              <BottomNavLink to="/senior/export" label="Export" icon={Download} />
              <BottomNavLink to="/senior/users" label="Users" icon={Users} />
              <button
                onClick={() => setSidebarOpen(true)}
                className="flex flex-col items-center justify-center gap-1 flex-1 min-w-0 py-2 px-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                <Menu size={20} className="shrink-0" />
                <span>More</span>
              </button>
            </>
          ) : (
            <>
              <BottomNavLink to="/dashboard" label="Dashboard" icon={LayoutDashboard} />
              <BottomNavLink to="/report" label="Report" icon={FileText} />
              <BottomNavLink to="/report/history" label="History" icon={History} />
            </>
          )}
        </nav>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Key size={18} />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  Change Password
                </h3>
              </div>
              <button
                onClick={() => setShowPasswordModal(false)}
                aria-label="Close modal"
                className="p-1.5 -mr-1.5 text-slate-400 hover:text-slate-600 text-xl leading-none rounded-lg"
              >
                &times;
              </button>
            </div>

            {pwdError && (
              <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {pwdError}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showOld ? 'text' : 'password'}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                    placeholder="Enter current password"
                    className="w-full pl-3 pr-10 py-2.5 sm:py-2 border rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld(!showOld)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3 pr-10 py-2.5 sm:py-2 border rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Confirm new password"
                    className="w-full pl-3 pr-10 py-2.5 sm:py-2 border rounded-xl text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 text-sm sm:text-xs font-medium rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwdLoading}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-blue-600 text-white text-sm sm:text-xs font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  {pwdLoading ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
