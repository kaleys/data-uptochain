/** @format */

import { useState, useEffect } from 'react'
import { ethers, toUtf8String } from 'ethers'
import { useWallet } from '../contexts/WalletContext'
import {
  API,
  calculateGasFee,
  getSigner,
  getProvider
} from '../utils/WalletUtil'
import TransactionStatus from './TransactionStatus'

export default function NormalTx() {
  const { account, chainId, balance, updateWalletState } = useWallet()
  const [loading, setLoading] = useState(false)
  const [txHash, setTxHash] = useState('')
  const [transactions, setTransactions] = useState<any[]>([]) // 交易记录
  const [loadingTxs, setLoadingTxs] = useState(false)
  const [showTransactionStatus, setShowTransactionStatus] = useState(false)
  const [error, setError] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [confirmData, setConfirmData] = useState<{
    recipient: string
    amount: string
    message: string
    estimatedFee: string
  } | null>(null)

  const [formData, setFormData] = useState({
    recipient: '',
    amount: '',
    message: ''
  })

  // 调用Etherscan API获取交易记录
  const fetchTransactions = async () => {
    if (!account || chainId !== 11155111) return

    setLoadingTxs(true)
    try {
      // 调用Sepolia Etherscan API
      const response = await fetch(`${API.sepolia}&address=${account}`)
      const data = await response.json()
      console.log('Etherscan API 响应:', data)

      if (data.status === '1' && data.result) {
        const txs = data.result.map((tx: any) => {
          const gasFee = ethers.formatEther(
            BigInt(tx.gasPrice || 0) * BigInt(tx.gasUsed || 0)
          )
          return {
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: ethers.formatEther(tx.value),
            blockNumber: parseInt(tx.blockNumber),
            timestamp: parseInt(tx.timeStamp),
            data: tx.input || '0x',
            gasFee: gasFee,
            decodedData:
              !tx.contractAddress && !tx.functionName
                ? toUtf8String(tx.input)
                : null
          }
        })

        setTransactions(txs)
        console.log('找到交易:', txs.length)
      } else {
        console.log('没有找到交易记录或API调用失败')
        setTransactions([])
      }
    } catch (error) {
      console.error('获取交易失败:', error)
      setTransactions([])
    } finally {
      setLoadingTxs(false)
    }
  }

  useEffect(() => {
    if (account && chainId === 11155111) {
      fetchTransactions()
    }
  }, [account, chainId])

  // 交易第一步
  const handlePrepareTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!account || chainId !== 11155111) {
      setError('请检查钱包连接状态')
      return
    }

    if (!formData.recipient || !formData.amount) {
      setError('请填写完整的转账信息')
      return
    }

    if (!ethers.isAddress(formData.recipient)) {
      setError('收款地址格式不正确')
      return
    }

    // 确保金额格式正确
    const parsedAmount = ethers.parseEther(formData.amount)
    const ethBalance = ethers.parseEther(balance)
    if (ethBalance <= parsedAmount) {
      setError('你的余额不足，无法完成转账')
      return
    }

    setLoading(true)

    try {
      const tx = {
        from: account,
        to: formData.recipient,
        value: parsedAmount
      }

      // 计算预估手续费
      const { feeInETH } = await calculateGasFee(tx)

      setConfirmData({
        recipient: formData.recipient,
        amount: formData.amount,
        message: formData.message,
        estimatedFee: feeInETH.toFixed(8)
      })
      setShowConfirmModal(true)
    } catch (error: any) {
      if (error.code === 'ACTION_REJECTED') {
        setError('交易被用户拒绝')
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        setError('余额不足，转账失败')
      } else {
        setError(`转账失败: ${error.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  // 交易第二步，确认部分
  const handleConfirmTransaction = async () => {
    if (!confirmData || !account) return

    setLoading(true)
    setShowConfirmModal(false)
    setError('')

    try {
      const provider = getProvider()
      const signer = await getSigner()
      if (!signer || !provider) return

      const tx = {
        to: confirmData.recipient,
        value: ethers.parseEther(confirmData.amount)
      }

      // 发送交易
      const txResponse = await signer.sendTransaction(tx)

      setTxHash(txResponse.hash)
      setShowTransactionStatus(true)
    } catch (error: any) {
      const errorMessage =
        error.code === 'ACTION_REJECTED'
          ? '交易被用户拒绝'
          : error.code === 'INSUFFICIENT_FUNDS'
          ? '余额不足，转账失败'
          : `转账失败: ${error.message}`

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelConfirm = () => {
    setShowConfirmModal(false)
    setConfirmData(null)
    setLoading(false)
  }

  const updateAccountBalance = async () => {
    try {
      if (!account) return
      const provider = getProvider()
      if (!provider) return
      const newBalance = await provider.getBalance(account)
      const balanceInEth = ethers.formatEther(newBalance)

      updateWalletState({ balance: balanceInEth })
    } catch (error) {
      console.error('更新余额失败:', error)
    }
  }

  const handleTransactionComplete = () => {
    // 立即更新余额
    updateAccountBalance()

    // 刷新交易记录
    setTimeout(() => fetchTransactions(), 2000)

    // 清除状态和表单
    setTimeout(() => {
      setFormData({ recipient: '', amount: '', message: '' })
      setConfirmData(null)
      setTxHash('')
      setShowTransactionStatus(false)
    }, 1000)
  }

  const handleTransactionError = (error: string) => {
    console.error('交易状态错误:', error)
    setError(error)

    // 5秒后清除状态
    setTimeout(() => {
      setShowTransactionStatus(false)
    }, 5000)
  }

  // 自动清除错误消息
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  return (
    <div className="space-y-6">
      {/* 转账表单 */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">普通转账</h3>

        {/* 错误显示 */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handlePrepareTransaction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">收款地址</label>
            <input
              type="text"
              name="recipient"
              value={formData.recipient}
              onChange={(e) => {
                setFormData({ ...formData, recipient: e.target.value })
                if (error) setError('')
              }}
              placeholder="0x..."
              className={`w-full px-3 py-2 border rounded-lg text-sm transition-colors ${
                error && !formData.recipient
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                金额 (ETH)
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={(e) => {
                  setFormData({ ...formData, amount: e.target.value })
                  if (error) setError('')
                }}
                placeholder="0.001"
                step="0.000001"
                min="0"
                className={`w-full px-3 py-2 border rounded-lg text-sm transition-colors ${
                  error && !formData.amount
                    ? 'border-red-300 focus:border-red-500'
                    : 'border-gray-300 focus:border-blue-500'
                }`}
              />
              {balance && (
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-500">
                    当前余额: {balance} ETH
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || !account || chainId !== 11155111}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg disabled:opacity-50 text-sm hover:bg-blue-700 transition-colors"
            >
              {loading ? '处理中...' : '确认转账'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData({ recipient: '', amount: '', message: '' })
                setTxHash('')
                setError('')
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              重置
            </button>
          </div>
        </form>

        {txHash && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              交易已发送: {txHash.slice(0, 10)}...
            </p>
          </div>
        )}

        {chainId !== 11155111 && (
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">请切换到Sepolia测试网</p>
          </div>
        )}
      </div>

      {/* 转账确认模態窗 */}
      {showConfirmModal && confirmData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-semibold mb-4 text-center">确认转账</h3>

            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">收款地址:</span>
                    <span className="font-mono text-xs break-all">
                      {confirmData.recipient}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">转账金额:</span>
                    <span className="font-semibold text-lg text-blue-600">
                      {confirmData.amount} ETH
                    </span>
                  </div>
                  {confirmData.message && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">数据留言:</span>
                      <span className="break-all">{confirmData.message}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">当前余额:</span>
                    <span className="font-semibold">{balance} ETH</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">预估手续费:</span>
                    <span className="font-semibold text-orange-600">
                      {confirmData.estimatedFee}ETH
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-blue-800">
                  ⚠️ 请仔细检查转账信息，交易一旦发送无法撤销。
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancelConfirm}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleConfirmTransaction}
                disabled={loading}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {loading ? '发送中...' : '确认发送'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 交易状态组件 */}
      {showTransactionStatus && txHash && (
        <TransactionStatus
          txHash={txHash}
          onComplete={handleTransactionComplete}
          onError={handleTransactionError}
        />
      )}

      {/* 交易记录 */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">交易记录</h3>
          <button
            onClick={() => {
              console.log('刷新按钮被点击')
              fetchTransactions()
            }}
            disabled={loadingTxs}
            className="text-sm text-blue-600 hover:text-blue-800 px-3 py-1 border rounded"
          >
            {loadingTxs ? '加载中...' : '刷新'}
          </button>
        </div>

        {!account ? (
          <p className="text-center py-4 text-gray-500">请先连接钱包</p>
        ) : chainId !== 11155111 ? (
          <p className="text-center py-4 text-gray-500">
            请切换到Sepolia测试网
          </p>
        ) : transactions.length === 0 ? (
          <p className="text-center py-4 text-gray-500">暂无交易记录</p>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx, index) => {
              return (
                <div
                  key={index}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="space-y-3">
                    {/* 交易基本信息 */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-blue-600">
                        {tx.from?.toLowerCase() === account?.toLowerCase()
                          ? '发送交易'
                          : '接收交易'}
                      </span>
                      <span className="text-xs text-gray-500">
                        #{tx.blockNumber}
                      </span>
                    </div>

                    {/* 交易哈希 */}
                    <div className="text-sm">
                      <span className="text-gray-600">交易哈希: </span>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-blue-600 hover:text-blue-800 underline text-xs"
                      >
                        {tx.hash}
                      </a>
                    </div>

                    {/* 地址信息 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">发送方: </span>
                        <div className="font-mono text-xs bg-white px-2 py-1 rounded border mt-1">
                          {tx.from}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">接收方: </span>
                        <div className="font-mono text-xs bg-white px-2 py-1 rounded border mt-1">
                          {tx.to || '合约创建'}
                        </div>
                      </div>
                    </div>

                    {/* 金额和Gas信息 */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">转账金额: </span>
                        <span className="font-semibold text-green-600">
                          {parseFloat(tx.value).toFixed(6)} ETH
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Gas费用: </span>
                        <span className="font-semibold text-gray-500">
                          {tx.gasFee ? parseFloat(tx.gasFee).toFixed(8) : 'N/A'}{' '}
                          ETH
                        </span>
                      </div>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-600">时间: </span>
                      <span className="text-gray-800">
                        {new Date(tx.timestamp * 1000).toLocaleString()}
                      </span>
                    </div>

                    {/* 数据内容 */}
                    {tx.decodedData ? (
                      <div className="text-sm">
                        <span className="text-gray-600">
                          数据留言 (解码文本):{' '}
                        </span>
                        <div className="bg-blue-50 px-2 py-2 rounded border text-blue-800 mt-1 break-all">
                          {tx.decodedData}
                        </div>
                      </div>
                    ) : (
                      tx.data &&
                      tx.data !== '0x' && (
                        <div className="text-sm">
                          <span className="text-gray-600">
                            Input Data (十六进制):{' '}
                          </span>
                          <div className="font-mono text-xs bg-white px-2 py-2 rounded border mt-1 break-all">
                            {tx.data}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
