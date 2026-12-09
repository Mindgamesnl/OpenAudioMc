import React from 'react';
import { MicOff } from 'lucide-react';

export function UnsupportedBanner(props) {
  return (
    <div className="flex items-start gap-3">
      <div className="oa-well p-2 flex-shrink-0">
        <MicOff size={20} style={{ color: 'var(--oa-danger)' }} />
      </div>
      <div className="min-w-0">
        <h3 className="oa-row-title">Voice chat isn&apos;t available</h3>
        <p className="text-sm mt-0.5">{props.children}</p>
      </div>
    </div>
  );
}
