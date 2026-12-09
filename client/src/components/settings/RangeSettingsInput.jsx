import React, { useState } from 'react';

/**
 * RangeSetting component for controlling numeric settings with a slider
 *
 * @param {Object} props
 * @param {string} props.title - Setting title
 * @param {string} props.description - Setting description
 * @param {string} props.icon - SVG icon as string
 * @param {number} props.min - Minimum value
 * @param {number} props.max - Maximum value
 * @param {number} props.step - Step increment
 * @param {number} props.value - Current value
 * @param {Function} props.onChange - Callback when value changes
 * @param {Array} props.valueLabels - Optional array of {value, label} objects for labeled positions
 */
export function RangeSetting({
  title,
  description,
  min,
  max,
  step,
  value,
  onChange,
  // eslint-disable-next-line
  valueLabels = [],
}) {
  const [currentValue, setCurrentValue] = useState(value);

  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    setCurrentValue(newValue);
    onChange(newValue);
  };

  // Calculate percentage for background gradient
  const percentage = ((currentValue - min) / (max - min)) * 100;

  // Find closest label for display
  const getDisplayLabel = () => {
    if (valueLabels.length === 0) return currentValue.toFixed(1);

    // Find the nearest label
    let closestLabel = null;
    let minDistance = Infinity;

    valueLabels.forEach(({ value: labelValue, label }) => {
      const distance = Math.abs(labelValue - currentValue);
      if (distance < minDistance) {
        minDistance = distance;
        closestLabel = label;
      }
    });

    // If very close to a labeled value, show the label, otherwise show the value
    if (minDistance < step * 2) {
      return closestLabel;
    }

    return currentValue.toFixed(1);
  };

  return (
    <div className="oa-row">
      <span>
        <span className="oa-row-title block">{title}</span>
        <span className="oa-small">{description}</span>
      </span>
      <span style={{ width: 180, flexShrink: 0 }}>
        <span className="oa-small block text-right">{getDisplayLabel()}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={currentValue}
          onChange={handleChange}
          aria-label={title}
          className="oa-range"
          style={{ '--pct': `${percentage}%` }}
        />
      </span>
    </div>
  );
}

// For backward compatibility
export { CheckboxSetting, SettingsInputs } from './SettingsInputs';
