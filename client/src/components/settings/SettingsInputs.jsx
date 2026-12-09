/* eslint-disable */
import React from 'react';
import PropTypes from 'prop-types';

// The icon and buttonText props are kept for callers. Rows don't show them.
export function CheckboxSetting({
  title, description, isChecked, onChange,
}) {
  return (
    <label className="oa-row">
      <span>
        <span className="oa-row-title block">{title}</span>
        <span className="oa-small">{description}</span>
      </span>
      <input type="checkbox" className="oa-toggle" checked={isChecked} onChange={onChange} />
    </label>
  );
}

export function SettingsInputs({
  title, description, options, value, onChange,
}) {
  return (
    <label className="oa-row">
      <span>
        <span className="oa-row-title block">{title}</span>
        <span className="oa-small">{description}</span>
      </span>
      <select value={value} onChange={onChange} className="oa-field" style={{ width: 160, flexShrink: 0 }}>
        {options.map((option) => (
          <option key={option.key} value={option.key}>{option.value}</option>
        ))}
      </select>
    </label>
  );
}

CheckboxSetting.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  icon: PropTypes.string,
  isChecked: PropTypes.bool.isRequired,
  buttonText: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

SettingsInputs.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  icon: PropTypes.string,
  options: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string,
    value: PropTypes.string,
  })).isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};
