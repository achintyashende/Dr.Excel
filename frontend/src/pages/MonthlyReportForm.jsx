import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  getMyReport,
  getActivePeriod,
  savePatient40Plus,
  saveOpd,
  saveSchool,
  saveExtension,
  addStudentRecord,
  updateStudentRecord,
  deleteStudentRecord,
  submitReport,
} from '../services/api'
import NumberInput from '../components/NumberInput'
import Toast from '../components/Toast'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import {
  Save,
  Send,
  Plus,
  Trash2,
  Calendar,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Lock,
  Eye,
  AlertCircle,
  AlertTriangle,
  Building,
} from 'lucide-react'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const TABS = [
  '1) 40+ Patients',
  '2) OPD Report',
  '3) School Report',
  '4) C-Extension',
  '5) Students Refraction',
  '6) Review & Final Submit',
]

export default function MonthlyReportForm() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [month, setMonth] = useState(null)
  const [year, setYear] = useState(null)
  const [periodId, setPeriodId] = useState(null)
  const [noActivePeriod, setNoActivePeriod] = useState(false)
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false)
  const [validationErrors, setValidationErrors] = useState([])
  const [validationErrorModalOpen, setValidationErrorModalOpen] = useState(false)

  // Report State
  const [reportData, setReportData] = useState(null)
  const [patient40, setPatient40] = useState({
    examinedMale: 0,
    examinedFemale: 0,
    presbyopiaMale: 0,
    presbyopiaFemale: 0,
    freeSpectaclesMale: 0,
    freeSpectaclesFemale: 0,
  })

  const [opd, setOpd] = useState({
    opdPatientsExamined: 0,
    refractiveError: 0,
    cataractFound: 0,
    cataractSurgery: 0,
    cataractWaiting: 0,
    studentsExamined: 0,
    studentsWithRe: 0,
    freeSpectaclesProvided: 0,
    diabeticRetinopathy: 0,
    glaucoma: 0,
    squint: 0,
    rop: 0,
  })

  const [school, setSchool] = useState({
    schoolsExaminedMonth: 0,
    studentsMaleMonth: 0,
    studentsFemaleMonth: 0,
    refractionMaleMonth: 0,
    refractionFemaleMonth: 0,
  })

  const [extension, setExtension] = useState({
    preVaLt636: 0,
    preVa624To636: 0,
    preVa612To624: 0,
    preVa66To612: 0,
    postVaLt636: 0,
    postVa624To636: 0,
    postVa612To624: 0,
    postVa66To612: 0,
    convVaLt636: 0,
    convVa624To636: 0,
    convVa612To624: 0,
    convVa66To612: 0,
  })

  const [students, setStudents] = useState([])
  const [newStudent, setNewStudent] = useState({
    studentName: '',
    studentClass: '',
    age: '',
    gender: 'M',
    schoolName: '',
    guardianContact: '',
    rightSph: '0.0',
    rightCyl: '0.0',
    rightAxis: '0',
    rightVa: '6/6',
    leftSph: '0.0',
    leftCyl: '0.0',
    leftAxis: '0',
    leftVa: '6/6',
  })

  const isLocked = reportData?.status === 'SUBMITTED'

  useEffect(() => {
    async function init() {
      const paramMonth = parseInt(searchParams.get('month'), 10)
      const paramYear = parseInt(searchParams.get('year'), 10)
      if (
        !isNaN(paramMonth) &&
        paramMonth >= 1 &&
        paramMonth <= 12 &&
        !isNaN(paramYear) &&
        paramYear >= 2000 &&
        paramYear <= 2100
      ) {
        setMonth(paramMonth)
        setYear(paramYear)
        setNoActivePeriod(false)
      } else {
        try {
          const res = await getActivePeriod()
          if (res.data && res.data.month && res.data.year) {
            setMonth(res.data.month)
            setYear(res.data.year)
            if (res.data.id) setPeriodId(res.data.id)
            setNoActivePeriod(false)
          } else {
            setNoActivePeriod(true)
            setLoading(false)
          }
        } catch (err) {
          console.error(err)
          setNoActivePeriod(true)
          setLoading(false)
        }
      }
    }
    init()
  }, [searchParams])

  useEffect(() => {
    if (month && year) {
      loadReport(month, year)
    }
  }, [month, year])

  const loadReport = async (m = month, y = year) => {
    try {
      setLoading(true)
      const res = await getMyReport(m, y)
      const rep = res.data
      setReportData(rep)
      if (rep.periodId) setPeriodId(rep.periodId)
      if (rep.patient40Plus) setPatient40(rep.patient40Plus)
      if (rep.opd) setOpd(rep.opd)
      if (rep.school) setSchool(rep.school)
      if (rep.extension) setExtension(rep.extension)
      if (rep.studentRecords) setStudents(rep.studentRecords)
    } catch (err) {
      console.error(err)
      setToast({ type: 'error', message: 'Failed to load report for selected period' })
    } finally {
      setLoading(false)
    }
  }

  // Calculations & Totals
  const patient40ExaminedTotal = (Number(patient40.examinedMale) || 0) + (Number(patient40.examinedFemale) || 0)
  const patient40PresbyopiaTotal = (Number(patient40.presbyopiaMale) || 0) + (Number(patient40.presbyopiaFemale) || 0)
  const patient40SpectaclesTotal = (Number(patient40.freeSpectaclesMale) || 0) + (Number(patient40.freeSpectaclesFemale) || 0)

  // Cross-Sheet Metrics for OPD (Sheet 2), School Report (Sheet 3), and Students Refraction (Sheet 5)
  const opdStudentsExamined = Number(opd.studentsExamined) || 0
  const opdStudentsWithRe = Number(opd.studentsWithRe) || 0

  const schoolStudentsMale = Number(school.studentsMaleMonth) || 0
  const schoolStudentsFemale = Number(school.studentsFemaleMonth) || 0
  const schoolStudentsTotal = schoolStudentsMale + schoolStudentsFemale

  const schoolRefractionMale = Number(school.refractionMaleMonth) || 0
  const schoolRefractionFemale = Number(school.refractionFemaleMonth) || 0
  const schoolRefractionTotal = schoolRefractionMale + schoolRefractionFemale

  const studentRecordsCount = students.length

  // Validation Rules:
  // 1. OPD Students Examined must equal School Report Total Students Examined (Male + Female)
  const isStudentsExaminedMatch = opdStudentsExamined === schoolStudentsTotal

  // 2. OPD Students with RE must equal School Report Total Refraction (Male + Female)
  const isStudentsWithReMatch = opdStudentsWithRe === schoolRefractionTotal

  // 3. Tab 5 Students Refraction total records must equal Students Examined
  const isTab5RecordsMatch = studentRecordsCount === opdStudentsExamined

  const hasValidationErrors = !isStudentsExaminedMatch || !isStudentsWithReMatch || !isTab5RecordsMatch

  const resolvePeriodId = async () => {
    if (periodId) return periodId
    if (reportData?.periodId) return reportData.periodId
    try {
      const res = await getActivePeriod()
      if (res.data?.id) {
        setPeriodId(res.data.id)
        return res.data.id
      }
    } catch (e) {
      console.error('Failed to resolve period ID', e)
    }
    return null
  }

  const saveCurrentTab = async () => {
    if (isLocked) return
    const targetPeriodId = await resolvePeriodId()
    if (!targetPeriodId) {
      setToast({ type: 'error', message: 'Unable to identify active reporting period' })
      return
    }
    if (activeTab === 0) {
      await savePatient40Plus(targetPeriodId, patient40)
    } else if (activeTab === 1) {
      await saveOpd(targetPeriodId, opd)
    } else if (activeTab === 2) {
      await saveSchool(targetPeriodId, school)
    } else if (activeTab === 3) {
      await saveExtension(targetPeriodId, extension)
    }
  }

  const handleSaveDraft = async () => {
    try {
      setSaving(true)
      await saveCurrentTab()
      setToast({ type: 'success', message: 'Draft saved successfully!' })
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to save draft' })
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAndNext = async () => {
    // Validation check on Tab 3 (School Report):
    // Counts must match Tab 2 (OPD Report) to proceed to Tab 4
    if (activeTab === 2) {
      if (!isStudentsExaminedMatch) {
        setToast({
          type: 'error',
          message: `Students Examined count does not match! Tab 2 (OPD) is ${opdStudentsExamined}, but Tab 3 total is ${schoolStudentsTotal} (${schoolStudentsMale} Male + ${schoolStudentsFemale} Female). You cannot proceed until counts match.`,
        })
        try {
          setSaving(true)
          await saveCurrentTab()
        } catch (e) { } finally {
          setSaving(false)
        }
        return
      }

      if (!isStudentsWithReMatch) {
        setToast({
          type: 'error',
          message: `Students with RE count does not match! Tab 2 (OPD) is ${opdStudentsWithRe}, but Tab 3 refraction total is ${schoolRefractionTotal} (${schoolRefractionMale} Male + ${schoolRefractionFemale} Female). You cannot proceed until counts match.`,
        })
        try {
          setSaving(true)
          await saveCurrentTab()
        } catch (e) { } finally {
          setSaving(false)
        }
        return
      }
    }

    // Validation check on Tab 5 (Students Refraction):
    // Total student records must match Students Examined to proceed to final review
    if (activeTab === 4) {
      if (!isTab5RecordsMatch) {
        setToast({
          type: 'error',
          message: `Total student records added (${studentRecordsCount}) does not match Students Examined count (${opdStudentsExamined}). You cannot proceed until records match.`,
        })
        return
      }
    }

    try {
      setSaving(true)
      await saveCurrentTab()
      setToast({ type: 'success', message: 'Saved! Proceeding to next sheet...' })
      setActiveTab((prev) => Math.min(prev + 1, TABS.length - 1))
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to save changes' })
    } finally {
      setSaving(false)
    }
  }

  const handleTabClick = (targetIdx) => {
    // Navigating back to earlier tabs is always allowed
    if (targetIdx <= activeTab) {
      setActiveTab(targetIdx)
      return
    }

    // If attempting to navigate past Tab 3 (to Tab 4, 5, or 6):
    if (targetIdx >= 3) {
      if (!isStudentsExaminedMatch) {
        setToast({
          type: 'error',
          message: `Cannot proceed: Students Examined in Tab 3 (${schoolStudentsTotal}) does not match Tab 2 (${opdStudentsExamined}). Total of Male + Female must equal ${opdStudentsExamined}.`,
        })
        setActiveTab(2)
        return
      }
      if (!isStudentsWithReMatch) {
        setToast({
          type: 'error',
          message: `Cannot proceed: Refraction total in Tab 3 (${schoolRefractionTotal}) does not match Tab 2 (${opdStudentsWithRe}). Total of Male + Female must equal ${opdStudentsWithRe}.`,
        })
        setActiveTab(2)
        return
      }
    }

    // If attempting to go to Tab 6 (Review & Final Submit):
    if (targetIdx === 5) {
      if (!isTab5RecordsMatch) {
        setToast({
          type: 'error',
          message: `Cannot proceed: Sheet 5 has ${studentRecordsCount} student record(s), but must have ${opdStudentsExamined} to match Students Examined from Tab 2.`,
        })
        setActiveTab(4)
        return
      }
    }

    setActiveTab(targetIdx)
  }

  const handleAddStudent = async (e) => {
    e.preventDefault()
    if (!newStudent.studentName) return
    const targetPeriodId = await resolvePeriodId()
    if (!targetPeriodId) {
      setToast({ type: 'error', message: 'Unable to identify active reporting period' })
      return
    }
    try {
      const res = await addStudentRecord(targetPeriodId, {
        ...newStudent,
        academicYear: `${year}-${String(year + 1).slice(-2)}`,
        recordMonth: `${year}-${String(month).padStart(2, '0')}-01`,
        headquarters: reportData?.workingStation || 'HQ',
        block: reportData?.workingStation || 'HQ',
        age: Number(newStudent.age) || null,
      })
      setStudents([...students, res.data])
      setNewStudent({
        studentName: '',
        studentClass: '',
        age: '',
        gender: 'M',
        schoolName: '',
        guardianContact: '',
        rightSph: '0.0',
        rightCyl: '0.0',
        rightAxis: '0',
        rightVa: '6/6',
        leftSph: '0.0',
        leftCyl: '0.0',
        leftAxis: '0',
        leftVa: '6/6',
      })
      setToast({ type: 'success', message: 'Student prescription record added!' })
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to add student record' })
    }
  }

  const handleDeleteStudent = async (studentId) => {
    if (isLocked) return
    const targetPeriodId = await resolvePeriodId()
    if (!targetPeriodId) return
    try {
      await deleteStudentRecord(targetPeriodId, studentId)
      setStudents(students.filter((s) => s.id !== studentId))
      setToast({ type: 'success', message: 'Student record removed' })
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete student record' })
    }
  }

  // Check validation rules only when user attempts to submit
  const handleAttemptSubmit = () => {
    const errors = []

    if (opdStudentsExamined !== schoolStudentsTotal) {
      errors.push({
        title: 'Students Examined Mismatch',
        msg: `OPD Report (Sheet 2) has ${opdStudentsExamined}, but School Report (Sheet 3) has ${schoolStudentsTotal} (${schoolStudentsMale} Male + ${schoolStudentsFemale} Female). Both totals must be equal.`,
        tab: 1,
      })
    }

    if (opdStudentsWithRe !== schoolRefractionTotal) {
      errors.push({
        title: 'Students with RE Mismatch',
        msg: `OPD Report (Sheet 2) has ${opdStudentsWithRe}, but School Report (Sheet 3) has ${schoolRefractionTotal} (${schoolRefractionMale} Male + ${schoolRefractionFemale} Female). Both totals must be equal.`,
        tab: 1,
      })
    }

    if (studentRecordsCount !== opdStudentsExamined) {
      errors.push({
        title: 'Sheet 5 Student Records Mismatch',
        msg: `Sheet 5 (Students Refraction) currently has ${studentRecordsCount} student record(s), but Students Examined is ${opdStudentsExamined}. Total records in Sheet 5 must match Students Examined.`,
        tab: 4,
      })
    }

    if (errors.length > 0) {
      setValidationErrors(errors)
      setValidationErrorModalOpen(true)
      return
    }

    setConfirmSubmitOpen(true)
  }

  // Final Submit of entire month across all 5 sheets
  const handleSubmit = async () => {
    const targetPeriodId = await resolvePeriodId()
    if (!targetPeriodId) {
      setToast({ type: 'error', message: 'Unable to identify active reporting period for submission' })
      return
    }
    try {
      setSaving(true)
      // Save all active tabs first
      await Promise.all([
        savePatient40Plus(targetPeriodId, patient40),
        saveOpd(targetPeriodId, opd),
        saveSchool(targetPeriodId, school),
        saveExtension(targetPeriodId, extension),
      ])
      // Submit and lock
      await submitReport(targetPeriodId)
      setConfirmSubmitOpen(false)
      navigate('/dashboard', {
        state: {
          submittedSuccess: true,
          message: `Monthly report for ${MONTHS[(month || 1) - 1]} ${year} was submitted and locked successfully!`
        }
      })
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to submit report'
      setToast({ type: 'error', message: errMsg })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  if (noActivePeriod || !month || !year) {
    return (
      <div className="max-w-xl mx-auto my-16 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
        <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto">
          <Lock size={26} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">No Reporting Window Open</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            The Senior Doctor has not opened a monthly reporting window yet. Doctors can only fill reports for the month opened by administration.
          </p>
        </div>
        <div className="pt-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (isLocked) {
    return (
      <div className="max-w-xl mx-auto my-14 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-6 shadow-sm">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={32} />
        </div>
        <div>
          <span className="px-3.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
            REPORT COMPLETED & LOCKED
          </span>
          <h2 className="text-2xl font-bold text-slate-800 mt-3">
            Monthly Report for {MONTHS[(month || 1) - 1]} {year}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Submitted on {reportData?.submittedAt ? new Date(reportData.submittedAt).toLocaleDateString() : 'recently'}.
          </p>
        </div>

        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-left text-sm text-amber-900 flex items-start gap-3">
          <Lock size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-950">Editing is locked</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              This report has been submitted and locked. If you need to make any corrections or edits, please ask the administrator (Senior Doctor <strong>K.H. Bhatkar</strong>) to reopen your return. Once reopened by the admin, you will be able to edit and resubmit it.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-medium rounded-xl text-sm transition-colors shadow-xs"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/report/history')}
            className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm transition-colors"
          >
            View History
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Monthly Doctor Report</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-sm font-semibold text-slate-700">
              {reportData?.doctorName || 'Doctor'}
            </span>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md border border-slate-200/80"
              title="Assigned Fixed Workstation (Admin Controlled - Read Only)"
            >
              <Building size={12} className="text-blue-600 shrink-0" />
              <span>{reportData?.workingStation || 'HQ'}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold rounded-xl border border-slate-200/80 shadow-xs">
            <Calendar size={15} className="text-blue-600 shrink-0" />
            <span>{MONTHS[month - 1]} {year}</span>
          </div>

          <StatusBadge status={reportData?.status || 'DRAFT'} />
        </div>
      </div>

      {/* Mobile step progress bar */}
      <div className="sm:hidden flex items-center justify-between text-xs font-semibold text-slate-600 px-0.5">
        <span>Step {activeTab + 1} of {TABS.length}</span>
        <span className="text-blue-600 truncate max-w-[65%]">{TABS[activeTab]}</span>
      </div>

      {/* Step Indicator Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
        {TABS.map((tab, idx) => {
          const isReview = idx === 5
          return (
            <button
              key={idx}
              onClick={() => handleTabClick(idx)}
              className={`py-2.5 sm:py-3 px-3 sm:px-3.5 font-semibold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${activeTab === idx
                ? isReview
                  ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-xl'
                  : 'border-blue-600 text-blue-700 bg-blue-50/40 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
            >
              {isReview && <Lock size={14} className="text-emerald-600" />}
              <span>{tab}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Body */}
      <div className="bg-white p-4 sm:p-6 lg:p-7 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 sm:space-y-6">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading form data...</div>
        ) : (
          <>
            {/* TAB 1: 40+ PATIENTS */}
            {activeTab === 0 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Sheet 1: 40+ Year Patients Presbyopic Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step 1 of 5 • Enter counts for 40+ examination, presbyopia cases, and spectacle distribution
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Examined */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">No. of Persons Examined (40+)</h4>
                    <NumberInput
                      label="Male"
                      value={patient40.examinedMale}
                      onChange={(v) => setPatient40({ ...patient40, examinedMale: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Female"
                      value={patient40.examinedFemale}
                      onChange={(v) => setPatient40({ ...patient40, examinedFemale: v })}
                      disabled={isLocked}
                    />
                    <div className="pt-2 border-t flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Examined:</span>
                      <span>{patient40ExaminedTotal}</span>
                    </div>
                  </div>

                  {/* Presbyopia */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Persons with Presbyopia (40+)</h4>
                    <NumberInput
                      label="Male"
                      value={patient40.presbyopiaMale}
                      onChange={(v) => setPatient40({ ...patient40, presbyopiaMale: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Female"
                      value={patient40.presbyopiaFemale}
                      onChange={(v) => setPatient40({ ...patient40, presbyopiaFemale: v })}
                      disabled={isLocked}
                    />
                    <div className="pt-2 border-t flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Presbyopia:</span>
                      <span>{patient40PresbyopiaTotal}</span>
                    </div>
                  </div>

                  {/* Free Spectacles */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Distribution of Free Spectacles</h4>
                    <NumberInput
                      label="Male"
                      value={patient40.freeSpectaclesMale}
                      onChange={(v) => setPatient40({ ...patient40, freeSpectaclesMale: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Female"
                      value={patient40.freeSpectaclesFemale}
                      onChange={(v) => setPatient40({ ...patient40, freeSpectaclesFemale: v })}
                      disabled={isLocked}
                    />
                    <div className="pt-2 border-t flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Free Spectacles:</span>
                      <span>{patient40SpectaclesTotal}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: OPD REPORT */}
            {activeTab === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Sheet 2: Monitoring of Activities of Ophthalmic Officers (OPD)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step 2 of 5 • OPD examination, cataract surgeries, school screening, and other eye diseases
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* General OPD */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">OPD & Refractive Error</h4>
                    <NumberInput
                      label="OPD Patients Examined"
                      value={opd.opdPatientsExamined}
                      onChange={(v) => setOpd({ ...opd, opdPatientsExamined: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Refractive Error"
                      value={opd.refractiveError}
                      onChange={(v) => setOpd({ ...opd, refractiveError: v })}
                      disabled={isLocked}
                    />
                  </div>

                  {/* Cataract */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Cataract Metrics</h4>
                    <NumberInput
                      label="Found with Cataract"
                      value={opd.cataractFound}
                      onChange={(v) => setOpd({ ...opd, cataractFound: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Underwent Cataract Surgery"
                      value={opd.cataractSurgery}
                      onChange={(v) => setOpd({ ...opd, cataractSurgery: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Still on Waiting List"
                      value={opd.cataractWaiting}
                      onChange={(v) => setOpd({ ...opd, cataractWaiting: v })}
                      disabled={isLocked}
                    />
                  </div>

                  {/* School Screening */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">School Eye Screening</h4>
                    <NumberInput
                      label="Students Examined"
                      value={opd.studentsExamined}
                      onChange={(v) => setOpd({ ...opd, studentsExamined: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Students with RE"
                      value={opd.studentsWithRe}
                      onChange={(v) => setOpd({ ...opd, studentsWithRe: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Free Spectacles Provided"
                      value={opd.freeSpectaclesProvided}
                      onChange={(v) => setOpd({ ...opd, freeSpectaclesProvided: v })}
                      disabled={isLocked}
                    />
                  </div>
                </div>

                {/* Other Eye Diseases */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                  <h4 className="font-semibold text-slate-700 text-sm mb-3">Other Eye Diseases</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <NumberInput
                      label="Diabetic Retinopathy"
                      value={opd.diabeticRetinopathy}
                      onChange={(v) => setOpd({ ...opd, diabeticRetinopathy: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Glaucoma"
                      value={opd.glaucoma}
                      onChange={(v) => setOpd({ ...opd, glaucoma: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Squint"
                      value={opd.squint}
                      onChange={(v) => setOpd({ ...opd, squint: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="ROP"
                      value={opd.rop}
                      onChange={(v) => setOpd({ ...opd, rop: v })}
                      disabled={isLocked}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SCHOOL REPORT */}
            {activeTab === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Sheet 3: School Eye Screening Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step 3 of 5 • Schools examined, students examined, and refractions during the month
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Schools Examined</h4>
                    <NumberInput
                      label="Schools Examined in Month"
                      value={school.schoolsExaminedMonth}
                      onChange={(v) => setSchool({ ...school, schoolsExaminedMonth: v })}
                      disabled={isLocked}
                    />
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Students Examined</h4>
                    <NumberInput
                      label="Male Students"
                      value={school.studentsMaleMonth}
                      onChange={(v) => setSchool({ ...school, studentsMaleMonth: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Female Students"
                      value={school.studentsFemaleMonth}
                      onChange={(v) => setSchool({ ...school, studentsFemaleMonth: v })}
                      disabled={isLocked}
                    />
                    <div className="pt-2 border-t flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Students:</span>
                      <span>{schoolStudentsTotal}</span>
                    </div>
                    {isStudentsExaminedMatch ? (
                      <p className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={13} /> Matches Tab 2 ({opdStudentsExamined})
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-amber-700 flex items-center gap-1">
                        <AlertCircle size={13} className="shrink-0" /> Must match Tab 2 Students Examined ({opdStudentsExamined})
                      </p>
                    )}
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Total Refraction</h4>
                    <NumberInput
                      label="Male Refraction"
                      value={school.refractionMaleMonth}
                      onChange={(v) => setSchool({ ...school, refractionMaleMonth: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="Female Refraction"
                      value={school.refractionFemaleMonth}
                      onChange={(v) => setSchool({ ...school, refractionFemaleMonth: v })}
                      disabled={isLocked}
                    />
                    <div className="pt-2 border-t flex justify-between text-sm font-bold text-blue-600">
                      <span>Total Refraction:</span>
                      <span>{schoolRefractionTotal}</span>
                    </div>
                    {isStudentsWithReMatch ? (
                      <p className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={13} /> Matches Tab 2 ({opdStudentsWithRe})
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-amber-700 flex items-center gap-1">
                        <AlertCircle size={13} className="shrink-0" /> Must match Tab 2 Students with RE ({opdStudentsWithRe})
                      </p>
                    )}
                  </div>
                </div>

                {(!isStudentsExaminedMatch || !isStudentsWithReMatch) && (
                  <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                    <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-amber-900 mb-0.5">Counts must match Tab 2 before proceeding:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                        {!isStudentsExaminedMatch && (
                          <li>
                            Students Examined: Tab 3 total is <strong>{schoolStudentsTotal}</strong>, but Tab 2 is <strong>{opdStudentsExamined}</strong>.
                          </li>
                        )}
                        {!isStudentsWithReMatch && (
                          <li>
                            Students with Refraction: Tab 3 total is <strong>{schoolRefractionTotal}</strong>, but Tab 2 is <strong>{opdStudentsWithRe}</strong>.
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: C-EXTENSION */}
            {activeTab === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Sheet 4: C-Extension Visual Acuity Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step 4 of 5 • Pre-correction, post-correction, and conventional visual acuity outcomes
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Pre-Correction */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Pre-Correction V/A IOL</h4>
                    <NumberInput
                      label="< 6/36"
                      value={extension.preVaLt636}
                      onChange={(v) => setExtension({ ...extension, preVaLt636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/24 - 6/36"
                      value={extension.preVa624To636}
                      onChange={(v) => setExtension({ ...extension, preVa624To636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/12 - 6/24"
                      value={extension.preVa612To624}
                      onChange={(v) => setExtension({ ...extension, preVa612To624: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/6 - 6/12"
                      value={extension.preVa66To612}
                      onChange={(v) => setExtension({ ...extension, preVa66To612: v })}
                      disabled={isLocked}
                    />
                  </div>

                  {/* Post-Correction */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Post-Correction V/A IOL</h4>
                    <NumberInput
                      label="< 6/36"
                      value={extension.postVaLt636}
                      onChange={(v) => setExtension({ ...extension, postVaLt636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/24 - 6/36"
                      value={extension.postVa624To636}
                      onChange={(v) => setExtension({ ...extension, postVa624To636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/12 - 6/24"
                      value={extension.postVa612To624}
                      onChange={(v) => setExtension({ ...extension, postVa612To624: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/6 - 6/12"
                      value={extension.postVa66To612}
                      onChange={(v) => setExtension({ ...extension, postVa66To612: v })}
                      disabled={isLocked}
                    />
                  </div>

                  {/* Conventional */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                    <h4 className="font-semibold text-slate-700 text-sm">Conventional Post-Correction V/A</h4>
                    <NumberInput
                      label="< 6/36"
                      value={extension.convVaLt636}
                      onChange={(v) => setExtension({ ...extension, convVaLt636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/24 - 6/36"
                      value={extension.convVa624To636}
                      onChange={(v) => setExtension({ ...extension, convVa624To636: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/12 - 6/24"
                      value={extension.convVa612To624}
                      onChange={(v) => setExtension({ ...extension, convVa612To624: v })}
                      disabled={isLocked}
                    />
                    <NumberInput
                      label="6/6 - 6/12"
                      value={extension.convVa66To612}
                      onChange={(e) => setExtension({ ...extension, convVa66To612: e })}
                      disabled={isLocked}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: STUDENTS REFRACTION */}
            {activeTab === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Sheet 5: Students Refraction Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Step 5 of 5 • Individual student spectacle prescriptions and examination records ({students.length} students registered)
                  </p>
                </div>

                {/* Status Bar */}
                <div
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-medium ${isTab5RecordsMatch
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    {isTab5RecordsMatch ? (
                      <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle size={16} className="text-amber-600 shrink-0" />
                    )}
                    <span>
                      {isTab5RecordsMatch
                        ? `All ${opdStudentsExamined} student records added. Figure matches Tab 2 Students Examined!`
                        : `Total student records: ${studentRecordsCount} of ${opdStudentsExamined} required. Total records must equal ${opdStudentsExamined} (Tab 2 Students Examined) before proceeding.`}
                    </span>
                  </div>
                  <span
                    className={`font-bold px-2.5 py-1 rounded-full text-xs shrink-0 self-start sm:self-auto ${isTab5RecordsMatch
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                  >
                    {studentRecordsCount} / {opdStudentsExamined} records
                  </span>
                </div>

                {!isLocked && (
                  <form onSubmit={handleAddStudent} className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-4">
                    <h4 className="font-semibold text-slate-700 text-sm">Add New Student Prescription</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="sm:col-span-2 md:col-span-1">
                        <label className="block text-xs font-medium text-slate-600 mb-1">Student Full Name</label>
                        <input
                          type="text"
                          required
                          value={newStudent.studentName}
                          onChange={(e) => setNewStudent({ ...newStudent, studentName: e.target.value })}
                          placeholder="e.g. Bhagyashree Dahikar"
                          className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Class / Std</label>
                        <input
                          type="text"
                          value={newStudent.studentClass}
                          onChange={(e) => setNewStudent({ ...newStudent, studentClass: e.target.value })}
                          placeholder="e.g. 5th"
                          className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:contents">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Age</label>
                          <input
                            type="number"
                            inputMode="numeric"
                            value={newStudent.age}
                            onChange={(e) => setNewStudent({ ...newStudent, age: e.target.value })}
                            placeholder="e.g. 11"
                            className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
                          <select
                            value={newStudent.gender}
                            onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                            className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="M">Male (M)</option>
                            <option value="F">Female (F)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">School / Anganwadi Name</label>
                        <input
                          type="text"
                          value={newStudent.schoolName}
                          onChange={(e) => setNewStudent({ ...newStudent, schoolName: e.target.value })}
                          placeholder="e.g. Z.P. School"
                          className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">Guardian Contact</label>
                        <input
                          type="text"
                          inputMode="tel"
                          value={newStudent.guardianContact}
                          onChange={(e) => setNewStudent({ ...newStudent, guardianContact: e.target.value })}
                          placeholder="Mobile number or village"
                          className="w-full px-3 py-2 sm:py-1.5 bg-white border border-slate-300 rounded-lg text-base sm:text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-1">
                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                        <span className="block text-xs font-bold text-slate-700">Right Eye (OD)</span>
                        <div className="grid grid-cols-4 gap-2">
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">SPH</span>
                            <input type="text" placeholder="0.0" value={newStudent.rightSph} onChange={(e) => setNewStudent({ ...newStudent, rightSph: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">CYL</span>
                            <input type="text" placeholder="0.0" value={newStudent.rightCyl} onChange={(e) => setNewStudent({ ...newStudent, rightCyl: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">AXIS</span>
                            <input type="text" placeholder="0" inputMode="numeric" value={newStudent.rightAxis} onChange={(e) => setNewStudent({ ...newStudent, rightAxis: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">V/A</span>
                            <input type="text" placeholder="6/6" value={newStudent.rightVa} onChange={(e) => setNewStudent({ ...newStudent, rightVa: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                        <span className="block text-xs font-bold text-slate-700">Left Eye (OS)</span>
                        <div className="grid grid-cols-4 gap-2">
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">SPH</span>
                            <input type="text" placeholder="0.0" value={newStudent.leftSph} onChange={(e) => setNewStudent({ ...newStudent, leftSph: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">CYL</span>
                            <input type="text" placeholder="0.0" value={newStudent.leftCyl} onChange={(e) => setNewStudent({ ...newStudent, leftCyl: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">AXIS</span>
                            <input type="text" placeholder="0" inputMode="numeric" value={newStudent.leftAxis} onChange={(e) => setNewStudent({ ...newStudent, leftAxis: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold text-slate-400 text-center mb-0.5">V/A</span>
                            <input type="text" placeholder="6/6" value={newStudent.leftVa} onChange={(e) => setNewStudent({ ...newStudent, leftVa: e.target.value })} className="w-full px-1.5 py-2 sm:py-1 border border-slate-300 rounded-lg text-base sm:text-xs text-center outline-none focus:ring-2 focus:ring-blue-500" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-800 text-white rounded-xl sm:rounded-lg text-sm sm:text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-900"
                      >
                        <Plus size={15} /> Add Record
                      </button>
                    </div>
                  </form>
                )}

                {/* Students Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {students.map((s, idx) => (
                    <div key={s.id || idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 text-sm truncate">
                            {idx + 1}. {s.studentName}
                          </p>
                          <p className="text-slate-500">
                            {s.studentClass ? `Class ${s.studentClass} • ` : ''}{s.age} yrs / {s.gender}
                          </p>
                        </div>
                        {!isLocked && (
                          <button
                            onClick={() => handleDeleteStudent(s.id)}
                            aria-label="Delete student record"
                            className="p-2 -mr-1 -mt-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg shrink-0"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      {(s.schoolName || s.guardianContact) && (
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-slate-600">
                          {s.schoolName && <span>School: <strong className="text-slate-700">{s.schoolName}</strong></span>}
                          {s.guardianContact && <span>Contact: <strong className="text-slate-700">{s.guardianContact}</strong></span>}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-200/80">
                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase">Right Eye</span>
                          <span className="font-mono font-semibold text-slate-800">{s.rightSph}/{s.rightCyl}/{s.rightAxis}/{s.rightVa}</span>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                          <span className="block text-[10px] font-bold text-slate-400 uppercase">Left Eye</span>
                          <span className="font-mono font-semibold text-slate-800">{s.leftSph}/{s.leftCyl}/{s.leftAxis}/{s.leftVa}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Students Table (Desktop) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 uppercase text-slate-500">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Student Name</th>
                        <th className="px-3 py-2">Class</th>
                        <th className="px-3 py-2">Age/Gen</th>
                        <th className="px-3 py-2">School</th>
                        <th className="px-3 py-2">Contact</th>
                        <th className="px-3 py-2">Right Eye (SPH/CYL/AXIS/VA)</th>
                        <th className="px-3 py-2">Left Eye (SPH/CYL/AXIS/VA)</th>
                        {!isLocked && <th className="px-3 py-2 text-right">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.map((s, idx) => (
                        <tr key={s.id || idx} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-slate-400">{idx + 1}</td>
                          <td className="px-3 py-2.5 font-semibold text-slate-800">{s.studentName}</td>
                          <td className="px-3 py-2.5">{s.studentClass}</td>
                          <td className="px-3 py-2.5">{s.age} / {s.gender}</td>
                          <td className="px-3 py-2.5">{s.schoolName}</td>
                          <td className="px-3 py-2.5">{s.guardianContact}</td>
                          <td className="px-3 py-2.5 font-mono">{s.rightSph}/{s.rightCyl}/{s.rightAxis}/{s.rightVa}</td>
                          <td className="px-3 py-2.5 font-mono">{s.leftSph}/{s.leftCyl}/{s.leftAxis}/{s.leftVa}</td>
                          {!isLocked && (
                            <td className="px-3 py-2.5 text-right">
                              <button
                                onClick={() => handleDeleteStudent(s.id)}
                                className="p-1 text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 6: REVIEW & FINAL SUBMISSION */}
            {activeTab === 5 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">
                    Step 6: Review All 5 Sheets Before Final Submission
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verify all figures for {MONTHS[month - 1]} {year}. Once submitted, this entire month will be permanently locked.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Sheet 1 Card */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">1) 40+ Patients Report</span>
                      <button
                        onClick={() => setActiveTab(0)}
                        className="text-xs text-blue-600 hover:underline font-medium"
                      >
                        Edit Sheet 1
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between"><span>Examined Total:</span><span className="font-semibold">{patient40ExaminedTotal}</span></div>
                      <div className="flex justify-between"><span>Presbyopia Total:</span><span className="font-semibold">{patient40PresbyopiaTotal}</span></div>
                      <div className="flex justify-between"><span>Free Spectacles:</span><span className="font-semibold">{patient40SpectaclesTotal}</span></div>
                    </div>
                  </div>

                  {/* Sheet 2 Card */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">2) OPD & Surgeries</span>
                      <button
                        onClick={() => setActiveTab(1)}
                        className="text-xs text-blue-600 hover:underline font-medium"
                      >
                        Edit Sheet 2
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between"><span>OPD Patients:</span><span className="font-semibold">{opd.opdPatientsExamined}</span></div>
                      <div className="flex justify-between"><span>Cataract Surgeries:</span><span className="font-semibold text-blue-600">{opd.cataractSurgery}</span></div>
                      <div className="flex justify-between"><span>Waiting List:</span><span className="font-semibold">{opd.cataractWaiting}</span></div>
                      <div className="flex justify-between border-t border-slate-200/60 pt-1">
                        <span>Students Examined:</span>
                        <span className="font-semibold">{opdStudentsExamined}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Students with RE:</span>
                        <span className="font-semibold">{opdStudentsWithRe}</span>
                      </div>
                    </div>
                  </div>

                  {/* Sheet 3 Card */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">3) School Screening</span>
                      <button
                        onClick={() => setActiveTab(2)}
                        className="text-xs text-blue-600 hover:underline font-medium"
                      >
                        Edit Sheet 3
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between"><span>Schools Examined:</span><span className="font-semibold">{school.schoolsExaminedMonth}</span></div>
                      <div className="flex justify-between border-t border-slate-200/60 pt-1">
                        <span>Students Examined (M+F):</span>
                        <span className="font-semibold">{schoolStudentsTotal} ({schoolStudentsMale} M + {schoolStudentsFemale} F)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Refraction (M+F):</span>
                        <span className="font-semibold">{schoolRefractionTotal} ({schoolRefractionMale} M + {schoolRefractionFemale} F)</span>
                      </div>
                    </div>
                  </div>

                  {/* Sheet 4 Card */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">4) C-Extension (Visual Acuity)</span>
                      <button
                        onClick={() => setActiveTab(3)}
                        className="text-xs text-blue-600 hover:underline font-medium"
                      >
                        Edit Sheet 4
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between"><span>Pre-VA (6/6 - 6/12):</span><span className="font-semibold">{extension.preVa66To612}</span></div>
                      <div className="flex justify-between"><span>Post-VA (6/6 - 6/12):</span><span className="font-semibold">{extension.postVa66To612}</span></div>
                      <div className="flex justify-between"><span>Conventional (6/6 - 6/12):</span><span className="font-semibold">{extension.convVa66To612}</span></div>
                    </div>
                  </div>
                </div>

                {/* Sheet 5 Full-width */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-800">5) Students Refraction Records</span>
                    <button
                      onClick={() => setActiveTab(4)}
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      Edit Sheet 5
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    Total <strong>{students.length}</strong> individual student prescription records added for this month.
                  </p>
                </div>

                {/* Submission Callout */}
                {!isLocked && (
                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs sm:text-sm space-y-2">
                    <div className="flex items-center gap-2 font-bold text-blue-950">
                      <AlertCircle size={17} className="text-blue-600 shrink-0" />
                      <span>Ready to lock and submit your monthly return?</span>
                    </div>
                    <p>
                      Submitting will lock <strong>all 5 sheets</strong> simultaneously for {MONTHS[month - 1]} {year}. Please ensure you have reviewed all figures above before confirming.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Actions Bar */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between pt-5 border-t border-slate-200 gap-3">
              <div>
                {activeTab > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
                    className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft size={16} /> Previous Sheet
                  </button>
                )}
              </div>

              {!isLocked ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                  {/* On data entry tabs (0 to 4), provide Save Draft and Save & Next */}
                  {activeTab < 5 ? (
                    <>
                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        disabled={saving}
                        className="px-4 py-2.5 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Save size={16} /> Save Draft
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAndNext}
                        disabled={saving}
                        className="px-5 py-3 sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                      >
                        <span>Save & Next</span>
                        <ArrowRight size={16} />
                      </button>
                    </>
                  ) : (
                    /* Only on the final Review Tab (activeTab === 5), show the actual Final Submit button */
                    <button
                      type="button"
                      onClick={handleAttemptSubmit}
                      disabled={saving}
                      className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
                    >
                      <Lock size={16} /> Submit & Lock Entire Month
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-xs text-slate-400 font-medium italic text-center sm:text-left">
                  This report is locked. No further modifications allowed.
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Validation Error Modal shown only after user clicks Submit */}
      {validationErrorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity backdrop-blur-xs"
            onClick={() => setValidationErrorModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto mx-auto p-5 sm:p-6 z-10 space-y-4 border border-slate-100">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertCircle size={26} className="shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Cannot Submit Monthly Report
                </h3>
                <p className="text-xs text-slate-500">
                  Please fix the following numbers so your report sheets match:
                </p>
              </div>
            </div>

            <div className="space-y-2.5 py-1">
              {validationErrors.map((err, i) => (
                <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{err.title}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setValidationErrorModalOpen(false)
                        setActiveTab(err.tab)
                      }}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Fix in Sheet {err.tab + 1} →
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {err.msg}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setValidationErrorModalOpen(false)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-sm"
              >
                Close & Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={confirmSubmitOpen}
        title={`Final Submit & Lock for ${MONTHS[month - 1]} ${year}?`}
        message={`Are you sure you want to submit your entire monthly return for all 5 clinical categories? Once confirmed, this month will be permanently locked for ${reportData?.workingStation || 'your station'}, and you will not be able to edit any sheet without Senior Doctor approval.`}
        confirmText="Yes, Submit & Lock Month"
        confirmVariant="success"
        onConfirm={handleSubmit}
        onCancel={() => setConfirmSubmitOpen(false)}
      />
    </div>
  )
}
