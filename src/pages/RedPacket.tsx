/** @format */

import { useEffect } from 'react'
import { useWallet } from '../contexts/WalletContext'
import { useRedPacketContract } from '../hooks/redPacket'
import { useToast } from '../hooks/useToast'
import CreateRedPacketForm from '../components/redpacket/CreateRedPacketForm'
import RedPacketList from '../components/redpacket/RedPacketList'
import UserStats from '../components/redpacket/UserStats'
import ToastContainer from '../components/common/ToastContainer'

export default function RedPacket() {
  const { account } = useWallet()
  const { toasts, removeToast, success, error: showError } = useToast()
  const {
    redPackets,
    loading,
    userStats,
    createRedPacket,
    grabRedPacket,
    fetchRedPackets
  } = useRedPacketContract()

  useEffect(() => {
    fetchRedPackets()
  }, [fetchRedPackets])

  const handleCreateRedPacket = async (data: {
    totalAmount: string
    count: number
    isEqual: boolean
  }) => {
    try {
      await createRedPacket(data, account)
      success(
        '🎊 红包创建成功！',
        `已发出 ${data.totalAmount} ETH 的${
          data.isEqual ? '均分' : '随机'
        }红包，共 ${data.count} 个。快邀请朋友来抢吧！`
      )
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建红包失败'
      showError('❌ 创建失败', errorMessage)
    }
  }

  const handleGrabRedPacket = async (redPacketId: number) => {
    try {
      await grabRedPacket(redPacketId, account)

      // 等待一小段时间让事件处理完成
      setTimeout(() => {
        const grabbedAmount = window.lastGrabbedAmount
        if (grabbedAmount) {
          success(
            '🎉 抢红包成功！',
            `恭喜你抢到了 ${parseFloat(grabbedAmount).toFixed(
              4
            )} ETH！快去统计里看看总收益吧~`
          )
          window.lastGrabbedAmount = undefined // 清理
        } else {
          success('🎉 抢红包成功！', '恭喜你抢到红包啦，快去统计里看看吧~')
        }
      }, 1000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '抢红包失败'
      showError('抢红包失败', errorMessage)
    }
  }

  const handleRefreshPackets = () => {
    fetchRedPackets()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 钱包状态检查 */}
        {!account && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl mb-6">
            <div className="flex">
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>请先连接钱包以使用红包功能</span>
            </div>
          </div>
        )}

        {/* 创建红包和统计信息 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <CreateRedPacketForm
            onSubmit={handleCreateRedPacket}
            loading={loading}
          />
          <UserStats stats={userStats} currentAccount={account} />
        </div>

        {/* 红包列表 */}
        <div>
          <RedPacketList
            packets={redPackets}
            onGrab={handleGrabRedPacket}
            loading={loading}
            currentAccount={account}
            onRefresh={handleRefreshPackets}
          />
        </div>
      </div>

      {/* Toast弹窗 */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  )
}
