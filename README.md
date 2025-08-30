<!-- @format -->

# Data On Chain - 区块链数据上链 DApp

一个基于以太坊的综合性区块链应用，集成了数据上链和红包功能的去中心化应用。

## ✨ 功能特色

### 🔗 数据上链功能

- **普通转账**: 支持 ETH 转账并将数据写入交易记录
- **日志方式**: 通过智能合约燃烧 ETH 并记录数据日志

### 🎁 红包功能

- **创建红包**: 创建指定金额和数量的红包
- **抢红包**: 实时抢夺可用红包

### 🛠 技术栈

- **前端**: React 19 + TypeScript + Vite
- **样式**: TailwindCSS
- **区块链**: Ethers.js + MetaMask SDK
- **路由**: React Router DOM
- **构建工具**: Vite + ESLint

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn
- MetaMask 钱包
- Sepolia 测试网络

### 安装依赖

```bash
npm install
```

### 环境配置

创建 `.env` 文件：

```bash
cp .env.example .env
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 开始使用

## 📊 功能详细说明

### 数据上链模块

#### 普通转账

- 发送 ETH 到指定地址
- 查看历史交易 10 条记录

#### 日志方式

- 通过智能合约的燃烧功能记录数据
- 永久保存数据到区块链
- 监听合约事件并记录燃烧历史

### 红包模块

#### 创建红包

- 设置红包总金额和数量
- 自动计算每个红包的随机金额
- 支持创建者抢自己的红包

#### 抢红包

- 实时显示可抢红包列表
- 显示红包进度和剩余数量
- 防重复抢夺机制

#### 个人统计

- **创建统计**: 创建的红包数量
- **支出统计**: 发红包总支出 (ETH)
- **抢包统计**: 抢到的红包数量
- **收益统计**: 抢红包总收益 (ETH)
- **净收益**: 自动计算盈亏情况

## 📁 项目结构

```
src/
├── components/
│   ├── common/
│   │   ├── Toast.tsx              # 通知弹窗组件
│   │   └── ToastContainer.tsx     # Toast容器组件
│   ├── redpacket/
│   │   ├── CreateRedPacketForm.tsx # 创建红包表单
│   │   ├── RedPacketCard.tsx       # 红包卡片组件
│   │   ├── RedPacketList.tsx       # 红包列表组件
│   │   └── UserStats.tsx           # 用户统计组件
│   ├── Layout.tsx                 # 布局组件
│   ├── Wallet.tsx                 # 钱包连接组件
│   ├── NormalTx.tsx              # 普通转账组件
│   ├── ContractTx.tsx            # 合约交易组件
│   ├── ExchangeCurTx.tsx         # 兑换交易组件
│   └── TransactionStatus.tsx      # 交易状态组件
├── hooks/
│   ├── redPacket.ts               # 红包合约交互hook
│   └── useToast.ts                # Toast管理hook
├── pages/
│   ├── DataOnChain.tsx            # 数据上链主页面
│   └── RedPacket.tsx              # 红包主页面
├── contexts/
│   └── WalletContext.tsx          # 钱包连接上下文
├── config/
│   └── contractBurn.ts            # 燃烧合约配置
├── utils/
│   └── WalletUtil.ts              # 钱包工具函数
└── types/
    └── redPacket.ts               # TypeScript类型定义
```

## 🔧 构建项目

```bash
npm run build
```
