import React from 'react';
import PropTypes from 'prop-types';
import { AlertTriangle } from 'lucide-react';

export function ErrorPanel({ title, children }) {
  return (
    <div className="oa-panel">
      <div className="oa-strip" style={{ justifyContent: 'flex-start' }}>
        <AlertTriangle size={20} style={{ color: 'var(--oa-danger)' }} />
        <h3 className="oa-pix" style={{ fontSize: 20 }}>{title}</h3>
      </div>
      <div className="p-4 space-y-2 [&_a]:text-white [&_a]:underline">
        {children}
      </div>
    </div>
  );
}

ErrorPanel.propTypes = {
  title: PropTypes.string.isRequired,
};
