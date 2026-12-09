import React from 'react';
import PropTypes from 'prop-types';
import { BaseSegmentedPage } from '../../components/layout/BaseSegmentedPage';
import { ErrorPanel } from '../../components/layout/ErrorPanel';

export function BadBrowser(props) {
  return (
    <BaseSegmentedPage>
      <ErrorPanel title="Your browser isn't supported">
        <p>Open this page in a recent version of Chrome, Firefox or Edge.</p>
        <p className="text-sm text-gray-500">{props.message}</p>
      </ErrorPanel>
    </BaseSegmentedPage>
  );
}

BadBrowser.propTypes = {
  message: PropTypes.string.isRequired,
};
