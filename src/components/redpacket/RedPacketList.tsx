/** @format */

import RedPacketCard from './RedPacketCard'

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

interface RedPacketListProps {
  packets: RedPacket[]
  onGrab: (id: number) => Promise<void>
  loading?: boolean
  currentAccount?: string
  onRefresh?: () => void
}

export default function RedPacketList({
  packets,
  onGrab,
  loading = false,
  currentAccount,
  onRefresh
}: RedPacketListProps) {
  if (packets.length === 0) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-red-100 text-center">
        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-6l-4 4-4-4H4"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">暂无红包</h3>
        <p className="text-gray-500">快去创建第一个红包吧！</p>
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            刷新列表
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {onRefresh && (
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">
            红包列表 ({packets.length})
          </h2>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:bg-gray-400"
          >
            {loading ? '刷新中...' : '刷新'}
          </button>
        </div>
      )}

      {packets.map((packet) => (
        <RedPacketCard
          key={packet.id}
          packet={packet}
          onGrab={onGrab}
          loading={loading}
          currentAccount={currentAccount}
        />
      ))}
    </div>
  )
}
