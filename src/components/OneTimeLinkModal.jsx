import { useState } from 'react'

/**
 * OneTimeLinkModal Component - Display and copy one-time link
 */
function OneTimeLinkModal({ isOpen, onClose, linkData }) {
  const [copied, setCopied] = useState(false)

  if (!isOpen || !linkData) return null

  const fullUrl = `${window.location.origin}${linkData.url}`

  /**
   * Copy link to clipboard
   */
  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  /**
   * Format expiry date
   */
  const formatExpiry = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              🔗 ลิงก์ใช้ครั้งเดียว
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-4">
            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <span className="text-yellow-600 text-xl">⚠️</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-yellow-800 mb-1">คำเตือน</h3>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• ลิงก์นี้ใช้ได้เพียงครั้งเดียวเท่านั้น</li>
                    <li>• เมื่อเปิดลิงก์แล้วจะต้องทำแบบสอบถามให้เสร็จ</li>
                    <li>• หากปิดหน้าหรือรีเฟรชระหว่างทำ ลิงก์จะถูกทำเครื่องหมายว่าใช้แล้ว</li>
                    <li>• ไม่สามารถเปิดลิงก์ซ้ำได้อีก</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Link Display */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ลิงก์แบบสอบถาม
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={fullUrl}
                  readOnly
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 font-mono text-sm"
                />
                <button
                  onClick={handleCopy}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    copied
                      ? 'bg-green-600 text-white'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {copied ? '✓ คัดลอกแล้ว' : '📋 คัดลอก'}
                </button>
              </div>
            </div>

            {/* Token Info */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Token:</span>
                <span className="font-mono text-gray-900">{linkData.token}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">หมดอายุ:</span>
                <span className="text-gray-900">{formatExpiry(linkData.expiresAt)}</span>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">วิธีใช้งาน</h3>
              <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                <li>คัดลอกลิงก์ด้านบน</li>
                <li>ส่งให้ผู้ที่ต้องการทำแบบสอบถาม</li>
                <li>แจ้งให้ทำแบบสอบถามให้เสร็จในครั้งเดียว</li>
                <li>อย่าปิดหน้าหรือรีเฟรชระหว่างทำ</li>
              </ol>
            </div>
          </div>

          {/* Close Button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default OneTimeLinkModal
