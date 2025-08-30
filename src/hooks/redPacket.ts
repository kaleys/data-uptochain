/** @format */

import { useState, useEffect, useCallback, useRef } from 'react'
import { ethers } from 'ethers'
import { useWallet } from '../contexts/WalletContext'
import { getProvider, getSigner } from '../utils/WalletUtil'
import RedPacketAbi from '../config/RedPacket.json'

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

interface CreateRedPacketParams {
  totalAmount: string
  count: number
  isEqual: boolean
}

interface UserStats {
  createdCount: number
  grabbedCount: number
  totalEarnings: string
  totalSpent: string
}

export const useRedPacketContract = () => {
  const [redPackets, setRedPackets] = useState<RedPacket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userStats, setUserStats] = useState<UserStats>({
    createdCount: 0,
    grabbedCount: 0,
    totalEarnings: '0',
    totalSpent: '0'
  })
  const contractRef = useRef<ethers.Contract | null>(null)

  const { account, updateWalletState } = useWallet()

  // 切换用户的时候得重新计算啊
  const connectContract = useCallback(async () => {
    console.log('连接合约正在修改')
    try {
      const provider = await getProvider()
      const contractAddress = import.meta.env.VITE_REDPACKET_CONTRACT_ADDRESS

      if (!contractAddress) {
        throw new Error('合约地址未配置')
      }

      contractRef.current = new ethers.Contract(
        contractAddress,
        RedPacketAbi,
        provider
      )

      return contractRef.current
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '连接合约失败'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }, [account])

  const createRedPacket = useCallback(
    async (params: CreateRedPacketParams, account: string) => {
      if (!contractRef.current || !account) {
        throw new Error('合约未连接或钱包未连接')
      }
      const balance = (await getProvider()?.getBalance(account)) || 0n
      const totalAmountWei = ethers.parseEther(params.totalAmount)
      if (totalAmountWei > balance) {
        throw new Error('金额不够，请充值账户')
      }

      setLoading(true)
      setError(null)

      try {
        const signer = await getSigner()
        const contractWithSigner = contractRef.current.connect(signer)

        const tx = await (contractWithSigner as any).createPacket(
          params.count,
          params.isEqual,
          { value: totalAmountWei }
        )

        const receipt = await tx.wait()

        // 从事件中获取红包ID
        const event = receipt.logs.find((log: any) => {
          try {
            const parsed = contractRef.current?.interface.parseLog(log)
            return parsed?.name === 'PacketCreated'
          } catch {
            return false
          }
        })

        if (event) {
          const parsed = contractRef.current.interface.parseLog(event)
          const redPacketId = parsed?.args.id
          return redPacketId
        }

        return receipt
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '创建红包失败'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const grabRedPacket = useCallback(
    async (redPacketId: number, account: string) => {
      if (!contractRef.current || !account) {
        throw new Error('合约未连接或钱包未连接')
      }

      setLoading(true)
      setError(null)

      try {
        const signer = await getSigner()
        const contractWithSigner = contractRef.current.connect(signer)

        // 检查是否已经抢过
        const isGrabbed = await contractRef.current.isGrabbed(
          redPacketId,
          account
        )
        if (isGrabbed) {
          throw new Error('您已经抢过这个红包了')
        }

        const tx = await (contractWithSigner as any).grabPacket(redPacketId)
        const receipt = await tx.wait()

        return receipt
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '抢红包失败'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // localStorage存储key
  const STORAGE_KEY = 'redpacket_data'

  // 从localStorage加载红包数据
  const loadFromStorage = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const data = JSON.parse(stored)
        setRedPackets(data.redPackets || [])
        return data.redPackets || []
      }
      return []
    } catch (err) {
      console.error('加载本地数据失败:', err)
      return []
    }
  }, [])

  // 保存到localStorage
  const saveToStorage = useCallback((packets: RedPacket[]) => {
    try {
      const data = {
        redPackets: packets,
        lastUpdated: Date.now()
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (err) {
      console.error('保存本地数据失败:', err)
    }
  }, [])

  // 计算用户统计信息
  const calculateUserStats = useCallback(
    (packets: RedPacket[], account: string) => {
      if (!account)
        return {
          createdCount: 0,
          grabbedCount: 0,
          totalEarnings: '0',
          totalSpent: '0'
        }

      // 统计创建的红包数量和总支出
      const createdPackets = packets.filter(
        (p) => p.creator.toLowerCase() === account.toLowerCase()
      )
      const createdCount = createdPackets.length
      const totalSpent = createdPackets
        .reduce((sum, packet) => {
          return sum + parseFloat(packet.totalAmount)
        }, 0)
        .toFixed(6)

      // 从localStorage获取用户抢红包记录
      let grabbedCount = 0
      let totalEarnings = '0'

      try {
        const grabRecordsKey = `grabbed_records_${account.toLowerCase()}`
        const grabRecords = JSON.parse(
          localStorage.getItem(grabRecordsKey) || '[]'
        )

        grabbedCount = grabRecords.length
        totalEarnings = grabRecords
          .reduce((sum: number, record: any) => {
            return sum + parseFloat(record.amount)
          }, 0)
          .toFixed(6)

        console.log('计算用户统计:', {
          account,
          createdCount,
          totalSpent,
          grabbedCount,
          totalEarnings,
          grabRecordsKey,
          grabRecords
        })
      } catch (err) {
        console.error('读取抢红包记录失败:', err)
      }

      return { createdCount, grabbedCount, totalEarnings, totalSpent }
    },
    []
  )

  // 添加事件监听器
  const setupEventListeners = useCallback(() => {
    console.log('合约事件监听')
    if (!contractRef.current) return

    const contract = contractRef.current

    // 先移除所有现有的监听器，避免重复绑定
    contract.removeAllListeners('PacketCreated')
    contract.removeAllListeners('PacketGrabbed')

    // 更新账户金额
    const updateAccountBlance = async (): Promise<void> => {
      const provider = await getProvider()
      if (!provider) {
        return
      }
      const balance = await provider.getBalance(account)
      updateWalletState({
        balance: ethers.formatEther(balance)
      })
    }

    // 监听红包创建事件
    const handlePacketCreated = (
      id: any,
      creator: string,
      totalAmount: any,
      count: any,
      isEqual: boolean
    ) => {
      console.log('红包创建事件:', { id, creator, totalAmount, count, isEqual })

      const newPacket: RedPacket = {
        id: Number(id),
        creator,
        totalAmount: ethers.formatEther(totalAmount),
        remainingAmount: ethers.formatEther(totalAmount),
        count: Number(count),
        remaining: Number(count),
        isEqual,
        message: '恭喜发财，大吉大利！'
      }
      const exist = redPackets.findIndex((packet) => {
        return packet.id == newPacket.id
      })
      if (exist !== -1) {
        return
      }

      setRedPackets((prevPackets) => {
        const updatedPackets = [newPacket, ...prevPackets]
        saveToStorage(updatedPackets)
        return updatedPackets
      })
      updateAccountBlance()
    }

    // 监听红包被抢事件
    const handlePacketGrabbed = (
      id: any,
      taker: string,
      amount: any,
      isFinished: boolean
    ) => {
      console.log('红包被抢事件:', { id, taker, amount, isFinished })

      const grabbedAmount = ethers.formatEther(amount)

      setRedPackets((prevPackets) => {
        const updatedPackets = prevPackets.map((packet) => {
          if (packet.id === Number(id)) {
            const newRemainingAmount = (
              parseFloat(packet.remainingAmount) - parseFloat(grabbedAmount)
            ).toString()
            return {
              ...packet,
              remainingAmount: newRemainingAmount,
              remaining: packet.remaining - 1
            }
          }
          return packet
        })
        saveToStorage(updatedPackets)
        return updatedPackets
      })

      updateAccountBlance()

      // 使用当前的account状态来判断是否为当前用户
      const currentAccount = account
      if (
        currentAccount &&
        taker.toLowerCase() === currentAccount.toLowerCase()
      ) {
        console.log('当前账户抢红包:', {
          currentAccount,
          taker,
          amount: grabbedAmount
        })

        // 保存抢到的金额到全局状态，供Toast显示使用
        window.lastGrabbedAmount = grabbedAmount

        // 将抢红包记录添加到localStorage，供统计使用
        try {
          const grabRecordsKey = `grabbed_records_${currentAccount.toLowerCase()}`
          const existingRecords = JSON.parse(
            localStorage.getItem(grabRecordsKey) || '[]'
          )

          // 检查是否已经记录过这个红包，避免重复
          const isDuplicate = existingRecords.some(
            (record: any) => record.redPacketId === Number(id)
          )

          if (!isDuplicate) {
            const newRecord = {
              redPacketId: Number(id),
              amount: grabbedAmount,
              timestamp: Date.now()
            }
            existingRecords.push(newRecord)
            localStorage.setItem(
              grabRecordsKey,
              JSON.stringify(existingRecords)
            )
            console.log('保存抢红包记录:', {
              key: grabRecordsKey,
              record: newRecord,
              total: existingRecords.length
            })
          } else {
            console.log('跳过重复的抢红包记录')
          }
        } catch (err) {
          console.error('保存抢红包记录失败:', err)
        }
      } else if (currentAccount) {
        console.log('不是当前账户抢红包:', { currentAccount, taker })
      }
    }

    // 添加事件监听器
    contract.on('PacketCreated', handlePacketCreated)
    contract.on('PacketGrabbed', handlePacketGrabbed)

    // 返回清理函数
    return () => {
      contract.off('PacketCreated', handlePacketCreated)
      contract.off('PacketGrabbed', handlePacketGrabbed)
    }
  }, [saveToStorage, account])

  const fetchRedPackets = useCallback(async () => {
    if (!contractRef.current) {
      // 如果合约未连接，加载本地数据
      loadFromStorage()
      return
    }

    try {
      setLoading(true)

      // 先加载本地数据
      const localPackets = loadFromStorage()

      // 如果有本地数据，先显示本地数据
      if (localPackets.length > 0) {
        setRedPackets(localPackets)
      }

      // 然后尝试从合约同步最新数据
      // 这里需要根据实际合约实现来获取红包列表
      // 暂时保持使用本地数据
    } catch (err) {
      console.error('获取红包列表失败:', err)
    } finally {
      setLoading(false)
    }
  }, [loadFromStorage])

  const getRedPacketInfo = useCallback(async (redPacketId: number) => {
    if (!contractRef.current) return null

    try {
      const packet = await contractRef.current.packets(redPacketId)
      return {
        id: redPacketId,
        creator: packet.creator,
        totalAmount: ethers.formatEther(packet.totalAmount),
        remainingAmount: ethers.formatEther(packet.remainingAmount),
        count: Number(packet.count),
        isEqual: packet.isEqual,
        perAmount: ethers.formatEther(packet.perAmount),
        nonce: Number(packet.nonce)
      }
    } catch (err) {
      console.error('获取红包信息失败:', err)
      return null
    }
  }, [])

  const checkIfGrabbed = useCallback(
    async (redPacketId: number, address?: string) => {
      if (!contractRef.current) return false

      const checkAddress = address || account
      if (!checkAddress) return false

      try {
        return await contractRef.current.isGrabbed(redPacketId, checkAddress)
      } catch (err) {
        console.error('检查抢红包状态失败:', err)
        return false
      }
    },
    [account]
  )

  useEffect(() => {
    let cleanupFn: (() => void) | null = null

    const initContract = async () => {
      try {
        await connectContract()
        // 设置事件监听器
        cleanupFn = setupEventListeners()
      } catch (err) {
        console.error('初始化合约失败:', err)
      }
    }

    initContract()

    return () => {
      if (cleanupFn && typeof cleanupFn === 'function') {
        cleanupFn()
      }
    }
  }, [connectContract, setupEventListeners]) // 添加正确的依赖

  // 更新用户统计信息
  useEffect(() => {
    if (account) {
      const stats = calculateUserStats(redPackets, account)
      setUserStats(stats)
    } else {
      setUserStats({
        createdCount: 0,
        grabbedCount: 0,
        totalEarnings: '0',
        totalSpent: '0'
      })
    }
  }, [account, redPackets, calculateUserStats])

  return {
    redPackets,
    loading,
    error,
    userStats,
    createRedPacket,
    grabRedPacket,
    fetchRedPackets,
    getRedPacketInfo,
    checkIfGrabbed,
    connectContract
  }
}
