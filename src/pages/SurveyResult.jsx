import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'

/**
 * SurveyResult Page - Display detailed results after survey submission
 */
function SurveyResult() {
  const { responseId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [resultData, setResultData] = useState(null)

  useEffect(() => {
    // Get result data from navigation state
    if (location.state?.resultData) {
      setResultData(location.state.resultData)
    }
  }, [location.state])

  if (!resultData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 max-w-md text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">ส่งคำตอบสำเร็จ</h1>
          <p className="text-gray-600">ขอบคุณที่ตอบแบบสอบถาม</p>
        </div>
      </div>
    )
  }

  const { survey, response, answers } = resultData
  const hasScore = response.score && response.score.gradedQuestions > 0

  /**
   * Get score color
   */
  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600 bg-green-50 border-green-200'
    if (percentage >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    return 'text-red-600 bg-red-50 border-red-200'
  }

  /**
   * Get grade label
   */
  const getGradeLabel = (percentage) => {
    if (percentage >= 80) return { label: 'ดีเยี่ยม!', emoji: '🎉' }
    if (percentage >= 70) return { label: 'ดี', emoji: '😊' }
    if (percentage >= 60) return { label: 'ปานกลาง', emoji: '👍' }
    if (percentage >= 50) return { label: 'พอใช้', emoji: '😐' }
    return { label: 'ควรปรับปรุง', emoji: '📚' }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ส่งคำตอบสำเร็จ!</h1>
          <p className="text-gray-600">{survey.title}</p>
        </div>

        {/* Score Card (if quiz) */}
        {hasScore && (
          <div className={`bg-white rounded-lg shadow-lg p-8 mb-6 border-4 ${getScoreColor(response.score.percentage)}`}>
            <div className="text-center">
              <div className="text-6xl mb-4">{getGradeLabel(response.score.percentage).emoji}</div>
              <h2 className="text-2xl font-bold mb-2">{getGradeLabel(response.score.percentage).label}</h2>
              <div className="text-5xl font-bold mb-4">
                {response.score.percentage.toFixed(1)}%
              </div>
              <div className="text-lg text-gray-700">
                ตอบถูก <span className="font-bold text-green-600">{response.score.correctAnswers}</span> จาก{' '}
                <span className="font-bold">{response.score.gradedQuestions}</span> ข้อ
              </div>
              {response.score.totalQuestions > response.score.gradedQuestions && (
                <p className="text-sm text-gray-500 mt-2">
                  (มีคำถามแบบข้อความ {response.score.totalQuestions - response.score.gradedQuestions} ข้อที่ต้องตรวจด้วยตนเอง)
                </p>
              )}
            </div>
          </div>
        )}

        {/* Thank you message for non-quiz */}
        {!hasScore && (
          <div className="bg-white rounded-lg shadow p-8 mb-6 text-center">
            <div className="text-6xl mb-4">🙏</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">ขอบคุณที่ตอบแบบสอบถาม</h2>
            <p className="text-gray-600">คำตอบของคุณได้รับการบันทึกเรียบร้อยแล้ว</p>
          </div>
        )}

        {/* Answer Review */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">📋 สรุปคำตอบของคุณ</h3>
          <div className="space-y-6">
            {survey.questions.map((question, index) => {
              const answer = answers[question.id]
              const responseAnswer = response.answers.find(a => a.questionId === question.id)

              return (
                <div key={question.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="font-bold text-gray-700">{index + 1}.</span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{question.question}</p>

                      {/* Question Images */}
                      {question.images && question.images.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {question.images.map((img) => (
                            <img
                              key={img.id}
                              src={`http://localhost:8080${img.url}`}
                              alt="Question"
                              className="max-w-xs rounded border"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Correctness indicator */}
                    {responseAnswer?.isCorrect !== null && responseAnswer?.isCorrect !== undefined && (
                      <span className={`flex-shrink-0 text-2xl ${
                        responseAnswer.isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {responseAnswer.isCorrect ? '✓' : '✗'}
                      </span>
                    )}
                  </div>

                  {/* User's Answer */}
                  <div className={`ml-6 p-3 rounded-lg ${
                    responseAnswer?.isCorrect === true
                      ? 'bg-green-50 border border-green-200'
                      : responseAnswer?.isCorrect === false
                      ? 'bg-red-50 border border-red-200'
                      : 'bg-gray-50 border border-gray-200'
                  }`}>
                    <p className="text-sm font-medium text-gray-700 mb-1">คำตอบของคุณ:</p>
                    {question.type === 'text' && (
                      <p className="text-gray-900">{answer?.value || '-'}</p>
                    )}
                    {question.type === 'multiple_choice' && (
                      <p className="text-gray-900">
                        {question.options.find(opt => opt.id === answer?.value)?.text || '-'}
                      </p>
                    )}
                    {question.type === 'checkbox' && (
                      <p className="text-gray-900">
                        {(answer?.value || []).map(optId => {
                          const opt = question.options.find(o => o.id === optId)
                          return opt?.text
                        }).filter(Boolean).join(', ') || '-'}
                      </p>
                    )}
                  </div>

                  {/* Correct Answer (if wrong and has correctAnswer) */}
                  {responseAnswer?.isCorrect === false && question.correctAnswer && (
                    <div className="ml-6 mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-700 mb-1">คำตอบที่ถูกต้อง:</p>
                      {question.type === 'multiple_choice' && (
                        <p className="text-green-900">
                          {question.options.find(opt => opt.id === question.correctAnswer)?.text || '-'}
                        </p>
                      )}
                      {question.type === 'checkbox' && (
                        <p className="text-green-900">
                          {(question.correctAnswer || []).map(optId => {
                            const opt = question.options.find(o => o.id === optId)
                            return opt?.text
                          }).filter(Boolean).join(', ') || '-'}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            กลับหน้าหลัก
          </button>
        </div>
      </div>
    </div>
  )
}

export default SurveyResult
