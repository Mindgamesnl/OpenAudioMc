import React from 'react';

export default function CompactTransceiversPanel({ transceiverNames }) {
  return (
    <div className="oa-panel">
      <div className="oa-strip oa-strip-s">
        <h3 className="oa-pix">Transceivers</h3>
        <span>{`${transceiverNames.length} active`}</span>
      </div>

      {transceiverNames.length > 0 ? (
        <div className="p-3 max-h-40 overflow-y-auto">
          {transceiverNames.map((name, index) => (
            <div key={`${name}-${index}`} className="flex items-center gap-2 py-0.5">
              <span className="oa-status flex-shrink-0" />
              <span className="text-white font-mono text-xs truncate">{name}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="oa-small p-3">No active transceivers</p>
      )}
    </div>
  );
}
