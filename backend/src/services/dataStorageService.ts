
interface AnalysisRecord {
  address: string;
  timestamp: Date;
  riskScore: number;
  riskLevel: string;
  analysisType: 'basic' | 'advanced';
  result: any;
}

class DataStorageService {
  private analysisHistory: AnalysisRecord[] = [];
  private maxRecords: number = 1000;
  

  // Save analysis result
  saveAnalysis(address: string, analysisType: 'basic' | 'advanced', result: any): void {
    const record: AnalysisRecord = {
      address,
      timestamp: new Date(),
      riskScore: result.riskScore || 0,
      riskLevel: result.riskLevel || 'unknown',
      analysisType,
      result
    };
    
    this.analysisHistory.unshift(record);
    
    // Keep only last 1000 records
    if (this.analysisHistory.length > this.maxRecords) {
      this.analysisHistory = this.analysisHistory.slice(0, this.maxRecords);
    }
    
    console.log(`💾 Saved ${analysisType} analysis for ${address}`);
  }

  // Get analysis history
  getHistory(limit: number = 50): AnalysisRecord[] {
    return this.analysisHistory.slice(0, limit);
  }
  
  // Get history for specific address
  getAddressHistory(address: string): AnalysisRecord[] {
    return this.analysisHistory.filter(
      record => record.address.toLowerCase() === address.toLowerCase()
    );
  }
  

  // Get statistics
  getStatistics() {
    const total = this.analysisHistory.length;
    const highRisk = this.analysisHistory.filter(
      r => r.riskLevel === 'high' || r.riskLevel === 'critical'
    ).length;
    const mediumRisk = this.analysisHistory.filter(
      r => r.riskLevel === 'medium'
    ).length;
    const lowRisk = this.analysisHistory.filter(
      r => r.riskLevel === 'low'
    ).length;
    
    // Calculate average risk score
    const avgRiskScore = total > 0
      ? this.analysisHistory.reduce((sum, r) => sum + r.riskScore, 0) / total
      : 0;
    

    return {
      totalAnalyses: total,
      highRisk,
      mediumRisk,
      lowRisk,
      averageRiskScore: Math.round(avgRiskScore * 100) / 100,
      recentAnalyses: this.analysisHistory.slice(0, 10)
    };
  }
  
  // Get high-risk addresses
  getHighRiskAddresses(): AnalysisRecord[] {
    return this.analysisHistory
      .filter(r => r.riskScore >= 60)
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 20);
  }
}

export default new DataStorageService();
