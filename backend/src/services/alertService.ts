
interface Alert {
  id: string;
  address: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
}

class AlertService {
  private alerts: Alert[] = [];
  
  createAlert(address: string, severity: 'low' | 'medium' | 'high' | 'critical', type: string, message: string): Alert {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      address,
      severity,
      type,
      message,
      timestamp: new Date(),
      resolved: false
    };
    
    this.alerts.push(alert);
    console.log(`🚨 ALERT: [${severity.toUpperCase()}] ${message}`);
    
    return alert;
  }
  
  getAlerts(filters?: { severity?: string; resolved?: boolean }): Alert[] {
    let filtered = this.alerts;
    
    if (filters?.severity) {
      filtered = filtered.filter(a => a.severity === filters.severity);
    }
    
    if (filters?.resolved !== undefined) {
      filtered = filtered.filter(a => a.resolved === filters.resolved);
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
  
  getAlertsForAddress(address: string): Alert[] {
    return this.alerts.filter(a => a.address.toLowerCase() === address.toLowerCase());
  }

  resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
      return true;
    }
    return false;
  }

  getStatistics() {
    return {
      total: this.alerts.length,
      unresolved: this.alerts.filter(a => !a.resolved).length,
      critical: this.alerts.filter(a => a.severity === 'critical').length,
      high: this.alerts.filter(a => a.severity === 'high').length,
      medium: this.alerts.filter(a => a.severity === 'medium').length,
      low: this.alerts.filter(a => a.severity === 'low').length
    };
  }
}

export default new AlertService();
