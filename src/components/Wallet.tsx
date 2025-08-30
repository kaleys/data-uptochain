/** @format */

import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ethers } from 'ethers'
import { NETWORKS, getEthereum, getProvider } from '../utils/WalletUtil'
import { useWallet } from '../contexts/WalletContext'

// 全局安装引导弹出框组件
const InstallGuideModal = ({
  show,
  onClose,
  onInstall
}: {
  show: boolean
  onClose: () => void
  onInstall: () => void
}) => {
  if (!show) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* 弹出框内容 */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md mx-4 transform transition-all">
        <div className="p-6">
          {/* 关闭按钮 */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* 内容 */}
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-orange-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-2">
              需要安装 MetaMask
            </h3>
            <p className="text-gray-600 mb-6">
              MetaMask 是一个安全的数字钱包，用于连接区块链应用。请先安装
              MetaMask 浏览器扩展。
            </p>

            <div className="space-y-3">
              <button
                onClick={onInstall}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span>立即安装 MetaMask</span>
              </button>

              <button
                onClick={onClose}
                className="w-full text-gray-500 hover:text-gray-700 py-2 text-sm font-medium transition-colors"
              >
                我已安装，关闭此提示
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function Wallet() {
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [showInstallGuide, setShowInstallGuide] = useState<boolean>(false)
  const [showDropdown, setShowDropdown] = useState<boolean>(false)

  // 使用钱包Context
  const {
    account,
    ensName,
    balance,
    chainId,
    network,
    isUpdating,
    updateWalletState
  } = useWallet()

  // 使用ref存储最新值
  const accountRef = useRef(account)

  // 同步最新值到ref
  useEffect(() => {
    accountRef.current = account
  }, [account])

  // 打开MetaMask安装页面
  const openMetaMaskInstall = () => {
    window.open('https://metamask.io/download/', '_blank')
  }

  // 更新钱包完整状态
  const updateWalletInfo = async (targetAccount?: string) => {
    console.log('🔍 updateWalletInfo被调用，当前account:', account)
    try {
      // 设置loading状态
      updateWalletState({ isUpdating: true })

      const provider = getProvider()
      if (!provider) return

      // 获取网络信息
      const networkInfo = await provider.getNetwork()
      const newChainId = Number(networkInfo.chainId)

      // provider.

      // 使用传入的账户或当前account
      const accountToUse = targetAccount || accountRef.current

      // 获取余额
      const balanceWei = await provider.getBalance(accountToUse)
      const formattedBalance = ethers.formatEther(balanceWei)

      // 尝试获取ENS名称（只在主网）
      let ensName = ''
      if (newChainId === 1) {
        try {
          ensName = (await provider.lookupAddress(accountToUse)) || ''
        } catch (e) {
          // ENS解析失败，保持空字符串
        }
      }

      // 更新状态
      const stateUpdate: any = {
        balance: formattedBalance,
        chainId: newChainId,
        ensName: ensName,
        network: NETWORKS[newChainId as keyof typeof NETWORKS] || {
          name: `Chain ${newChainId}`,
          symbol: 'ETH',
          rpc: ''
        },
        isUpdating: false
      }

      // 传入新账户时更新账户，切换到主网时也要更新ENS
      if (targetAccount) {
        stateUpdate.account = accountToUse
      }

      updateWalletState(stateUpdate)
    } catch (error) {
      console.error('更新钱包状态失败:', error)
      updateWalletState({ isUpdating: false })
    }
  }

  // 切换网络
  const switchNetwork = async (chainId: number) => {
    try {
      const ethereum = getEthereum()
      if (!ethereum) return

      // 请求切换网路，由于有监听onChainChanged事件，切换成功后会自动更新状态
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }]
      })
    } catch (error: any) {
      if (error.code === 4902) {
        // 网络不存在，尝试添加
        const network = NETWORKS[chainId as keyof typeof NETWORKS]
        const ethereum = getEthereum()
        if (network && ethereum) {
          try {
            await ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: `0x${chainId.toString(16)}`,
                  chainName: network.name,
                  rpcUrls: [network.rpc],
                  nativeCurrency: {
                    name: network.symbol,
                    symbol: network.symbol,
                    decimals: 18
                  }
                }
              ]
            })
          } catch (addError) {
            console.error('添加网络失败:', addError)
          }
        }
      } else {
        console.error('切换网络失败:', error)
      }
    }
  }

  // 监听metaMask事件
  useEffect(() => {
    const ethereum = getEthereum()
    if (!ethereum) return

    const handleChainChanged = async () => {
      try {
        await updateWalletInfo()
      } catch (error) {
        console.error('链切换更新失败:', error)
      }
    }

    const handleAccountsChanged = async (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet()
      } else {
        await updateWalletInfo(accounts[0])
      }
    }

    ethereum.on('chainChanged', handleChainChanged)
    ethereum.on('accountsChanged', handleAccountsChanged)

    return () => {
      ethereum.removeListener('chainChanged', handleChainChanged)
      ethereum.removeListener('accountsChanged', handleAccountsChanged)
    }
  }, []) // 只设置一次，函数内部通过ref获取最新值

  // 链接钱包
  const connectWallet = async () => {
    try {
      setLoading(true)
      setError('')
      setShowInstallGuide(false)

      const ethereum = getEthereum()
      if (!ethereum || !ethereum.isMetaMask) {
        // 如果没有安装metaMask，显示安装引导
        setShowInstallGuide(true)
        setLoading(false)
        return
      }

      // 请求连接账户
      const provider = new ethers.BrowserProvider(ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])

      if (accounts && accounts.length > 0) {
        await updateWalletInfo(accounts[0])
        console.log('钱包连接成功')
      }
    } catch (error: any) {
      console.error('连接钱包失败:', error)
      if (error.code === 4001) {
        setError('用户拒绝连接')
      } else if (error.code === -32002) {
        setError('请检查 MetaMask 是否已打开')
      } else {
        setError('连接失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  const disconnectWallet = () => {
    updateWalletState({
      account: '',
      ensName: '',
      balance: '',
      chainId: 0,
      network: null,
      isUpdating: false
    })
    setError('')
    setShowInstallGuide(false)
    setShowDropdown(false)
  }

  const isConnected = !!account

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (isConnected) {
    return (
      <div className="relative">
        <div
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-gray-200 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-200"
        >
          <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center relative">
            {isUpdating ? (
              <svg
                className="animate-spin h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : (
              <span className="text-white text-sm font-medium">
                {account.slice(2, 4).toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-sm">
            <div className="text-gray-800 font-medium flex items-center">
              {ensName || formatAddress(account)}
              {isUpdating && (
                <div className="ml-2 flex space-x-1">
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: '0.1s' }}
                  ></div>
                  <div
                    className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                </div>
              )}
            </div>
            <div className="text-gray-500 text-xs flex items-center space-x-1">
              <span>{network?.name || 'Unknown'}</span>
              <span>•</span>
              <span>
                {isUpdating ? (
                  <span className="text-blue-500">更新中...</span>
                ) : (
                  `${parseFloat(balance).toFixed(4)} ${
                    network?.symbol || 'ETH'
                  }`
                )}
              </span>
            </div>
          </div>
          <svg
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              showDropdown ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>

        {showDropdown &&
          createPortal(
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowDropdown(false)}
            >
              <div
                className="absolute top-16 right-4 bg-white rounded-xl shadow-xl border border-gray-200 min-w-80 z-50"
                onClick={(e) => e.stopPropagation()}
              >
                {/* 账户信息 */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium">
                        {account.slice(2, 4).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="text-gray-800 font-medium text-sm">
                        {ensName || formatAddress(account)}
                      </div>
                      <div className="text-gray-500 text-xs mt-1">
                        {formatAddress(account)}
                      </div>
                    </div>
                    <button
                      onClick={() => navigator.clipboard.writeText(account)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="复制地址"
                    >
                      <svg
                        className="w-4 h-4 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* 余额显示 */}
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1 flex items-center">
                      余额
                      {isUpdating && (
                        <div className="ml-2 flex space-x-1">
                          <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></div>
                          <div
                            className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.1s' }}
                          ></div>
                          <div
                            className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.2s' }}
                          ></div>
                        </div>
                      )}
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      {isUpdating ? (
                        <span className="text-blue-500 text-sm">更新中...</span>
                      ) : (
                        `${parseFloat(balance).toFixed(4)} ${
                          network?.symbol || 'ETH'
                        }`
                      )}
                    </div>
                  </div>
                </div>

                {/* 网络切换 */}
                <div className="p-4 border-b border-gray-100">
                  <div className="text-sm font-medium text-gray-900 mb-3">
                    切换网络
                  </div>
                  <div className="space-y-2">
                    {Object.entries(NETWORKS).map(([id, networkInfo]) => {
                      const networkChainId = parseInt(id)
                      const isActive = chainId === networkChainId

                      return (
                        <button
                          key={id}
                          onClick={() => {
                            switchNetwork(networkChainId)
                            setShowDropdown(false)
                          }}
                          className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors text-left ${
                            isActive
                              ? 'bg-blue-50 border border-blue-200 text-blue-900'
                              : 'hover:bg-gray-50 border border-transparent'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-medium">
                              {networkInfo.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {networkInfo.symbol}
                            </div>
                          </div>
                          {isActive && (
                            <svg
                              className="w-5 h-5 text-blue-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="p-4">
                  <button
                    onClick={() => {
                      disconnectWallet()
                      setShowDropdown(false)
                    }}
                    className="w-full bg-red-50 hover:bg-red-100 text-red-600 py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200"
                  >
                    断开钱包
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end space-y-2">
      <button
        onClick={connectWallet}
        disabled={loading}
        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 shadow-lg flex items-center space-x-2"
      >
        {loading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>连接中...</span>
          </>
        ) : (
          <>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
            <span>连接钱包</span>
          </>
        )}
      </button>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-xs max-w-xs">
          {error}
        </div>
      )}

      {/* 全局安装引导弹出框 */}
      <InstallGuideModal
        show={showInstallGuide}
        onClose={() => setShowInstallGuide(false)}
        onInstall={openMetaMaskInstall}
      />
    </div>
  )
}
