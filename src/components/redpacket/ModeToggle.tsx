/** @format */

interface ModeToggleProps {
  activeMode: 'create' | 'grab'
  onModeChange: (mode: 'create' | 'grab') => void
}

export default function ModeToggle({ activeMode, onModeChange }: ModeToggleProps) {
  return (
    <div className="mb-8">
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-2 border border-white/20 shadow-lg inline-flex">
        <button
          onClick={() => onModeChange('create')}
          className={`py-3 px-8 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeMode === 'create'
              ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg transform scale-105'
              : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
          }`}
        >
          🧧 创建红包
        </button>
        <button
          onClick={() => onModeChange('grab')}
          className={`py-3 px-8 rounded-xl font-medium text-sm transition-all duration-200 ${
            activeMode === 'grab'
              ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg transform scale-105'
              : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
          }`}
        >
          🎉 抢红包
        </button>
      </div>
    </div>
  )
}