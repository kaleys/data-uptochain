/** @format */

import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { NETWORKS } from '../utils/WalletUtil'
import { getProvider, getSigner } from '../utils/WalletUtil'

// 钱包状态类型
interface WalletState {
  account: string
  ensName: string
  balance: string
  chainId: number
  network: (typeof NETWORKS)[keyof typeof NETWORKS] | null
  isUpdating: boolean
}

// Context类型
interface WalletContextType extends WalletState {
  updateWalletState: (newState: Partial<WalletState>) => void
}

const WalletContext = createContext<WalletContextType | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletState, setWalletState] = useState<WalletState>({
    account: '',
    ensName: '',
    balance: '',
    chainId: 0,
    network: null,
    isUpdating: false
  })

  const updateWalletState = (newState: Partial<WalletState>) => {
    setWalletState((prev) => ({ ...prev, ...newState }))
  }

  return (
    <WalletContext.Provider
      value={{
        ...walletState,
        updateWalletState
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

// 钱包状态Hook
export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
