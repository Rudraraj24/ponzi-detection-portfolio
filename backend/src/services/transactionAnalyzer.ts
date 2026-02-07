
import blockchainService from './blockchainService';

interface TransactionMetrics {
  totalVolume: number;
  averageValue: number;
  largeTransactions: number;
  rapidTransactions: number;
  suspiciousPatterns: string[];
}


class TransactionAnalyzer {
  
  // Analyze transaction patterns
  async analyzeTransactionFlow(address: string): Promise<TransactionMetrics> {
    try {
      const txCount = await blockchainService.getTransactionCount(address);
      const balance = await blockchainService.getWalletBalance(address);
      
      const suspiciousPatterns: string[] = [];
      let largeTransactions = 0;
      let rapidTransactions = 0;
      
      // Estimate transaction frequency
      const avgTxPerDay = txCount / 365; // Rough estimate
      
      if (avgTxPerDay > 100) {
        suspiciousPatterns.push('Extremely high transaction frequency (>100/day)');
        rapidTransactions = Math.floor(avgTxPerDay);
      } else if (avgTxPerDay > 50) {
        suspiciousPatterns.push('Very high transaction frequency (>50/day)');
        rapidTransactions = Math.floor(avgTxPerDay);
      } else if (avgTxPerDay > 10) {
        suspiciousPatterns.push('High transaction frequency (>10/day)');
        rapidTransactions = Math.floor(avgTxPerDay);
      }
      
      // Estimate large transactions based on balance
      const balanceNum = parseFloat(balance);
      if (balanceNum > 1000) {
        largeTransactions = Math.floor(balanceNum / 100);
        suspiciousPatterns.push('Very high wallet balance indicates possible fund pooling');
      } else if (balanceNum > 100) {
        largeTransactions = Math.floor(balanceNum / 50);
        suspiciousPatterns.push('High wallet balance detected');
      }

      // Check for possible exit scam pattern
      if (txCount > 1000 && balanceNum < 1) {
        suspiciousPatterns.push('⚠️ CRITICAL: High activity with near-zero balance - possible exit scam');
      }
      
      return {
        totalVolume: balanceNum,
        averageValue: balanceNum / Math.max(txCount, 1),
        largeTransactions,
        rapidTransactions,
        suspiciousPatterns
      };
      
    } catch (error: any) {
      throw new Error(`Transaction analysis failed: ${error.message}`);
    }
  }

  // Detect circular transfer patterns (simplified)
  detectCircularPatterns(txCount: number, balance: string): boolean {
    const balanceNum = parseFloat(balance);
    // High tx count with low balance suggests circular transfers
    return txCount > 1000 && balanceNum < 10;
  }
  
  // Calculate Ponzi probability score
  calculatePonziProbability(metrics: TransactionMetrics): number {
    let score = 0;
    
    // High volume + high frequency = suspicious
    if (metrics.rapidTransactions > 50) score += 30;
    else if (metrics.rapidTransactions > 10) score += 15;
    

    // Large transactions
    if (metrics.largeTransactions > 10) score += 20;
    else if (metrics.largeTransactions > 5) score += 10;
    
    // Suspicious patterns
    score += metrics.suspiciousPatterns.length * 10;
    
    return Math.min(score, 100);
  }
}

export default new TransactionAnalyzer();
