
# 🔍 Ponzi Detection System

**AI-Powered On-Chain Fraud Detection Platform**

![License](https://img.shields.io/badge/license-MIT-blue)
![Status](https://img.shields.io/badge/status-completed-success)

> **Note:** This is a portfolio version. The production code is proprietary to Zetheta Algorithms Private Limited.

## 🎯 Overview

An intelligent blockchain analysis platform that detects Ponzi schemes and fraudulent crypto projects through pattern recognition and risk assessment algorithms.

## ✨ Features

- 🔍 **Wallet Risk Analysis** - Comprehensive 0-100 risk scoring
- 📊 **Transaction Pattern Detection** - Identify suspicious flows
- 🚨 **Real-time Alerts** - Automated high-risk warnings
- 📈 **Advanced Analytics** - Transaction flow analysis
- 🎨 **Interactive Dashboard** - Visual risk assessment

## 🏗️ Tech Stack

**Backend:**
- Node.js + TypeScript
- Express.js REST API
- Ethers.js (Blockchain)
- Python (ML analysis)

**Frontend:**
- HTML5/CSS3/JavaScript
- Responsive Design
- Real-time Updates

**Blockchain:**
- Ethereum via Alchemy API
- Etherscan integration
- Multi-chain ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Alchemy API key
- Etherscan API key

### Installation
```bash
# Clone repository
git clone https://github.com/Rudraraj24/ponzi-detection-portfolio.git
cd ponzi-detection-portfolio

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys
npm run dev

# Frontend
# Open frontend/public/index.html in browser
```

### Environment Setup
```env
ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
ETHERSCAN_API_KEY=your_key_here
```

## 📊 API Endpoints
```
GET  /api/v1/analyze/:address           # Basic analysis
GET  /api/v1/analyze/advanced/:address  # Advanced analysis
GET  /api/v1/alerts                     # Get alerts
GET  /api/v1/statistics                 # System stats
POST /api/v1/analyze/batch              # Batch analysis
```


## 🔍 Detection Methodology

### Risk Scoring
- Transaction frequency analysis
- Balance anomaly detection
- Smart contract evaluation
- Network pattern recognition

### Risk Levels
- **LOW** (0-29): Appears legitimate
- **MEDIUM** (30-59): Exercise caution
- **HIGH** (60-79): Significant risk
- **CRITICAL** (80-100): Avoid

## 📸 Screenshots

![Dashboard](docs/dashboard.png)
*Main dashboard with real-time statistics*

![Analysis](docs/analysis.png)
*Wallet risk analysis with detailed metrics*

## 🎓 Learning Outcomes

This project demonstrates:
- ✅ Full-stack development (Node.js + HTML/CSS/JS)
- ✅ Blockchain integration (Web3, Ethers.js)
- ✅ REST API design
- ✅ Real-time data processing
- ✅ Security best practices

## ⚠️ Disclaimer

This is an educational project created as part of an internship program. 

**Not for Production Use:**
- Requires proper security auditing
- Needs database implementation
- API rate limiting required
- Authentication needed for production

## 📄 License

MIT License - See LICENSE file

## 👤 Author

**Rudraraj Radhwani**

- GitHub: [@Rudraraj24](https://github.com/Rudraraj24)
- LinkedIn: [Your LinkedIn]
- Portfolio: [Your Portfolio]

## 🙏 Acknowledgments

- Built during Zetheta Algorithms internship
- Powered by Alchemy and Etherscan APIs
- Thanks to the blockchain development community

---

**⭐ If you found this helpful, please star the repository!**
