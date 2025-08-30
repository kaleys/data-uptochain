/** @format */

import { useState, useEffect, useRef } from 'react'
import { ethers } from 'ethers'
import { useWallet } from '../contexts/WalletContext'
import { getSigner, getProvider } from '../utils/WalletUtil'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../config/contractBurn'
import TransactionStatus from './TransactionStatus'

interface BurnRecord {
  txHash: string
  from: string
  value: string
  timestamp: number
  blockNumber: number
  gasFee: string
}

const STORAGE_KEY = 'burn_records'

export default function ContractTx() {
  const { account, chainId, balance, updateWalletState } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('')
  const [txHash, setTxHash] = useState('')
  const [showTransactionStatus, setShowTransactionStatus] = useState(false)
  const [burnRecords, setBurnRecords] = useState<any[]>([])

  const contractIntance = useRef<ethers.Contract | null>(null)

  // localStorage操作函数
  const saveBurnRecord = (record: BurnRecord) => {
    try {
      const existingRecords = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      )
      // 检查是否已存在（避免重复）
      const exists = existingRecords.find(
        (r: BurnRecord) => r.txHash === record.txHash
      )
      if (!exists) {
        existingRecords.unshift(record)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingRecords))
        setBurnRecords(existingRecords)
      }
    } catch (error) {
      console.error('保存燃烧记录失败:', error)
    }
  }

  const loadBurnRecords = () => {
    try {
      const records = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      setBurnRecords(records)
    } catch (error) {
      console.error('加载燃烧记录失败:', error)
    }
  }

  const getContract = async () => {
    if (!contractIntance.current) {
      const signer = await getSigner()
      if (signer) {
        contractIntance.current = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          signer
        )
      }
    }
    return contractIntance.current
  }

  // 监听合约Burned事件
  const setupEventListener = async () => {
    try {
      const contract = await getContract()
      if (!contract) {
        throw new Error('无法获取合约实例')
      }

      // 监听新的Burned事件
      contract.on('Burned', async (from, value, event) => {
        const provider = await getProvider()
        // 为了拿时间，以太坊，只有区块有时间戳
        const block = await provider?.getBlock(event.log.blockNumber)
        const receipt = await provider?.getTransactionReceipt(
          event.log.transactionHash
        )
        // 计算gas费用
        let gasFee = '0'
        if (receipt) {
          const gasUsed = receipt.gasUsed
          const gasPrice = receipt.gasPrice || BigInt(0)
          const totalGasCost = gasUsed * gasPrice
          gasFee = ethers.formatEther(totalGasCost)
          console.log('Gas费用计算:', {
            gasUsed: gasUsed.toString(),
            gasPrice: gasPrice.toString(),
            totalGasCost: totalGasCost.toString(),
            gasFeeInEth: gasFee
          })
        }

        const burnRecord: BurnRecord = {
          txHash: event.log.transactionHash,
          from: from,
          value: ethers.formatEther(value),
          timestamp: block?.timestamp ?? Math.floor(Date.now() / 1000),
          blockNumber: event.log.blockNumber,
          gasFee: gasFee
        }

        saveBurnRecord(burnRecord)
      })

      console.log('已设置Burned事件监听器')
    } catch (error) {
      console.error('设置事件监听器失败:', error)
    }
  }

  useEffect(() => {
    if (chainId === 11155111) {
      loadBurnRecords()
      setupEventListener()
    }
  }, [chainId])

  // 组件初始加载
  useEffect(() => {
    loadBurnRecords()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!account || chainId !== 11155111) {
      setError('请检查钱包连接状态')
      return
    }
    if (amount.trim() === '') {
      setError('请输入燃烧金额')
      return
    }
    setLoading(true)
    setError('')

    try {
      const contract = await getContract()
      if (!contract) {
        setError('无法获取合约实例')
        return
      }
      const value = ethers.parseEther(amount)
      console.log('开始调用burn合约方法...')
      // 调用burn方法，发送ETH到合约
      const tx = await contract.burn({ value })
      setTxHash(tx.hash)
      setShowTransactionStatus(true)
    } catch (error: any) {
      const errorMessage =
        error.code === 'ACTION_REJECTED'
          ? '交易被用户拒绝'
          : error.code === 'INSUFFICIENT_FUNDS'
          ? '余额不足，燃烧失败'
          : `燃烧失败: ${error.message}`

      setError(errorMessage)
      setLoading(false)
    }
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
    console.log('燃烧交易已确认')
    // 立即更新余额
    updateAccountBalance()
    setLoading(false)

    // 事件监听器会自动处理新的Burned事件
    console.log('等待Burned事件触发...')

    // 清除状态和表单
    setTimeout(() => {
      setAmount('')
      setTxHash('')
      setShowTransactionStatus(false)
    }, 5000)
  }

  const handleTransactionError = (error: string) => {
    console.error('交易状态错误:', error)
    setError(error)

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
      {/* 燃烧表单 */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Sepolia燃烧合约</h3>
        <p className="text-gray-600 mb-4">
          通过合约燃烧ETH是不可逆操作，燃烧的资金将永久丢失。此操作通常用于代币通缩机制或慈善捐赠。
        </p>

        {/* 合约信息 */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="text-sm font-medium text-gray-800 mb-2">合约信息</h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div>
              合约地址:{' '}
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-blue-600 hover:text-blue-800 underline break-all"
              >
                {CONTRACT_ADDRESS}
              </a>
            </div>
          </div>
        </div>

        {/* 错误显示 */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              燃烧金额 (ETH)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                if (error) setError('')
              }}
              placeholder="0.001"
              step="0.000001"
              min="0"
              className={`w-full px-3 py-2 border rounded-lg text-sm transition-colors ${
                error && !amount
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500'
              }`}
            />
            {balance && (
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-gray-500">当前余额: {balance} ETH</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || !account || chainId !== 11155111}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg disabled:opacity-50 text-sm hover:bg-red-700 transition-colors"
            >
              {loading ? '处理中...' : '燃烧ETH'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAmount('')
                setError('')
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              重置
            </button>
          </div>
        </form>

        {chainId !== 11155111 && (
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">请切换到Sepolia测试网</p>
          </div>
        )}
      </div>

      {/* 交易状态组件 */}
      {showTransactionStatus && txHash && (
        <TransactionStatus
          txHash={txHash}
          onComplete={handleTransactionComplete}
          onError={handleTransactionError}
        />
      )}

      {/* 燃烧记录列表 */}
      {burnRecords.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold mb-4">燃烧记录</h3>
          <div className="space-y-3">
            {burnRecords.slice(0, 10).map((record) => (
              <div
                key={record.txHash}
                className="p-4 bg-gray-50 rounded-lg border"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="text-sm">
                    <span className="text-gray-600">交易哈希: </span>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${record.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-blue-600 hover:text-blue-800 underline text-xs"
                    >
                      {record.txHash.slice(0, 10)}...{record.txHash.slice(-8)}
                    </a>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-red-600">
                      {record.value} ETH
                    </div>
                    <div className="text-xs text-gray-500">
                      Gas: {parseFloat(record.gasFee || '0').toFixed(6)} ETH
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(record.timestamp * 1000).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>
                    燃烧者: {record.from.slice(0, 6)}...{record.from.slice(-4)}
                  </span>
                  <span>
                    区块: <a
                      href={`https://sepolia.etherscan.io/block/${record.blockNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      #{record.blockNumber}
                    </a>
                  </span>
                </div>
              </div>
            ))}
            {burnRecords.length > 10 && (
              <div className="text-center text-sm text-gray-500 mt-4">
                显示最近 10 条记录，共 {burnRecords.length} 条
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
