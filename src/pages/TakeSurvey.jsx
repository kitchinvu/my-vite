import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { surveyService } from '../services/surveyService'
import { responseService } from '../services/responseService'
import { tokenService } from '../services/tokenService'

/**
 * TakeSurvey Page - Public page for taking surveys with timer and one-time link support
 */
function TakeSurvey() {
  const { linkId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [survey, setSurvey] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [answers, setAnswers] = useState({})
  const [sessionStartTime] = useState(Math.floor(Date.now() / 1000))
  const [timeRemaining, setTimeRemaining] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [oneTimeToken, setOneTimeToken] = useState(null)
  const [tokenValidated, setTokenValidated] = useState(false)
  const [surveyStarted, setSurveyStarted] = useState(false)
  const [tokenMarked, setTokenMarked] = useState(false)

  useEffect(() => {
    const token = searchParams.get('token')
    if (token) {
      setOneTimeToken(token)
      validateToken(token)
    } else {
      loadSurvey()
    }
  }, [linkId, searchParams])

  // Timer countdown
  useEffect(() => {
    if (!survey || !survey.timeLimit || timeRemaining === null) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [survey, timeRemaining])

  // Beforeunload warning for one-time link
  useEffect(() => {
    if (!surveyStarted || submitting) return

    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
      return ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [surveyStarted, submitting])

  /**
   * Validate one-time token
   */
  const validateToken = async (token) => {
    try {
      setLoading(true)
      setError(null)
      const response = await tokenService.validate(token)

      if (response.success) {
        setTokenValidated(true)
        // Load survey after token validated, pass token to mark as used
        await loadSurvey(token)
      }
    } catch (err) {
      if (err.message.includes('already been used')) {
        setError('ลิงก์นี้ถูกใช้งานไปแล้ว ไม่สามารถเข้าถึงได้อีก')
      } else if (err.message.includes('expired')) {
        setError('ลิงก์นี้หมดอายุแล้ว')
      } else {
        setError(err.message)
      }
      setLoading(false)
    }
  }

  /**
   * Load survey data
   * @param {string} token - Optional one-time token (will be stored for later marking)
   */
  const loadSurvey = async (token = null) => {
    try {
      setLoading(true)
      setError(null)
      const response = await surveyService.getByLinkId(linkId)
      setSurvey(response.data)

      // Just set surveyStarted flag, don't mark token yet
      // Token will be marked when user starts answering or submits
      if (token) {
        setSurveyStarted(true)
      }

      // Initialize timer
      if (response.data.timeLimit > 0) {
        setTimeRemaining(response.data.timeLimit)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Mark one-time token as used (called on first interaction)
   */
  const markTokenAsUsed = async () => {
    if (!oneTimeToken || tokenMarked) return

    try {
      setTokenMarked(true)
      await tokenService.markUsed(oneTimeToken)
    } catch (err) {
      console.error('Failed to mark token as used:', err)
    }
  }

  /**
   * Handle answer change
   */
  const handleAnswerChange = (questionId, value, type) => {
    // Mark token as used on first interaction
    if (oneTimeToken && !tokenMarked) {
      markTokenAsUsed()
    }

    setAnswers({
      ...answers,
      [questionId]: { questionId, type, value },
    })
  }

  /**
   * Handle checkbox toggle
   */
  const handleCheckboxToggle = (questionId, optionId) => {
    // Mark token as used on first interaction
    if (oneTimeToken && !tokenMarked) {
      markTokenAsUsed()
    }

    const current = answers[questionId]?.value || []
    const newValue = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId]

    setAnswers({
      ...answers,
      [questionId]: { questionId, type: 'checkbox', value: newValue },
    })
  }

  /**
   * Auto-submit when time runs out
   */
  const handleAutoSubmit = async () => {
    if (submitting) return
    alert('หมดเวลาแล้ว! ระบบจะส่งคำตอบอัตโนมัติ')
    await handleSubmit(null, true)
  }

  /**
   * Submit survey response
   */
  const handleSubmit = async (e, isAutoSubmit = false) => {
    if (e) e.preventDefault()

    if (submitting) return

    // Validate all questions answered
    const unanswered = survey.questions.filter(
      (q) => !answers[q.id] || (Array.isArray(answers[q.id].value) && answers[q.id].value.length === 0) || answers[q.id].value === ''
    )

    if (!isAutoSubmit && unanswered.length > 0) {
      if (!confirm(`คุณยังไม่ได้ตอบคำถาม ${unanswered.length} ข้อ ต้องการส่งคำตอบหรือไม่?`)) {
        return
      }
    }

    try {
      setSubmitting(true)
      const responseData = {
        linkId: survey.linkId,
        sessionStartTime: sessionStartTime,
        answers: Object.values(answers),
      }

      const response = await responseService.submit(responseData)

      // Navigate to result page with data
      navigate(`/result/${response.data._id}`, {
        state: {
          resultData: {
            survey,
            response: response.data,
            answers,
          },
        },
      })
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
      setSubmitting(false)
    }
  }

  /**
   * Format time remaining
   */
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (error || !survey) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 max-w-md text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">ไม่พบแบบสอบถาม</h2>
          <p className="text-gray-600">{error || 'ลิงก์ไม่ถูกต้องหรือแบบสอบถามถูกลบแล้ว'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* One-Time Link Warning */}
        {surveyStarted && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-2">
              <span className="text-orange-600 text-xl">🔒</span>
              <div className="flex-1">
                <h3 className="font-semibold text-orange-800 mb-1">ลิงก์ใช้ครั้งเดียว</h3>
                <p className="text-sm text-orange-700">
                  คุณกำลังทำแบบสอบถามด้วยลิงก์ใช้ครั้งเดียว กรุณาทำให้เสร็จและอย่าปิดหน้าหรือรีเฟรช หากปิดหรือรีเฟรชลิงก์จะไม่สามารถใช้ได้อีก
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Timer */}
        {survey.timeLimit > 0 && timeRemaining !== null && (
          <div className={`sticky top-4 mb-6 p-4 rounded-lg shadow text-center font-bold text-xl ${
            timeRemaining < 60 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
          }`}>
            ⏱️ เหลือเวลา: {formatTime(timeRemaining)}
          </div>
        )}

        {/* Survey Header */}
        <div className="bg-white rounded-lg shadow p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{survey.title}</h1>
          {survey.description && (
            <p className="text-gray-600 mb-4">{survey.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-gray-500 border-t pt-4">
            <span>📝 {survey.questions.length} คำถาม</span>
            {survey.timeLimit > 0 && (
              <span>⏱️ {Math.floor(survey.timeLimit / 60)} นาที</span>
            )}
          </div>
        </div>

        {/* Questions */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {survey.questions.map((question, index) => (
            <div key={question.id} className="bg-white rounded-lg shadow p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {index + 1}. {question.question}
                  <span className="text-red-500 ml-1">*</span>
                </h3>

                {/* Question Images */}
                {question.images && question.images.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {question.images.map((img) => (
                      <img
                        key={img.id}
                        src={`http://localhost:8080${img.url}`}
                        alt={img.caption || 'Question image'}
                        className="max-w-sm rounded border"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Text Answer */}
              {question.type === 'text' && (
                <textarea
                  value={answers[question.id]?.value || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value, 'text')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="4"
                  placeholder="พิมพ์คำตอบของคุณ..."
                  required
                />
              )}

              {/* Multiple Choice */}
              {question.type === 'multiple_choice' && (
                <div className="space-y-2">
                  {question.options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={answers[question.id]?.value === option.id}
                        onChange={(e) => handleAnswerChange(question.id, e.target.value, 'multiple_choice')}
                        className="mr-3"
                        required
                      />
                      <span className="text-gray-900">{option.text}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Checkbox */}
              {question.type === 'checkbox' && (
                <div className="space-y-2">
                  {question.options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={answers[question.id]?.value?.includes(option.id) || false}
                        onChange={() => handleCheckboxToggle(question.id, option.id)}
                        className="mr-3"
                      />
                      <span className="text-gray-900">{option.text}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Submit Button */}
          <div className="bg-white rounded-lg shadow p-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold text-lg disabled:opacity-50"
            >
              {submitting ? 'กำลังส่งคำตอบ...' : 'ส่งคำตอบ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TakeSurvey
