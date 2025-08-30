/** @format */

import { useState, useEffect, useRef } from 'react'
import { getProvider } from '../utils/WalletUtil'

interface TransactionStatusProps {
  txHash: string
  onComplete?: () => void
  onError?: (error: string) => void
}

interface TxStatus {
  stage: 'pending' | 'success' | 'failed'
  confirmations: number
  hash: string
  error?: string
}

export default function TransactionStatus({
  txHash,
  onComplete,
  onError
}: TransactionStatusProps) {
  const [status, setStatus] = useState<TxStatus>({
    stage: 'pending',
    confirmations: 0,
    hash: txHash
  })

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!txHash) return

    const provider = getProvider()
    if (!provider) {
      onError?.('无法获取网络提供者')
      return
    }

    // 清除之前的轮询
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }

    // 开始轮询查询交易状态
    const pollTransactionStatus = () => {
      pollingIntervalRef.current = setInterval(async () => {
        try {
          console.log('轮询查询交易状态:', txHash)

          // 获取交易回执
          const receipt = await provider.getTransactionReceipt(txHash)

          if (!receipt) {
            return
          }
          // 获取当前区块高度计算确认数
          const currentBlock = await provider.getBlockNumber()
          const confirmations = currentBlock - receipt.blockNumber + 1
          // 更新状态 - 有receipt就是成功
          setStatus((prev) => ({
            ...prev,
            confirmations: confirmations,
            stage: 'success'
          }))

          // 第一次成功时触发回调
          if (status.stage === 'pending') {
            onComplete?.()
          }
        } catch (pollError) {
          console.error('轮询查询交易状态失败:', pollError)
          // 网络错误不停止轮询，继续尝试
        }
      }, 3000) // 每3秒轮询一次
    }

    pollTransactionStatus()

    // 1分钟后停止轮询
    setTimeout(() => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
        console.log('1分钟轮询结束，停止监听')
      }
    }, 60000)

    // 清理函数
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [txHash, onComplete, onError])

  if (!txHash) return null

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">交易状态</h3>

      <div className="space-y-4">
        {/* 交易哈希 */}
        <div className="text-sm">
          <span className="text-gray-600">交易哈希: </span>
          <a
            href={`https://sepolia.etherscan.io/tx/${status.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-blue-600 hover:text-blue-800 underline text-xs break-all"
          >
            {status.hash}
          </a>
        </div>

        {/* 进度条 */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">
              {status.stage === 'pending' && '提交交易中...'}
              {status.stage === 'success' && '交易成功 ✓'}
              {status.stage === 'failed' && '交易失败 ✗'}
            </span>
            <span className="text-gray-500">
              {status.stage === 'success' && `${status.confirmations} 个确认`}
            </span>
          </div>

          {/* 进度条视觉 */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                status.stage === 'pending'
                  ? 'w-1/4 bg-yellow-500'
                  : status.stage === 'success'
                  ? 'w-full bg-green-500'
                  : 'w-full bg-red-500'
              }`}
            />
          </div>

          {/* 状态说明 */}
          <div className="text-xs text-gray-500">
            {status.stage === 'pending' && '交易已提交，等待网络打包...'}
            {status.stage === 'success' && '交易成功！您的转账已完成。'}
            {status.stage === 'failed' && status.error}
          </div>
        </div>
      </div>
    </div>
  )
}
