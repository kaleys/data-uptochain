/** @format */

import { useEffect, useState } from 'react'

type ToastType = 'success' | 'error' | 'info'

interface ToastProps {
  type: ToastType
  title: string
  message?: string
  duration?: number
  onClose: () => void
}

const toastConfig = {
  success: {
    icon: '🎉',
    bgColor: 'bg-gradient-to-r from-green-50 to-emerald-50',
    borderColor: 'border-green-200',
    iconBg: 'bg-gradient-to-r from-green-400 to-emerald-500',
    iconColor: 'text-white',
    titleColor: 'text-green-800',
    messageColor: 'text-green-700',
    shadow: 'shadow-green-200/50'
  },
  error: {
    icon: '⚠️',
    bgColor: 'bg-gradient-to-r from-red-50 to-pink-50',
    borderColor: 'border-red-200',
    iconBg: 'bg-gradient-to-r from-red-400 to-pink-500',
    iconColor: 'text-white',
    titleColor: 'text-red-800',
    messageColor: 'text-red-700',
    shadow: 'shadow-red-200/50'
  },
  info: {
    icon: '💡',
    bgColor: 'bg-gradient-to-r from-blue-50 to-indigo-50',
    borderColor: 'border-blue-200',
    iconBg: 'bg-gradient-to-r from-blue-400 to-indigo-500',
    iconColor: 'text-white',
    titleColor: 'text-blue-800',
    messageColor: 'text-blue-700',
    shadow: 'shadow-blue-200/50'
  }
}

export default function Toast({ 
  type, 
  title, 
  message, 
  duration = 3000, 
  onClose 
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)
  const config = toastConfig[type]

  useEffect(() => {
    // 显示动画
    setIsVisible(true)
    
    // 自动关闭
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 300) // 等待动画完成
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 pointer-events-none">
      <div 
        className={`
          ${config.bgColor} ${config.borderColor} ${config.shadow}
          border-2 rounded-xl shadow-2xl p-5 max-w-md w-full backdrop-blur-sm
          transform transition-all duration-500 ease-out pointer-events-auto
          ${isVisible 
            ? 'translate-y-0 opacity-100 scale-100 rotate-0' 
            : '-translate-y-6 opacity-0 scale-95 rotate-1'
          }
        `}
      >
        <div className="flex items-start space-x-4">
          <div className={`
            ${config.iconBg} rounded-full p-3 flex-shrink-0 shadow-lg
            transform transition-transform duration-300 hover:scale-110
          `}>
            <span className={`text-xl ${config.iconColor}`}>{config.icon}</span>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className={`text-lg font-bold ${config.titleColor} mb-2 leading-tight`}>
              {title}
            </h3>
            {message && (
              <p className={`text-sm ${config.messageColor} leading-relaxed`}>
                {message}
              </p>
            )}
          </div>
          
          <button
            onClick={() => {
              setIsVisible(false)
              setTimeout(onClose, 300)
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-all duration-200 hover:rotate-90 p-1 rounded-full hover:bg-white/50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}