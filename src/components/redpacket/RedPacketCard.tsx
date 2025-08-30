/** @format */

interface RedPacket {
  id: number
  creator: string
  totalAmount: string
  remainingAmount: string
  count: number
  remaining: number
  isEqual: boolean
  message?: string
}

interface RedPacketCardProps {
  packet: RedPacket
  onGrab: (id: number) => Promise<void>
  loading?: boolean
  currentAccount?: string
}

export default function RedPacketCard({
  packet,
  onGrab,
  loading = false,
  currentAccount
}: RedPacketCardProps) {
  const isDisabled = packet.remaining === 0 || loading
  const isOwner = currentAccount && packet.creator.toLowerCase() === currentAccount.toLowerCase()
  
  const handleGrab = async () => {
    if (isDisabled) return
    try {
      await onGrab(packet.id)
    } catch (error) {
      console.error('抢红包失败:', error)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const getProgressPercentage = () => {
    if (packet.count === 0) return 0
    return ((packet.count - packet.remaining) / packet.count) * 100
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-red-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">红</span>
          </div>
          <div>
            <div className="font-medium text-gray-800">
              来自 {formatAddress(packet.creator)}
              {isOwner && <span className="text-xs text-blue-500 ml-1">(我)</span>}
            </div>
            <div className="text-sm text-gray-500">
              {packet.message || '恭喜发财，大吉大利！'}
            </div>
            <div className="text-xs text-gray-400">
              {packet.isEqual ? '普通红包' : '拼手气红包'} · ID: {packet.id}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-red-600">
            {parseFloat(packet.remainingAmount).toFixed(4)} ETH
          </div>
          <div className="text-sm text-gray-500">
            {packet.remaining}/{packet.count} 剩余
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1 bg-gray-200 rounded-full h-2 mr-4">
          <div
            className="bg-gradient-to-r from-red-500 to-pink-500 h-2 rounded-full transition-all duration-500"
            style={{
              width: `${getProgressPercentage()}%`
            }}
          />
        </div>
        <button
          onClick={handleGrab}
          disabled={isDisabled}
          className={`px-6 py-2 rounded-xl font-medium transition-all duration-200 ${
            isDisabled
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg transform hover:scale-105'
          }`}
        >
          {loading
            ? '抢夺中...'
            : packet.remaining > 0
            ? `🧧 ${isOwner ? '抢自己的红包' : '抢红包'}`
            : '已抢完'}
        </button>
      </div>

      {packet.remaining === 0 && (
        <div className="mt-4 text-center text-sm text-gray-500 bg-gray-50 rounded-lg py-2">
          🎉 红包已被抢完
        </div>
      )}
    </div>
  )
}