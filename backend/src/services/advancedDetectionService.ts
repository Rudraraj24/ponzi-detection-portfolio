
import blockchainService from './blockchainService';

interface TransactionPattern {
  type: 'circular' | 'rapid_deposits' | 'large_withdrawal' | 'suspicious_timing';
  severity: number;
  description: string;
}
interface AdvancedAnalysis {
  address: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  patterns: TransactionPattern[];
  metrics: {
    avgTransactionValue: number;
    transactionFrequency: number;
    uniqueInteractions: number;
    suspiciousRatio: number;
  };
  flags: string[];
  recommendations: string[];
}

class AdvancedDetectionService {
  
  async analyzeTransactionPatterns(address: string): Promise<TransactionPattern[]> {
    const patterns: TransactionPattern[] = [];
    
    try {
      const txCount = await blockchainService.getTransactionCount(address);
      
      if (txCount > 10000) {
        patterns.push({
          type: 'rapid_deposits',
          severity: 80,
          description: 'Extremely high transaction volume indicates potential pyramid scheme'
        });
      } else if (txCount > 1000) {
        patterns.push({
          type: 'rapid_deposits',
          severity: 50,
          description: 'High transaction volume detected'
        });
      }

    } catch (error) {
      console.error('Error analyzing patterns:', error);
    }
    
    return patterns;
  }
  
  async calculateMetrics(address: string) {
    const balance = await blockchainService.getWalletBalance(address);
    const txCount = await blockchainService.getTransactionCount(address);
    
    const transactionFrequency = txCount / 365;
    
    return {
      avgTransactionValue: parseFloat(balance) / Math.max(txCount, 1),
      transactionFrequency,
      uniqueInteractions: 0,
      suspiciousRatio: 0
    };
  }
  
  generateRecommendations(riskScore: number, patterns: TransactionPattern[]): string[] {
    const recommendations: string[] = [];

if (riskScore >= 70) {
      recommendations.push('⚠️ HIGH RISK: Avoid interaction with this address');
      recommendations.push('🔍 Conduct thorough due diligence before any transactions');
      recommendations.push('📊 Monitor for sudden changes in activity');
    } else if (riskScore >= 40) {
      recommendations.push('⚡ MEDIUM RISK: Exercise caution');
      recommendations.push('📋 Review transaction history before engaging');
    } else {
      recommendations.push('✅ LOW RISK: Appears legitimate based on current analysis');
      recommendations.push('🔄 Continue monitoring for changes');
    }
    
    if (patterns.some(p => p.type === 'circular')) {
      recommendations.push('🔄 Circular transfer pattern detected - investigate further');
    }
    
    return recommendations;
  }
  
  async analyzeComprehensive(address: string): Promise<AdvancedAnalysis> {
    const patterns = await this.analyzeTransactionPatterns(address);
    const metrics = await this.calculateMetrics(address);
    
    let riskScore = 0;
    const flags: string[] = [];
    
    patterns.forEach(pattern => {
      riskScore += pattern.severity / 2;
      flags.push(pattern.description);
    });
    
    if (metrics.transactionFrequency > 100) {
      riskScore += 20;
      flags.push('Extremely high transaction frequency');
    } else if (metrics.transactionFrequency > 10) {
      riskScore += 10;
      flags.push('High transaction frequency');
    }


let riskLevel: 'low' | 'medium' | 'high' | 'critical';
    if (riskScore >= 80) {
      riskLevel = 'critical';
    } else if (riskScore >= 60) {
      riskLevel = 'high';
    } else if (riskScore >= 30) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
    }
    const recommendations = this.generateRecommendations(Math.min(riskScore, 100), patterns);
    
    return {
      address,
      riskScore: Math.min(riskScore, 100),
      riskLevel,
      patterns,
      metrics,
      flags,
      recommendations
    };
  }
}

export default new AdvancedDetectionService();
