
const API_BASE = 'http://localhost:4000/api/v1';

// Tab navigation
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`${tabName}-tab`).classList.add('active');
    event.target.classList.add('active');
    
    if (tabName === 'dashboard') loadDashboard();
    if (tabName === 'alerts') loadAlerts();
}


// Load dashboard stats
async function loadDashboard() {
    try {
        // Get statistics
        const statsRes = await fetch(`${API_BASE}/statistics`);
        const statsData = await statsRes.json();
        
        if (statsData.success) {
            const stats = statsData.statistics;
            document.getElementById('total-analyses').textContent = stats.totalAnalyses;
            document.getElementById('active-alerts').textContent = stats.alerts.unresolved;
            document.getElementById('high-risk').textContent = stats.highRisk;
        }
        
        // Test blockchain connection
        const response = await fetch(`${API_BASE}/blockchain/test`);
        const data = await response.json();
        

        if (data.success) {
            document.getElementById('system-status').textContent = '●';
            document.getElementById('system-status').style.color = '#4ade80';
        }
        
        // Load recent activity
        const historyRes = await fetch(`${API_BASE}/history?limit=10`);
        const historyData = await historyRes.json();
        
        if (historyData.success && historyData.history.length > 0) {
            displayRecentActivity(historyData.history);
        }
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        document.getElementById('system-status').textContent = '●';
        document.getElementById('system-status').style.color = '#f87171';
    }
}


// Display recent activity
function displayRecentActivity(history) {
    const container = document.getElementById('recent-activity');
    
    container.innerHTML = history.map(record => {
        const riskClass = `risk-${record.riskLevel}`;
        return `
            <div style="padding: 12px; margin: 8px 0; background: #f9fafb; border-radius: 6px; border-left: 4px solid ${getRiskColor(record.riskLevel)};">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${record.address.substring(0, 10)}...${record.address.substring(38)}</strong>
                        <span class="risk-badge ${riskClass}" style="margin-left: 10px; font-size: 0.8em;">
                            ${record.riskLevel.toUpperCase()} - ${record.riskScore}
                        </span>
                    </div>
                    <small style="color: #666;">${new Date(record.timestamp).toLocaleString()}</small>
                </div>
            </div>
        `;
    }).join('');
}


// Get risk color
function getRiskColor(riskLevel) {
    const colors = {
        low: '#10b981',
        medium: '#f59e0b',
        high: '#ef4444',
        critical: '#dc2626'
    };
    return colors[riskLevel] || '#999';
}

// Analyze wallet
document.getElementById('analyze-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    
    const address = document.getElementById('wallet-address').value;
    const useAdvanced = document.getElementById('advanced-analysis').checked;
    const loading = document.getElementById('analysis-loading');
    const result = document.getElementById('analysis-result');
    
    loading.classList.remove('hidden');
    result.classList.add('hidden');
    
    try {
        const endpoint = useAdvanced ? `analyze/advanced/${address}` : `analyze/${address}`;
        const response = await fetch(`${API_BASE}/${endpoint}`);
        const data = await response.json();
        
        loading.classList.add('hidden');
        
        if (data.success) {
            displayAnalysis(data.analysis, useAdvanced);
            result.classList.remove('hidden');

            
            // Also get transaction analysis
            if (useAdvanced) {
                const txRes = await fetch(`${API_BASE}/analyze/transactions/${address}`);
                const txData = await txRes.json();
                if (txData.success) {
                    displayTransactionMetrics(txData);
                }
            }
        } else {
            result.innerHTML = `<p style="color: red;">Error: ${data.error}</p>`;
            result.classList.remove('hidden');
        }
    } catch (error) {
        loading.classList.add('hidden');
        result.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
        result.classList.remove('hidden');
    }
});


