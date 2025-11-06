import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { surveyService } from '../services/surveyService'
import { responseService } from '../services/responseService'

/**
 * ViewResults Page - Display survey responses with export functionality
 */
function ViewResults() {
  const { linkId } = useParams()
  const navigate = useNavigate()
  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, [linkId])

  /**
   * Load survey and responses
   */
  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [surveyRes, responsesRes] = await Promise.all([
        surveyService.getByLinkId(linkId),
        responseService.getByLinkId(linkId),
      ])
      setSurvey(surveyRes.data)
      setResponses(responsesRes.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Export to CSV
   */
  const handleExportCSV = () => {
    if (!survey || responses.length === 0) {
      alert('ไม่มีข้อมูลสำหรับส่งออก')
      return
    }

    // Build CSV header
    const headers = ['Response ID', 'Submitted At']
    survey.questions.forEach((q, idx) => {
      headers.push(`Q${idx + 1}: ${q.question}`)
      if (q.correctAnswer) {
        headers.push(`Q${idx + 1} Correct`)
      }
    })
    if (responses.some(r => r.score)) {
      headers.push('Score (%)', 'Correct Answers', 'Total Graded')
    }

    // Build CSV rows
    const rows = responses.map((response) => {
      const row = [
        response._id,
        new Date(response.submittedAt * 1000).toLocaleString('th-TH'),
      ]

      survey.questions.forEach((q) => {
        const answer = response.answers.find((a) => a.questionId === q.id)
        if (answer) {
          if (Array.isArray(answer.value)) {
            // Checkbox - join array
            const selectedTexts = answer.value.map(optId => {
              const opt = q.options.find(o => o.id === optId)
              return opt ? opt.text : optId
            })
            row.push(`"${selectedTexts.join(', ')}"`)
          } else if (q.type === 'multiple_choice') {
            // Multiple choice - show text
            const opt = q.options.find(o => o.id === answer.value)
            row.push(opt ? `"${opt.text}"` : answer.value)
          } else {
            // Text
            row.push(`"${answer.value}"`)
          }

          // Add correctness if applicable
          if (q.correctAnswer) {
            row.push(answer.isCorrect === true ? 'Correct' : answer.isCorrect === false ? 'Wrong' : 'N/A')
          }
        } else {
          row.push('No Answer')
          if (q.correctAnswer) {
            row.push('N/A')
          }
        }
      })

      // Add score if exists
      if (response.score) {
        row.push(
          response.score.percentage.toFixed(2),
          response.score.correctAnswers,
          response.score.gradedQuestions
        )
      }

      return row
    })

    // Generate CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n')

    // Download
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${survey.title}_responses_${Date.now()}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  /**
   * Format date
   */
  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  /**
   * Get answer display text
   */
  const getAnswerText = (question, answer) => {
    if (!answer) return '-'

    if (question.type === 'text') {
      return answer.value || '-'
    } else if (question.type === 'multiple_choice') {
      const option = question.options.find((opt) => opt.id === answer.value)
      return option ? option.text : answer.value
    } else if (question.type === 'checkbox') {
      const selectedOptions = (answer.value || [])
        .map((optId) => {
          const opt = question.options.find((o) => o.id === optId)
          return opt ? opt.text : optId
        })
      return selectedOptions.join(', ') || '-'
    }
    return '-'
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

  if (error || !survey) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-semibold mb-2">เกิดข้อผิดพลาด</h3>
        <p className="text-red-600">{error || 'ไม่พบแบบสอบถาม'}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          กลับหน้าหลัก
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{survey.title}</h1>
            <p className="text-gray-600 mt-2">ผลลัพธ์แบบสอบถาม</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-900"
          >
            ← กลับ
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-primary-600">{responses.length}</div>
            <div className="text-sm text-gray-600">คำตอบทั้งหมด</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-green-600">{survey.questions.length}</div>
            <div className="text-sm text-gray-600">จำนวนคำถาม</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-blue-600">
              {responses.filter(r => r.score).length > 0
                ? (responses.reduce((sum, r) => sum + (r.score?.percentage || 0), 0) / responses.filter(r => r.score).length).toFixed(1) + '%'
                : 'N/A'}
            </div>
            <div className="text-sm text-gray-600">คะแนนเฉลี่ย</div>
          </div>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExportCSV}
          disabled={responses.length === 0}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          📥 Export to CSV
        </button>
      </div>

      {/* Responses Table */}
      {responses.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">ยังไม่มีคำตอบ</h3>
          <p className="text-gray-600">ยังไม่มีใครตอบแบบสอบถามนี้</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    วันที่ส่ง
                  </th>
                  {survey.questions.map((q, idx) => (
                    <th
                      key={q.id}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Q{idx + 1}
                    </th>
                  ))}
                  {responses.some(r => r.score) && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      คะแนน
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {responses.map((response, rIdx) => (
                  <tr key={response._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {rIdx + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(response.submittedAt)}
                    </td>
                    {survey.questions.map((question) => {
                      const answer = response.answers.find((a) => a.questionId === question.id)
                      return (
                        <td
                          key={question.id}
                          className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate"
                          title={getAnswerText(question, answer)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="truncate">{getAnswerText(question, answer)}</span>
                            {answer?.isCorrect === true && (
                              <span className="text-green-600 flex-shrink-0">✓</span>
                            )}
                            {answer?.isCorrect === false && (
                              <span className="text-red-600 flex-shrink-0">✗</span>
                            )}
                          </div>
                        </td>
                      )
                    })}
                    {responses.some(r => r.score) && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {response.score ? (
                          <span className={`px-2 py-1 rounded ${
                            response.score.percentage >= 80
                              ? 'bg-green-100 text-green-800'
                              : response.score.percentage >= 50
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {response.score.percentage.toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default ViewResults
