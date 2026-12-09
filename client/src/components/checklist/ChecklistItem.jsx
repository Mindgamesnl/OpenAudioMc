import React from 'react';
import PropTypes from 'prop-types';

export function ChecklistItem(props) {
  let svg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      className="h-6 w-6 text-red-500"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );

  if (props.checked) {
    svg = (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="h-6 w-6 text-green-500"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M5 13l4 4L19 7"
        />
      </svg>
    );
  }

  if (props.loading) {
    svg = (
      <div className="flex items-center justify-center">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 break-words">
      <div className="oa-well w-10 h-10 flex-shrink-0 flex items-center justify-center">{svg}</div>
      <div className="min-w-0">
        <div className="oa-row-title">{props.text}</div>
        <div className="oa-small">{props.subtext}</div>
      </div>
    </div>
  );
}

ChecklistItem.propTypes = {
  text: PropTypes.string,
  subtext: PropTypes.string,
  checked: PropTypes.bool,
  loading: PropTypes.bool,
};

ChecklistItem.defaultProps = {
  checked: false,
  text: 'Todo',
  subtext: 'This requires action',
  loading: false,
};
