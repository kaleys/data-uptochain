/** @format */

import { useState } from 'react'
import NormalTx from '../components/NormalTx'
import ContractTx from '../components/ContractTx'
import ExchangeCurTx from '../components/ExchangeCurTx'

export default function DataOnChain() {
  const [activeTab, setActiveTab] = useState<string>('transfer')

  const renderTabContent = () => {
    switch (activeTab) {
      case 'transfer':
        return <NormalTx />
      case 'log':
        return <ContractTx />
      case 'usdt':
        return <ExchangeCurTx />
      default:
        return <NormalTx />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 标签页 */}
        <div className="mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-2 border border-white/20 shadow-lg">
            <nav className="flex space-x-2">
              {['transfer', 'log', 'usdt'].map((tab) => {
                const tabNames = {
                  transfer: '普通转账',
                  log: '日志方式',
                  usdt: 'eth转usdt'
                }
                const tabColors = {
                  transfer: 'from-blue-500 to-purple-500',
                  log: 'from-green-500 to-emerald-500',
                  usdt: 'from-purple-500 to-pink-500'
                }
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-3 px-6 rounded-xl font-medium text-sm transition-all duration-200 ${
                      activeTab === tab
                        ? `bg-gradient-to-r ${
                            tabColors[tab as keyof typeof tabColors]
                          } text-white shadow-lg transform scale-105`
                        : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                    }`}
                  >
                    {tabNames[tab as keyof typeof tabNames]}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* 动态内容区域 */}
        <div className="mb-8">{renderTabContent()}</div>
      </div>
    </div>
  )
}
