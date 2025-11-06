import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { surveyService } from '../services/surveyService'
import { uploadService } from '../services/uploadService'

/**
 * EditSurvey Page - Form to edit existing survey
 */
function EditSurvey() {
  const { linkId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    timeLimit: 0,
    questions: [],
  })

  useEffect(() => {
    loadSurvey()
  }, [linkId])

  /**
   * Load existing survey data
   */
  const loadSurvey = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await surveyService.getByLinkId(linkId)
      setFormData({
        title: response.data.title,
        description: response.data.description || '',
        timeLimit: response.data.timeLimit || 0,
        questions: response.data.questions || [],
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Get default option count based on last question of same type
   */
  const getDefaultOptionCount = (type) => {
    if (type === 'text') return 0

    // Find last question of the same type
    const lastSameTypeQuestion = [...formData.questions]
      .reverse()
      .find(q => q.type === type)

    if (lastSameTypeQuestion && lastSameTypeQuestion.options) {
      return lastSameTypeQuestion.options.length
    }

    // Default to 2 options
    return 2
  }

  /**
   * Add new question to form
   */
  const addQuestion = (type) => {
    const defaultOptionCount = getDefaultOptionCount(type)
    const options = []

    if (type !== 'text') {
      for (let i = 0; i < defaultOptionCount; i++) {
        options.push({
          id: `opt${i + 1}`,
          text: '',
          image: null,
        })
      }
    }

    const newQuestion = {
      id: `q${Date.now()}`,
      type: type,
      question: '',
      images: [],
      options: options,
      correctAnswer: null,
    }
    setFormData({
      ...formData,
      questions: [...formData.questions, newQuestion],
    })
  }

  /**
   * Remove question by index
   */
  const removeQuestion = (index) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index)
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Move question up
   */
  const moveQuestionUp = (index) => {
    if (index === 0) return
    const newQuestions = [...formData.questions]
    const temp = newQuestions[index]
    newQuestions[index] = newQuestions[index - 1]
    newQuestions[index - 1] = temp
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Move question down
   */
  const moveQuestionDown = (index) => {
    if (index === formData.questions.length - 1) return
    const newQuestions = [...formData.questions]
    const temp = newQuestions[index]
    newQuestions[index] = newQuestions[index + 1]
    newQuestions[index + 1] = temp
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Handle drag start
   */
  const handleDragStart = (e, index) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
    // Use a simple text to avoid issues
    e.dataTransfer.setData('text/plain', index.toString())
  }

  /**
   * Handle drag over
   */
  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  /**
   * Handle drag enter
   */
  const handleDragEnter = (e, index) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newQuestions = [...formData.questions]
    const draggedItem = newQuestions[draggedIndex]

    // Remove from old position
    newQuestions.splice(draggedIndex, 1)
    // Insert at new position
    newQuestions.splice(index, 0, draggedItem)

    setFormData({ ...formData, questions: newQuestions })
    setDraggedIndex(index)
  }

  /**
   * Handle drop
   */
  const handleDrop = (e) => {
    e.preventDefault()
    setDraggedIndex(null)
  }

  /**
   * Handle drag end
   */
  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  /**
   * Update question field
   */
  const updateQuestion = (index, field, value) => {
    const newQuestions = [...formData.questions]
    newQuestions[index][field] = value
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Add option to question
   */
  const addOption = (questionIndex) => {
    const newQuestions = [...formData.questions]
    const optionId = `opt${newQuestions[questionIndex].options.length + 1}`
    newQuestions[questionIndex].options.push({
      id: optionId,
      text: '',
      image: null,
    })
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Remove option from question
   */
  const removeOption = (questionIndex, optionIndex) => {
    const newQuestions = [...formData.questions]
    newQuestions[questionIndex].options = newQuestions[questionIndex].options.filter(
      (_, i) => i !== optionIndex
    )
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Update option text
   */
  const updateOption = (questionIndex, optionIndex, text) => {
    const newQuestions = [...formData.questions]
    newQuestions[questionIndex].options[optionIndex].text = text
    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Upload image for question
   */
  const handleImageUpload = async (questionIndex, file) => {
    try {
      const response = await uploadService.uploadImage(file)
      const newQuestions = [...formData.questions]
      newQuestions[questionIndex].images.push({
        id: `img${Date.now()}`,
        url: response.data.url,
        caption: '',
      })
      setFormData({ ...formData, questions: newQuestions })
      alert('อัพโหลดรูปภาพสำเร็จ!')
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    }
  }

  /**
   * Handle checkbox correct answer toggle
   */
  const handleCheckboxCorrectAnswer = (questionIndex, optionId) => {
    const newQuestions = [...formData.questions]
    const currentAnswer = newQuestions[questionIndex].correctAnswer || []

    if (currentAnswer.includes(optionId)) {
      newQuestions[questionIndex].correctAnswer = currentAnswer.filter(id => id !== optionId)
    } else {
      newQuestions[questionIndex].correctAnswer = [...currentAnswer, optionId]
    }

    setFormData({ ...formData, questions: newQuestions })
  }

  /**
   * Submit survey update
   */
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!formData.title.trim()) {
      alert('กรุณากรอกชื่อแบบสอบถาม')
      return
    }

    if (formData.questions.length === 0) {
      alert('กรุณาเพิ่มคำถามอย่างน้อย 1 ข้อ')
      return
    }

    // Validate questions
    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i]
      if (!q.question.trim()) {
        alert(`กรุณากรอกคำถามที่ ${i + 1}`)
        return
      }
      if (q.type !== 'text' && q.options.length < 2) {
        alert(`คำถามที่ ${i + 1} ต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก`)
        return
      }
    }

    try {
      setSaving(true)
      await surveyService.update(linkId, formData)
      alert('บันทึกการแก้ไขสำเร็จ!')
      navigate('/')
    } catch (err) {
      alert(`เกิดข้อผิดพลาด: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const questionTypes = [
    { value: 'text', label: '📝 Text', desc: 'คำตอบแบบข้อความ' },
    { value: 'multiple_choice', label: '⭕ Multiple Choice', desc: 'เลือกได้ 1 ข้อ' },
    { value: 'checkbox', label: '☑️ Checkbox', desc: 'เลือกได้หลายข้อ' },
  ]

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
          onClick={() => navigate('/')}
          className="mt-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          กลับหน้าหลัก
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">แก้ไขแบบสอบถาม</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">ข้อมูลพื้นฐาน</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ชื่อแบบสอบถาม *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="ระบุชื่อแบบสอบถาม"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                คำอธิบาย
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                rows="3"
                placeholder="อธิบายเพิ่มเติมเกี่ยวกับแบบสอบถามนี้"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                จำกัดเวลา (นาที)
              </label>
              <input
                type="number"
                value={formData.timeLimit / 60}
                onChange={(e) =>
                  setFormData({ ...formData, timeLimit: parseInt(e.target.value) * 60 || 0 })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                min="0"
                placeholder="0 = ไม่จำกัดเวลา"
              />
            </div>
          </div>
        </div>

        {/* Questions */}
        {formData.questions.map((question, qIndex) => (
          <div
            key={question.id}
            draggable
            onDragStart={(e) => handleDragStart(e, qIndex)}
            onDragOver={handleDragOver}
            onDragEnter={(e) => handleDragEnter(e, qIndex)}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            className={`bg-white rounded-lg shadow p-6 transition-shadow ${
              draggedIndex === qIndex ? 'opacity-50' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => moveQuestionUp(qIndex)}
                    disabled={qIndex === 0}
                    className="text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="เลื่อนขึ้น"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => moveQuestionDown(qIndex)}
                    disabled={qIndex === formData.questions.length - 1}
                    className="text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="เลื่อนลง"
                  >
                    ▼
                  </button>
                </div>
                <div className="text-2xl cursor-grab active:cursor-grabbing">⋮⋮</div>
                <h3 className="text-lg font-semibold text-gray-900">
                  คำถามที่ {qIndex + 1} ({question.type === 'text' ? '📝 Text' : question.type === 'multiple_choice' ? '⭕ Multiple Choice' : '☑️ Checkbox'})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                🗑️ ลบ
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  คำถาม *
                </label>
                <input
                  type="text"
                  value={question.question}
                  onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="ระบุคำถาม"
                  required
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  รูปภาพประกอบ
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      handleImageUpload(qIndex, e.target.files[0])
                    }
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                {question.images.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {question.images.map((img) => (
                      <img
                        key={img.id}
                        src={`http://localhost:8080${img.url}`}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded border"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Options for multiple_choice and checkbox */}
              {question.type !== 'text' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      ตัวเลือก
                    </label>
                    <button
                      type="button"
                      onClick={() => addOption(qIndex)}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      + เพิ่มตัวเลือก
                    </button>
                  </div>
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <div key={option.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={option.text}
                          onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder={`ตัวเลือกที่ ${oIndex + 1}`}
                        />
                        {question.type === 'multiple_choice' && (
                          <button
                            type="button"
                            onClick={() => updateQuestion(qIndex, 'correctAnswer', option.id)}
                            className={`px-3 py-2 rounded ${
                              question.correctAnswer === option.id
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                            title="คำตอบที่ถูกต้อง"
                          >
                            ✓
                          </button>
                        )}
                        {question.type === 'checkbox' && (
                          <button
                            type="button"
                            onClick={() => handleCheckboxCorrectAnswer(qIndex, option.id)}
                            className={`px-3 py-2 rounded ${
                              question.correctAnswer?.includes(option.id)
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                            title="คำตอบที่ถูกต้อง"
                          >
                            ✓
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeOption(qIndex, oIndex)}
                          className="text-red-600 hover:text-red-700"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Add Question Buttons */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">เพิ่มคำถาม</h3>
          <div className="grid grid-cols-3 gap-4">
            {questionTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => addQuestion(type.value)}
                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
              >
                <span className="text-2xl mb-2">{type.label.split(' ')[0]}</span>
                <span className="text-sm font-medium text-gray-700">{type.label.split(' ')[1]}</span>
                <span className="text-xs text-gray-500 mt-1">{type.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            disabled={saving}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50"
            disabled={saving}
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditSurvey
