import React from 'react';
import PropTypes from 'prop-types';

export function VoicePageButton(props) {
  return (
    <button
      type="button"
      className={
        `oa-btn ${
          props.highlighted && props.highlightRed ? 'oa-btn-danger ' : ''
        }${props.highlighted && props.highlightGreen ? 'oa-btn-primary ' : ''
        }${props.isDisabled ? 'opacity-50 ' : ''}`
      }
      onClick={props.onClick}
      disabled={props.isEnabled}
    >
      {props.children}
    </button>
  );
}

// default props
VoicePageButton.defaultProps = {
  isDisabled: false,
  highlightRed: false,
  highlightGreen: false,
};

VoicePageButton.propTypes = {
  highlighted: PropTypes.bool.isRequired,
  isDisabled: PropTypes.bool,
  onClick: PropTypes.func.isRequired,

  highlightRed: PropTypes.bool,
  highlightGreen: PropTypes.bool,
};
