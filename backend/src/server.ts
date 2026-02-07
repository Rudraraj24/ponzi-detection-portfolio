
import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import blockchainService from './services/blockchainService';
import detectionService from './services/detectionService';
import advancedDetectionService from './services/advancedDetectionService';
import alertService from './services/alertService';
import transactionAnalyzer from './services/transactionAnalyzer';
import dataStorageService from './services/dataStorageService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'OK', 
    message: 'Ponzi Detection API is running',
    timestamp: new Date().toISOString()
  });
});

// Status
app.get('/api/v1/status', (req: Request, res: Response) => {
  res.json({ 
    service: 'Ponzi Detection System',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});


// Statistics (NEW!)
app.get('/api/v1/statistics', (req: Request, res: Response) => {
  const stats = dataStorageService.getStatistics();
  const alertStats = alertService.getStatistics();
  
  res.json({
    success: true,
    statistics: {
      ...stats,
      alerts: alertStats
    }
  });
});

// Test blockchain
app.get('/api/v1/blockchain/test', async (req: Request, res: Response) => {
  try {
    const isConnected = await blockchainService.testConnection();
    const blockNumber = await blockchainService.getBlockNumber();

    res.json({
      success: isConnected,
      currentBlock: blockNumber,
      message: isConnected ? 'Blockchain connection successful' : 'Connection failed'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get wallet info
app.get('/api/v1/wallet/:address', async (req: Request, res: Response) => {
  try {
    const address = req.params.address as string;
    const balance = await blockchainService.getWalletBalance(address);
    const txCount = await blockchainService.getTransactionCount(address);
    const isContract = await blockchainService.isContract(address);
    

    res.json({
      address,
      balance: `${balance} ETH`,
      transactionCount: txCount,
      isContract,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Basic analysis
app.get('/api/v1/analyze/:address', async (req: Request, res: Response) => {
  try {
    const address = req.params.address as string;
    const result = await detectionService.analyzeWallet(address);
    
    // Save to storage
    dataStorageService.saveAnalysis(address, 'basic', result);

    res.json({
      success: true,
      analysis: result,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Advanced analysis
app.get('/api/v1/analyze/advanced/:address', async (req: Request, res: Response) => {
  try {
    const address = req.params.address as string;
    const result = await advancedDetectionService.analyzeComprehensive(address);
    
    // Save to storage
    dataStorageService.saveAnalysis(address, 'advanced', result);


    // Create alert if high risk
    if (result.riskScore >= 60) {
      alertService.createAlert(
        address,
        result.riskLevel,
        'high_risk_detection',
        `High risk wallet detected: ${result.riskScore} risk score`
      );
    }
    
    res.json({
      success: true,
      analysis: result,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});


// Transaction flow analysis (NEW!)
app.get('/api/v1/analyze/transactions/:address', async (req: Request, res: Response) => {
  try {
    const address = req.params.address as string;
    const metrics = await transactionAnalyzer.analyzeTransactionFlow(address);
    const ponziScore = transactionAnalyzer.calculatePonziProbability(metrics);
    
    res.json({
      success: true,
      address,
      metrics,
      ponziProbability: ponziScore,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Batch analysis
app.post('/api/v1/analyze/batch', async (req: Request, res: Response) => {
  try {
    const { addresses } = req.body;
    
    if (!addresses || !Array.isArray(addresses)) {
      return res.status(400).json({
        success: false,
        error: 'addresses array is required'
      });
    }
    
    const results = await detectionService.analyzeWallets(addresses);
    
    // Save each result
    results.forEach(result => {
      dataStorageService.saveAnalysis(result.address, 'basic', result);
    });
    

    res.json({
      success: true,
      count: results.length,
      analyses: results,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get analysis history (NEW!)
app.get('/api/v1/history', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 50;
  const history = dataStorageService.getHistory(limit);
  
  res.json({
    success: true,
    count: history.length,
    history
  });
});

// Get address history (NEW!)
app.get('/api/v1/history/:address', (req: Request, res: Response) => {
  const address = req.params.address as string;
  const history = dataStorageService.getAddressHistory(address);
  
  res.json({
    success: true,
    address,
    count: history.length,
    history
  });
});

// Get high-risk addresses (NEW!)
app.get('/api/v1/high-risk', (req: Request, res: Response) => {
  const highRisk = dataStorageService.getHighRiskAddresses();
  
  res.json({
    success: true,
    count: highRisk.length,
    addresses: highRisk
  });
});

// Get all alerts
app.get('/api/v1/alerts', (req: Request, res: Response) => {
  const alerts = alertService.getAlerts();
  const stats = alertService.getStatistics();
  res.json({ success: true, alerts, statistics: stats });
});

// Get alerts for address
app.get('/api/v1/alerts/:address', (req: Request, res: Response) => {
  const address = req.params.address as string;
  const alerts = alertService.getAlertsForAddress(address);
  res.json({ success: true, count: alerts.length, alerts });
});

// Resolve alert
app.post('/api/v1/alerts/:id/resolve', (req: Request, res: Response) => {
  const alertId = req.params.id as string;
  const resolved = alertService.resolveAlert(alertId);
  res.json({ success: resolved, message: resolved ? 'Alert resolved' : 'Alert not found' });
});

// Start server
const startServer = async () => {
  try {
    console.log('🔗 Testing blockchain connection...');
    await blockchainService.testConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Blockchain: Connected to Ethereum`);
      console.log(`🔍 Detection: Active`);
      console.log(`🚨 Alerts: Monitoring`);
      console.log(`💾 Data Storage: In-Memory`);
      console.log(`📈 Transaction Analysis: Enabled`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};


startServer();

export default app;
