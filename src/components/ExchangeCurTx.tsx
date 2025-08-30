import { useState } from 'react'

export default function USDTMethod() {
  const [formData, setFormData] = useState({
    recipient: '',
    usdtAmount: '',
    message: '',
    contractAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT合约地址
    swapAmount: ''
  })

  const [step, setStep] = useState(1) // 1: 兑换, 2: 发送

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('USDT发送数据:', formData)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">发送USDT的方式</h3>
        <p className="text-gray-600">兑换ETH为USDT并发送，同时将数据上链</p>
      </div>

      {/* 步骤指示器 */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
            1
          </div>
          <div className="mx-4 text-sm text-gray-600">ETH兑换USDT</div>
          <div className={`w-16 h-0.5 ${step >= 2 ? 'bg-purple-600' : 'bg-gray-200'}`}></div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
            2
          </div>
          <div className="mx-4 text-sm text-gray-600">发送USDT</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 1 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ETH兑换数量
                </label>
                <input
                  type="number"
                  name="swapAmount"
                  value={formData.swapAmount}
                  onChange={handleChange}
                  placeholder="0.1"
                  step="0.001"
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  预计获得USDT
                </label>
                <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-600">
                  ≈ {formData.swapAmount ? (parseFloat(formData.swapAmount) * 3500).toFixed(2) : '0.00'} USDT
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                USDT合约地址
              </label>
              <input
                type="text"
                name="contractAddress"
                value={formData.contractAddress}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                readOnly
              />
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
            >
              下一步：设置发送信息
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                收款方地址
              </label>
              <input
                type="text"
                name="recipient"
                value={formData.recipient}
                onChange={handleChange}
                placeholder="0x..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                USDT发送数量
              </label>
              <input
                type="number"
                name="usdtAmount"
                value={formData.usdtAmount}
                onChange={handleChange}
                placeholder="100.00"
                step="0.01"
                min="0"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                数据附言
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="输入要上链的数据信息..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                上一步
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
              >
                发送USDT
              </button>
            </div>
          </>
        )}
      </form>

      <div className="mt-8 p-4 bg-purple-50 rounded-lg border-l-4 border-purple-400">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-purple-800">
              <strong>说明：</strong>此方式会先将ETH兑换为USDT，然后发送到指定地址。兑换过程会产生滑点和手续费，请注意实际到账金额可能有差异。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}