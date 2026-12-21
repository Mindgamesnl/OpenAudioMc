import React from 'react';

export default function CompactLogViewer({ log }) {
  if (!log || log.length === 0) {
    return (
      <div className="oa-panel">
        <div className="oa-strip oa-strip-s">
          <h3 className="oa-pix">System logs</h3>
        </div>
        <p className="oa-small p-3">No log entries</p>
      </div>
    );
  }

  const recentLogs = log;
  const copyLog = () => navigator.clipboard.writeText(log.map((entry) => entry.message || entry.text || String(entry)).join('\n'));

  const getLogLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'error':
        return 'text-red-400';
      case 'warn':
      case 'warning':
        return 'text-yellow-400';
      default:
        return 'oa-muted';
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="oa-panel">
      <div className="oa-strip oa-strip-s">
        <h3 className="oa-pix">System logs</h3>
        <button type="button" className="oa-btn oa-btn-small" onClick={copyLog}>
          {`Copy ${log.length} lines`}
        </button>
      </div>

      <div className="max-h-64 overflow-y-auto p-2">
        {recentLogs.map((entry, index) => (
          <div key={index} className="flex items-start gap-2 px-1 font-mono text-xs leading-5">
            <span className="oa-muted min-w-[4rem]">{formatTimestamp(entry.timestamp)}</span>
            <span className={`${getLogLevelColor(entry.level)} min-w-[2.5rem]`}>
              {(entry.level || 'LOG').toUpperCase().slice(0, 4)}
            </span>
            <span className="flex-1 break-words">{entry.message || entry.text || String(entry)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
