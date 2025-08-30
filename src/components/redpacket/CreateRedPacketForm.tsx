/** @format */

import { useState } from 'react'

interface FormData {
  totalAmount: string
  count: string
  isRandom: boolean
}

interface CreateRedPacketFormProps {
  onSubmit: (data: {
    totalAmount: string
    count: number
    isEqual: boolean
  }) => Promise<void>
  loading?: boolean
}

export default function CreateRedPacketForm({
  onSubmit,
  loading = false
}: CreateRedPacketFormProps) {
  const [formData, setFormData] = useState<FormData>({
    totalAmount: '',
    count: '',
    isRandom: false
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.totalAmount || !formData.count) {
      alert('请填写红包金额和个数')
      return
    }

    try {
      await onSubmit({
        totalAmount: formData.totalAmount,
        count: parseInt(formData.count),
        isEqual: !formData.isRandom
      })

      // 重置表单
      setFormData({
        totalAmount: '',
        count: '',
        isRandom: false
      })
    } catch (error) {
      console.error('创建红包失败:', error)
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement
    setFormData({
      ...formData,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    })
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-red-100">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
            />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-1">创建红包</h3>
        <p className="text-sm text-gray-600">发红包给大家，传递快乐与祝福</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              红包总金额 (ETH)
            </label>
            <input
              type="number"
              name="totalAmount"
              value={formData.totalAmount}
              onChange={handleChange}
              placeholder="1.0"
              step="0.0001"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
              required
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              红包个数
            </label>
            <input
              type="number"
              name="count"
              value={formData.count}
              onChange={handleChange}
              placeholder="10"
              min="1"
              max="100"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="isRandom"
            checked={formData.isRandom}
            onChange={handleChange}
            className="w-4 h-4 text-red-500 rounded focus:ring-red-500"
            disabled={loading}
          />
          <label className="text-sm text-gray-700">
            随机金额（拼手气红包）
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 shadow-md ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 transform hover:scale-[1.01]'
          } text-white`}
        >
          {loading ? '创建中...' : '🧧 创建红包'}
        </button>
      </form>
    </div>
  )
}
