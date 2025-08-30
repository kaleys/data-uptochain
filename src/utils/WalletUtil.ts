/** @format */

import { ethers } from 'ethers'

// 网络配置
export const NETWORKS = {
  1: { name: 'Ethereum', symbol: 'ETH', rpc: 'https://rpc.ankr.com/eth' },
  11155111: {
    name: 'Sepolia',
    symbol: 'ETH',
    rpc: 'https://sepolia.infura.io/v3/'
  },
  31337: {
    name: 'hardhat',
    symbol: 'eth',
    rpc: 'http://127.0.0.1:8545/'
  }
}

// 一些请求地址
export const API = {
  sepolia: `https://api-sepolia.etherscan.io/api?module=account&action=txlist&startblock=0&endblock=99999999&page=1&offset=10&sort=desc&apikey=${
    import.meta.env.VITE_ETHERSCAN_API_KEY
  }`,
  infura:
    'https://sepolia.infura.io/v3/' + import.meta.env.VITE_INFURA_PROJECT_ID
}

export const getEthereum = () => {
  return window.ethereum
}

// 获取当前provider（总是创建新实例）
export const getProvider = (): ethers.BrowserProvider | null => {
  const ethereum = window.ethereum
  if (!ethereum) return null
  return new ethers.BrowserProvider(ethereum)
}

// 获取当前signer
export const getSigner = async (): Promise<ethers.Signer | null> => {
  const provider = getProvider()
  if (!provider) return null
  try {
    return await provider.getSigner()
  } catch (error) {
    console.error('获取signer失败:', error)
    return null
  }
}

let ethPrice = 0
// 计算当前ETH价格（USD）
export async function fetchEthPrice(): Promise<number> {
  if (ethPrice) return ethPrice
  const res = await fetch(
    'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd'
  )
  const data = await res.json()
  ethPrice = data.ethereum.usd
  return ethPrice
}

// 估算gasFee 消耗的gas个数 * 1.2 * 最高gas单价
export async function calculateGasFee(tx: object) {
  const priorityFeeFallback: bigint = 2n * 10n ** 9n // 2 gwei
  const provider = getProvider()
  if (!provider) return { feeInETH: 0, feeInUSD: 0 }

  // 1️⃣ 获取最新区块 baseFee
  const block = await provider.getBlock('latest')
  if (!block?.baseFeePerGas) throw new Error('baseFeePerGas 不存在')
  const baseFee = block.baseFeePerGas

  // 2️⃣ 估算 gas 消耗
  let gasUsed = await provider.estimateGas(tx)
  gasUsed = (gasUsed * 120n) / 100n // 多预估20%

  // 3️⃣ 获取 feeData
  const feeData = await provider.getFeeData()

  // 最大小费单价
  const maxPriorityFee = feeData.maxPriorityFeePerGas ?? priorityFeeFallback

  // 4️⃣ 估算实际 priorityFee（考虑 maxFeePerGas）给旷工的小费
  const maxFeePerGas = feeData.maxFeePerGas ?? baseFee + maxPriorityFee

  // 5️⃣ 计算总费用，并加上安全 margin
  const totalFee = gasUsed * maxFeePerGas

  // 6️⃣ 转成 ETH
  const feeInETH = Number(ethers.formatEther(totalFee))

  // // 7️⃣ 转成 USD
  // const ethPrice = await fetchEthPrice()
  // const feeInUSD = feeInETH * ethPrice
  return { feeInETH }
}
