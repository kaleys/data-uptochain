import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import DataOnChain from './pages/DataOnChain'
import RedPacket from './pages/RedPacket'
import Layout from './components/Layout'
import { WalletProvider } from './contexts/WalletContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WalletProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/data-chain" replace />} />
            <Route path="data-chain" element={<DataOnChain />} />
            <Route path="red-packet" element={<RedPacket />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WalletProvider>
  </StrictMode>,
)