// Display analysis results
function displayAnalysis(analysis, isAdvanced) {
    const result = document.getElementById('analysis-result');
    const riskClass = `risk-${analysis.riskLevel}`;
    
    let html = `
        <h3>Analysis Results</h3>
        <p><strong>Address:</strong> ${analysis.address}</p>
        <span class="risk-badge ${riskClass}">${analysis.riskLevel.toUpperCase()} RISK - ${analysis.riskScore}/100</span>
        
        <div class="detail-grid">
            ${analysis.details ? `
                <div class="detail-item">
                    <div class="detail-label">Balance</div>
                    <div class="detail-value">${analysis.details.balance}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Transactions</div>
                    <div class="detail-value">${analysis.details.transactionCount}</div>

                </div>
                <div class="detail-item">
                    <div class="detail-label">Type</div>
                    <div class="detail-value">${analysis.details.isContract ? 'Contract' : 'Wallet'}</div>
                </div>
            ` : ''}
        </div>
        
        <div class="flags-list">
            <h4>⚠️ Detected Patterns</h4>
            ${analysis.flags.map(flag => `<div class="flag-item">${flag}</div>`).join('')}
        </div>
    `;
    
    if (isAdvanced && analysis.recommendations) {
        html += `
            <div class="recommendations">
                <h3>💡 Recommendations</h3>
                ${analysis.recommendations.map(rec => `<div class="recommendation-item">${rec}</div>`).join('')}
            </div>
        `;
    }
    
    if (isAdvanced && analysis.patterns) {
        html += `
            <div style="margin-top: 20px; padding: 15px; background: #fef3c7; border-radius: 8px;">
                <h4>🔍 Pattern Analysis</h4>
                ${analysis.patterns.map(p => `
                    <div style="margin: 10px 0;">

                        <strong>${p.type.replace('_', ' ').toUpperCase()}</strong>
                        <span style="float: right; color: #dc2626;">Severity: ${p.severity}</span><br>
                        <small>${p.description}</small>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    result.innerHTML = html;
}

// Display transaction metrics
function displayTransactionMetrics(txData) {
    const result = document.getElementById('analysis-result');
    
    const metricsHtml = `
        <div style="margin-top: 20px; padding: 20px; background: #eff6ff; border-radius: 8px;">
            <h3>📊 Transaction Flow Analysis</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Total Volume</div>
                    <div class="detail-value">${txData.metrics.totalVolume.toFixed(4)} ETH</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Avg Transaction</div>
                    <div class="detail-value">${txData.metrics.averageValue.toFixed(6)} ETH</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Ponzi Probability</div>
                    <div class="detail-value" style="color: ${txData.ponziProbability > 50 ? '#dc2626' : '#10b981'};">
                        ${txData.ponziProbability}%

                    </div>
                </div>
            </div>
            ${txData.metrics.suspiciousPatterns.length > 0 ? `
                <div style="margin-top: 15px;">
                    <h4>🚨 Suspicious Transaction Patterns</h4>
                    ${txData.metrics.suspiciousPatterns.map(p => `
                        <div style="padding: 8px; margin: 5px 0; background: #fee2e2; border-radius: 4px;">
                            ${p}
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="color: #10b981; margin-top: 10px;">✅ No suspicious transaction patterns detected</p>'}
        </div>
    `;
    
    result.innerHTML += metricsHtml;
}


// Load alerts
async function loadAlerts() {
    try {
        const response = await fetch(`${API_BASE}/alerts`);
        const data = await response.json();
        
        const alertsList = document.getElementById('alerts-list');
        
        if (data.success && data.alerts.length > 0) {
            alertsList.innerHTML = data.alerts.map(alert => `
                <div class="alert-item alert-${alert.severity}">
                    <strong>${alert.severity.toUpperCase()}</strong> - ${alert.type}<br>
                    <small>${alert.address}</small><br>
                    ${alert.message}<br>
                    <small style="color: #666;">${new Date(alert.timestamp).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            alertsList.innerHTML = '<p class="text-muted">No active alerts</p>';
        }

    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Load dashboard on page load
loadDashboard();
