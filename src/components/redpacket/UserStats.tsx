/** @format */

interface UserStats {
  createdCount: number
  grabbedCount: number
  totalEarnings: string
  totalSpent: string
}

interface UserStatsProps {
  stats: UserStats
  currentAccount?: string
}

export default function UserStats({ stats, currentAccount }: UserStatsProps) {
  if (!currentAccount) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-red-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          📊 我的统计
        </h3>
        <div className="text-center text-gray-500">
          请先连接钱包查看统计信息
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-red-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 我的统计</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-red-500">🧧</span>
            <span className="text-gray-700">创建红包</span>
          </div>
          <span className="font-semibold text-red-600">
            {stats.createdCount} 个
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-orange-500">💸</span>
            <span className="text-gray-700">总支出</span>
          </div>
          <span className="font-semibold text-orange-600">
            {stats.totalSpent} ETH
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-green-500">🎉</span>
            <span className="text-gray-700">抢到红包</span>
          </div>
          <span className="font-semibold text-green-600">
            {stats.grabbedCount} 个
          </span>
        </div>

        <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-yellow-500">💰</span>
            <span className="text-gray-700">总收益</span>
          </div>
          <span className="font-semibold text-yellow-600">
            {stats.totalEarnings} ETH
          </span>
        </div>

        {/* 净收益计算 */}
        {(parseFloat(stats.totalEarnings) > 0 ||
          parseFloat(stats.totalSpent) > 0) && (
          <div
            className={`flex justify-between items-center p-3 rounded-lg border-2 border-dashed ${
              parseFloat(stats.totalEarnings) >= parseFloat(stats.totalSpent)
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-purple-50 border-purple-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              <span
                className={
                  parseFloat(stats.totalEarnings) >=
                  parseFloat(stats.totalSpent)
                    ? 'text-emerald-500'
                    : 'text-purple-500'
                }
              >
                {parseFloat(stats.totalEarnings) >= parseFloat(stats.totalSpent)
                  ? '📈'
                  : '📉'}
              </span>
              <span className="text-gray-700">净收益</span>
            </div>
            <span
              className={`font-bold ${
                parseFloat(stats.totalEarnings) >= parseFloat(stats.totalSpent)
                  ? 'text-emerald-600'
                  : 'text-purple-600'
              }`}
            >
              {parseFloat(stats.totalEarnings) >= parseFloat(stats.totalSpent)
                ? '+'
                : ''}
              {(
                parseFloat(stats.totalEarnings) - parseFloat(stats.totalSpent)
              ).toFixed(6)}{' '}
              ETH
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          当前账户:{' '}
          {`${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`}
        </div>
      </div>
    </div>
  )
}
