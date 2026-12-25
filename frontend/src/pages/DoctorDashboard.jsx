import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyReport, getProfile, getActivePeriod } from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { FileText, History, Calendar, Stethoscope, AlertCircle, CheckCircle2, Lock } from 'lucide-react'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [profile, setProfile] = useState(null)
  const [report, setReport] = useState(null)
  const [activePeriod, setActivePeriod] = useState(null)
  const [loading, setLoading] = useState(true)
  const [successBanner, setSuccessBanner] = useState(location.state?.message || null)

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, periodRes] = await Promise.allSettled([
          getProfile(),
          getActivePeriod(),
        ])
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data)

        if (periodRes.status === 'fulfilled' && periodRes.value.data) {
          const currentPeriod = periodRes.value.data
          setActivePeriod(currentPeriod)
          try {
            const reportRes = await getMyReport(currentPeriod.month, currentPeriod.year)
            setReport(reportRes.data)
          } catch {
            // report not started or failed
          }
        }
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const monthName = activePeriod
    ? new Date(activePeriod.year, activePeriod.month - 1).toLocaleString(
        'default',
        { month: 'long' }
      )
    : null

  const isSubmitted = report?.status === 'SUBMITTED'

  const stats = [
    {
      label: 'OPD Patients',
      value: report?.opd?.opdPatientsExamined ?? '—',
      icon: Stethoscope,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Cataract Surgeries',
      value: report?.opd?.cataractSurgery ?? '—',
      icon: Stethoscope,
      color: 'bg-green-50 text-green-700',
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
      {/* Success Notification if redirected after submit */}
      {successBanner && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3.5 sm:px-5 sm:py-4 rounded-xl flex items-start sm:items-center justify-between gap-3 text-sm shadow-sm animate-fade-in">
          <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-medium leading-snug">{successBanner}</span>
          </div>
          <button
            onClick={() => setSuccessBanner(null)}
            className="text-emerald-700 hover:text-emerald-950 font-bold text-xs px-2 py-1 rounded-md hover:bg-emerald-100 transition-colors shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Welcome */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 leading-tight">
          Welcome, {user?.doctorName || user?.username}
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Here's your reporting overview for the current period.
        </p>
      </div>

      {/* Current Period */}
      {activePeriod ? (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                <Calendar size={20} className="text-blue-700" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-800">
                  {monthName} {activePeriod.year}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">Active Monthly Reporting Window</p>
              </div>
            </div>
            <StatusBadge status={report?.status || 'PENDING'} />
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                <AlertCircle size={20} className="text-amber-700" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-800">
                  No Reporting Window Open
                </h2>
                <p className="text-xs sm:text-sm text-amber-800">
                  The administrator has not opened a reporting window yet.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-amber-200 text-amber-900 rounded-full text-xs font-bold">
              WINDOW CLOSED
            </span>
          </div>
        </div>
      )}

      {/* Prominent Completion & Lock Notice when Submitted */}
      {isSubmitted && (
        <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 mt-0.5">
              <CheckCircle2 size={22} className="sm:w-[26px] sm:h-[26px]" />
            </div>
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-emerald-950">
                  Report Completed & Locked
                </h3>
                <span className="px-2.5 sm:px-3 py-0.5 bg-emerald-200 text-emerald-900 text-xs font-bold rounded-full">
                  SUBMITTED
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900">
                Your monthly report for <strong>{monthName} {activePeriod?.year}</strong> was successfully submitted on{' '}
                {report.submittedAt ? new Date(report.submittedAt).toLocaleDateString() : 'recently'}.
              </p>
              <div className="mt-3 p-3 sm:p-3.5 bg-white/90 rounded-xl border border-emerald-200 text-xs text-slate-700 flex items-start gap-2.5">
                <Lock size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong>Need to make any edits or changes?</strong> The report is permanently locked once submitted. If any correction is required, please contact Senior Doctor / Admin (<strong>K.H. Bhatkar</strong>) to reopen your return. Once reopened by the admin, you will be able to edit and resubmit it.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {report && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm"
            >
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${stat.color}`}
                >
                  <stat.icon size={18} className="sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-slate-500 truncate">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {isSubmitted ? (
          <div className="flex items-center justify-center sm:justify-start gap-2 px-5 py-3 sm:py-2.5 bg-emerald-100 text-emerald-900 font-bold rounded-xl text-sm border border-emerald-300 shadow-xs">
            <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
            Report Completed & Locked
          </div>
        ) : (
          <button
            onClick={() => navigate('/report')}
            disabled={!activePeriod}
            className="flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold sm:font-medium rounded-xl text-sm transition-colors shadow-xs"
          >
            <FileText size={18} />
            {!activePeriod ? 'Reporting Window Closed' : 'Fill Monthly Report'}
          </button>
        )}

        <button
          onClick={() => navigate('/report/history')}
          className="flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm transition-colors"
        >
          <History size={18} />
          View History
        </button>
      </div>
    </div>
  )
}
