import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { surveyService } from '../services/surveyService'
import { tokenService } from '../services/tokenService'
import OneTimeLinkModal from '../components/OneTimeLinkModal'

/**
 * Dashboard Page - Display all surveys with management actions
 */
function Dashboard() {
  const [surveys, setSurveys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [generatingToken, setGeneratingToken] = useState(null)
  const [modalData, setModalData] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    loadSurveys()
  }, [])

  /**
   * Load all surveys from API
   */
  const loadSurveys = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await surveyService.getAll()
      setSurveys(response.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Delete survey by linkId
   */
  const handleDelete = async (linkId, title) => {
    if (!confirm(`ต้องการลบแบบสอบถาม "${title}" ใช่หรือไม่?`)) {
      return
    }

    try {
      await surveyService.delete(linkId)
      loadSurveys()
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    }
  }

  /**
   * Copy survey link to clipboard
   */
  const handleCopyLink = (linkId) => {
    const url = `${window.location.origin}/s/${linkId}`
    navigator.clipboard.writeText(url)
    alert('คัดลอกลิงก์สำเร็จ!')
  }

  /**
   * Generate one-time link
   */
  const handleGenerateOneTimeLink = async (linkId) => {
    try {
      setGeneratingToken(linkId)
      const response = await tokenService.generate(linkId)
      setModalData(response.data)
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    } finally {
      setGeneratingToken(null)
    }
  }

  /**
   * Close modal
   */
  const handleCloseModal = () => {
    setModalData(null)
  }

  /**
   * Format Unix timestamp to Thai date
   */
  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-semibold mb-2">เกิดข้อผิดพลาด</h3>
        <p className="text-red-600">{error}</p>
        <button
          onClick={loadSurveys}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          ลองอีกครั้ง
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">แบบสอบถามของฉัน</h1>
        <p className="mt-2 text-gray-600">จัดการและดูผลลัพธ์แบบสอบถามของคุณ</p>
      </div>

      {surveys.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">ยังไม่มีแบบสอบถาม</h3>
          <p className="text-gray-600 mb-4">เริ่มต้นสร้างแบบสอบถามแรกของคุณ</p>
          <Link
            to="/create"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 transition-colors"
          >
            สร้างแบบสอบถาม
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {surveys.map((survey) => (
            <div
              key={survey._id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                  {survey.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {survey.description || 'ไม่มีคำอธิบาย'}
                </p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4 pb-4 border-b">
                  <span>📝 {survey.questions?.length || 0} คำถาม</span>
                  {survey.timeLimit > 0 && (
                    <span>⏱️ {Math.floor(survey.timeLimit / 60)} นาที</span>
                  )}
                </div>

                <div className="text-xs text-gray-400 mb-4">
                  สร้างเมื่อ: {formatDate(survey.createdAt)}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleCopyLink(survey.linkId)}
                      className="bg-primary-600 text-white px-4 py-2 rounded hover:bg-primary-700 transition-colors text-sm font-medium"
                    >
                      📋 ลิงก์ปกติ
                    </button>
                    <button
                      onClick={() => handleGenerateOneTimeLink(survey.linkId)}
                      disabled={generatingToken === survey.linkId}
                      className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 transition-colors text-sm font-medium disabled:opacity-50"
                    >
                      {generatingToken === survey.linkId ? '...' : '🔒 ลิงก์ใช้ครั้งเดียว'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      to={`/results/${survey.linkId}`}
                      className="text-center bg-green-50 text-green-700 px-3 py-2 rounded hover:bg-green-100 transition-colors text-sm"
                    >
                      📊
                    </Link>
                    <Link
                      to={`/edit/${survey.linkId}`}
                      className="text-center bg-blue-50 text-blue-700 px-3 py-2 rounded hover:bg-blue-100 transition-colors text-sm"
                    >
                      ✏️
                    </Link>
                    <button
                      onClick={() => handleDelete(survey.linkId, survey.title)}
                      className="bg-red-50 text-red-700 px-3 py-2 rounded hover:bg-red-100 transition-colors text-sm"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* One-Time Link Modal */}
      <OneTimeLinkModal
        isOpen={!!modalData}
        onClose={handleCloseModal}
        linkData={modalData}
      />
    </div>
  )
}

export default Dashboard
