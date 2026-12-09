import { connect } from 'react-redux';
import React from 'react';
import { msg } from '../../client/OpenAudioAppContainer';

function ServerConnectionWarning(props) {
  if (props.isServerHealthy) {
    return null;
  }

  const message = msg('network.serverUnhealthy').replace('{serverName}', props.settings.serverDisplayName || 'the server');

  return (
    <div className="oa-notice mb-4" role="alert">{message}</div>
  );
}

export default connect(mapStateToProps)(ServerConnectionWarning);

function mapStateToProps(state) {
  return {
    isServerHealthy: state.isServerHealthy,
    settings: state.settings,
  };
}
