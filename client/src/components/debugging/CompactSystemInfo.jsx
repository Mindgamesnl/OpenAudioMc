import React from 'react';
import { VERSION } from '../../build';
import { getGlobalState } from '../../state/store';

export default function CompactSystemInfo() {
  const state = getGlobalState();

  const rows = [
    ['Build', VERSION.build],
    ['Tag', VERSION.tag],
    ['Date', VERSION.date],
    ['Player', state.currentUser?.userName || 'Unknown'],
  ];

  return (
    <div className="oa-panel">
      <div className="oa-strip oa-strip-s">
        <h3 className="oa-pix">Client</h3>
      </div>
      <div className="p-3 text-xs">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <span className="oa-muted">{label}</span>
            <span className="text-white font-mono truncate">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
