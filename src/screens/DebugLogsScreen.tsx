import React, { useState, useEffect } from 'react';
import { FiShare2, FiTrash2, FiFileText } from 'react-icons/fi';
import { logger, LogLevel, LogEntry } from '../utils/logger';
import Button from '../components/Button';
import './DebugLogsScreen.css';

const DebugLogsScreen: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>(logger.getLogs());
  const [selectedLevel, setSelectedLevel] = useState<LogLevel | 'ALL'>('ALL');

  useEffect(() => {
    // Refresh logs every 2 seconds
    const interval = setInterval(() => setLogs(logger.getLogs()), 2000);
    return () => clearInterval(interval);
  }, []);

  const filteredLogs = selectedLevel === 'ALL' ? logs : logs.filter(log => log.level === selectedLevel);

  const handleClearLogs = () => {
    if (window.confirm('Are you sure you want to clear all logs?')) {
      logger.clearLogs();
      setLogs([]);
    }
  };

  const handleExportLogs = async () => {
    try {
      const logsText = logger.exportLogs();
      if ((navigator as any).share) {
        await (navigator as any).share({ text: logsText, title: 'UniEats Debug Logs' });
      } else {
        await navigator.clipboard.writeText(logsText);
        window.alert('Logs copied to clipboard');
      }
    } catch (error) {
      window.alert('Failed to export logs');
    }
  };

  const getLogColor = (level: LogLevel): string => {
    switch (level) {
      case LogLevel.DEBUG:
        return '#6B7280';
      case LogLevel.INFO:
        return '#3B82F6';
      case LogLevel.WARN:
        return '#F59E0B';
      case LogLevel.ERROR:
        return '#EF4444';
      default:
        return '#000000';
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="debug-container">
      <header className="debug-header">
        <div>
          <h2>Debug Logs</h2>
          <p className="subtitle">{filteredLogs.length} of {logs.length} logs</p>
        </div>

        <div className="debug-controls">
          <div className="filters">
            {['ALL', LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR].map((level) => (
              <button
                key={String(level)}
                className={`filter-button ${selectedLevel === level ? 'active' : ''}`}
                onClick={() => setSelectedLevel(level as LogLevel | 'ALL')}
              >
                {level}
              </button>
            ))}
          </div>

          <div className="action-buttons">
            <button className="icon-button" onClick={handleExportLogs} title="Export logs">
              <FiShare2 size={18} />
            </button>
            <button className="icon-button" onClick={handleClearLogs} title="Clear logs">
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>
      </header>

      <section className="logs-list">
        {filteredLogs.map((log, index) => (
          <div key={index} className="log-item">
            <div className="log-header">
              <span className="log-level" style={{ color: getLogColor(log.level) }}>{log.level}</span>
              <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
              {log.screen && <span className="log-screen">{log.screen}</span>}
            </div>

            <div className="log-message">{log.message}</div>
            {log.data && (
              <pre className="log-data">{JSON.stringify(log.data, null, 2)}</pre>
            )}
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="empty-state">
            <FiFileText size={48} color="#ccc" />
            <div className="empty-text">No logs found</div>
          </div>
        )}
      </section>

      <footer className="debug-footer">
        <Button variant="outline" onClick={() => setLogs(logger.getLogs())} className="refresh-button">Refresh Logs</Button>
      </footer>
    </div>
  );
};

export default DebugLogsScreen;