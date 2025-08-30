/** @format */

// 扩展全局Window接口
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, handler: (...args: any[]) => void) => void
      removeListener: (event: string, handler: (...args: any[]) => void) => void
    }
    lastGrabbedAmount?: string
  }
}

// 确保这个文件被当作模块处理
export {}