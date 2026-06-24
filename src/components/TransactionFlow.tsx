import { useState, useRef } from 'react';

interface Transaction {
  accountNumber: string;
  tradeDate: string;
  transactionType: string;
  symbol: string;
  amount: number;
}

export function TransactionFlow() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoryMap: Record<string, { name: string; class: string }> = {
    buy: { name: 'Purchase', class: 'badge-buy' },
    sell: { name: 'Sale', class: 'badge-sell' },
    transfer: { name: 'Transfer', class: 'badge-transfer' },
    dividend: { name: 'Dividend', class: 'badge-dividend' },
    deposit: { name: 'Deposit', class: 'badge-deposit' },
    withdrawal: { name: 'Withdrawal', class: 'badge-withdrawal' }
  };

  const parseCSVLine = (line: string): string[] => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);
    return values;
  };

  const parseCSV = (csv: string): Transaction[] => {
    const lines = csv.trim().split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
    
    const colMap = {
      account: headers.findIndex(h => h.includes('account') || h.includes('acct')),
      date: headers.findIndex(h => h.includes('date') || h.includes('trade')),
      type: headers.findIndex(h => h.includes('type') || h.includes('transaction')),
      symbol: headers.findIndex(h => h.includes('symbol') || h.includes('ticker')),
      amount: headers.findIndex(h => h.includes('amount') || h.includes('value') || h.includes('price'))
    };

    const parsedTransactions: Transaction[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      
      const accountNumber = colMap.account >= 0 ? values[colMap.account]?.trim() : 'N/A';
      const tradeDate = colMap.date >= 0 ? values[colMap.date]?.trim() : 'N/A';
      const transactionType = colMap.type >= 0 ? values[colMap.type]?.trim().toLowerCase() : 'other';
      const symbol = colMap.symbol >= 0 ? values[colMap.symbol]?.trim() : 'N/A';
      const amount = colMap.amount >= 0 ? parseFloat(values[colMap.amount]) : 0;

      if (accountNumber && tradeDate && !isNaN(amount)) {
        parsedTransactions.push({
          accountNumber,
          tradeDate,
          transactionType,
          symbol,
          amount
        });
      }
    }
    return parsedTransactions;
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const csv = e.target?.result as string;
      const parsed = parseCSV(csv);
      setTransactions(parsed);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      handleFileUpload(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const loadSampleData = () => {
    const sampleCSV = `accountNumber,tradeDate,transactionType,symbol,amount
12345,2025-02-15,buy,VTI,5000
12345,2025-02-16,sell,VTI,3000
12345,2025-02-17,buy,VOO,4000
12345,2025-02-18,transfer,SAVINGS,2000
12345,2025-02-19,dividend,VTI,150
12345,2025-02-20,withdrawal,CASH,500
12345,2025-02-21,buy,VXUS,3500
12345,2025-02-22,sell,VOO,2500
12345,2025-02-23,deposit,CASH,10000
12345,2025-02-24,buy,BND,2000`;
    
    const parsed = parseCSV(sampleCSV);
    setTransactions(parsed);
  };

  const totalTransactions = transactions.length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.amount, 0);
  const avgTransaction = totalTransactions > 0 ? totalVolume / totalTransactions : 0;

  const categoryData: Record<string, { amount: number; count: number }> = {};
  transactions.forEach(t => {
    const category = categoryMap[t.transactionType] || { name: 'Other', class: 'badge-transfer' };
    const catName = category.name;
    if (!categoryData[catName]) {
      categoryData[catName] = { amount: 0, count: 0 };
    }
    categoryData[catName].amount += t.amount;
    categoryData[catName].count += 1;
  });

  return (
    <div className="transaction-flow">
      <style>{`
        .transaction-flow {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          max-width: 1400px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          margin-bottom: 30px;
          text-align: center;
        }
        .logo {
          display: inline-flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 10px;
        }
        .logo-icon {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 24px;
          font-weight: bold;
        }
        .logo-text {
          font-size: 32px;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .tagline {
          color: #666;
          font-size: 14px;
          margin-top: 5px;
        }
        .upload-section {
          background: white;
          padding: 40px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          margin-bottom: 30px;
          text-align: center;
        }
        .upload-area {
          border: 3px dashed #667eea;
          border-radius: 12px;
          padding: 60px 20px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #f8f9ff;
        }
        .upload-area:hover {
          background: #f0f2ff;
          border-color: #764ba2;
          transform: translateY(-2px);
        }
        .upload-area.dragover {
          background: #e8ebff;
          border-color: #764ba2;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          background: white;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
        }
        .stat-label {
          font-size: 14px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 10px;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .charts-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-bottom: 30px;
        }
        .chart-card {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
        }
        .chart-title {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 2px solid #f0f0f0;
        }
        .chart-container {
          position: relative;
          height: 350px;
        }
        .transactions-section {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          margin-bottom: 30px;
        }
        .section-title {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 2px solid #f0f0f0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px;
          text-align: left;
          font-weight: 600;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        td {
          padding: 15px;
          border-bottom: 1px solid #f0f0f0;
        }
        tr:hover {
          background: #f8f9ff;
        }
        .badge {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .badge-buy { background: #e8f5e9; color: #2e7d32; }
        .badge-sell { background: #ffebee; color: #c62828; }
        .badge-transfer { background: #e3f2fd; color: #1565c0; }
        .badge-dividend { background: #fff3e0; color: #ef6c00; }
        .badge-deposit { background: #f3e5f5; color: #7b1fa2; }
        .badge-withdrawal { background: #fce4ec; color: #ad1457; }
        .amount-positive { color: #4CAF50; font-weight: 600; }
        .amount-negative { color: #f44336; font-weight: 600; }
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
        .demo-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 20px;
          transition: transform 0.2s;
        }
        .demo-button:hover {
          transform: translateY(-2px);
        }
      `}</style>

      <div className="header">
        <div className="logo">
          <div className="logo-icon">TF</div>
          <div className="logo-text">TransactionFlow</div>
        </div>
        <div className="tagline">Intelligent Financial Analytics Platform</div>
      </div>

      <div className="upload-section">
        <div
          className={`upload-area ${isDragging ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📊</div>
          <div style={{ fontSize: '18px', color: '#333', marginBottom: '10px' }}>
            Drop your CSV file here or click to browse
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>
            Supports CSV files with transaction data
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
        <button className="demo-button" onClick={loadSampleData}>
          Load Demo Data
        </button>
      </div>

      {transactions.length > 0 && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Transactions</div>
              <div className="stat-value">{totalTransactions}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Volume</div>
              <div className="stat-value">${totalVolume.toLocaleString()}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Categories</div>
              <div className="stat-value">{Object.keys(categoryData).length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Transaction</div>
              <div className="stat-value">${Math.round(avgTransaction).toLocaleString()}</div>
            </div>
          </div>

          <div className="charts-section">
            <div className="chart-card">
              <div className="chart-title">Cashflow by Category</div>
              <div className="chart-container">
                <canvas id="pieChart"></canvas>
              </div>
            </div>
            <div className="chart-card">
              <div className="chart-title">Transaction Volume by Type</div>
              <div className="chart-container">
                <canvas id="barChart"></canvas>
              </div>
            </div>
          </div>

          <div className="transactions-section">
            <div className="section-title">Transaction Details</div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Symbol</th>
                    <th>Amount</th>
                    <th>Category</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t, idx) => {
                    const category = categoryMap[t.transactionType] || { name: 'Other', class: 'badge-transfer' };
                    const amountClass = t.amount >= 0 ? 'amount-positive' : 'amount-negative';
                    const amountSign = t.amount >= 0 ? '+' : '';
                    return (
                      <tr key={idx}>
                        <td>{t.accountNumber}</td>
                        <td>{t.tradeDate}</td>
                        <td><strong>{t.transactionType.toUpperCase()}</strong></td>
                        <td>{t.symbol}</td>
                        <td className={amountClass}>{amountSign}${t.amount.toLocaleString()}</td>
                        <td><span className={`badge ${category.class}`}>{category.name}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {transactions.length === 0 && (
        <div className="transactions-section">
          <div className="empty-state">
            <div style={{ fontSize: '80px', marginBottom: '20px', opacity: 0.5 }}>📈</div>
            <div style={{ fontSize: '18px', marginBottom: '10px' }}>No transactions loaded</div>
            <div style={{ fontSize: '14px' }}>Upload a CSV file or load demo data to get started</div>
          </div>
        </div>
      )}
    </div>
  );
}