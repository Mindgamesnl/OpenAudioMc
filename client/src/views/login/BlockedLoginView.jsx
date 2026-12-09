import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { BaseSegmentedPage } from '../../components/layout/BaseSegmentedPage';
import { ErrorPanel } from '../../components/layout/ErrorPanel';

const SUPPORT = <a href="https://discord.openaudiomc.net/">discord.openaudiomc.net</a>;

function BlockedMessage({ isPersonalBlock, isValidationError }) {
  if (isValidationError) {
    return (
      <ErrorPanel title="Client not whitelisted">
        <p>
          This client isn&apos;t whitelisted for this server.
          Set this client as the base URL in your account and try again.
        </p>
      </ErrorPanel>
    );
  }

  if (isPersonalBlock) {
    return (
      <ErrorPanel title="You're blocked">
        <p>
          You&apos;re blocked from using OpenAudioMc. To appeal, contact support at
          {' '}
          {SUPPORT}
          .
        </p>
      </ErrorPanel>
    );
  }

  return (
    <ErrorPanel title="This server is blocked">
      <p>This server or account is blocked from using OpenAudioMc, possibly for a limited time.</p>
      <p>
        If you own this server, contact support at
        {' '}
        {SUPPORT}
        {' '}
        to appeal.
      </p>
    </ErrorPanel>
  );
}

BlockedMessage.propTypes = {
  isPersonalBlock: PropTypes.bool.isRequired,
  isValidationError: PropTypes.bool.isRequired,
};

function BlockedLoginView(props) {
  return (
    <BaseSegmentedPage>
      <BlockedMessage
        isPersonalBlock={props.isPersonalBlock}
        isValidationError={props.isValidationError}
      />
    </BaseSegmentedPage>
  );
}

BlockedLoginView.propTypes = {
  isPersonalBlock: PropTypes.bool.isRequired,
  isValidationError: PropTypes.bool.isRequired,
};

export default connect(mapStateToProps)(BlockedLoginView);

function mapStateToProps(state) {
  return {
    isPersonalBlock: state.isPersonalBlock,
    isValidationError: state.isValidationError,
  };
}
