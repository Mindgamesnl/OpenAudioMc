import React from 'react';
import PropTypes from 'prop-types';
import { Loader2 } from 'lucide-react';
import { DarkPanel, IconBadge, accentOr } from '../layout/Panels';
import { getGlobalState } from '../../state/store';

export function LoadingSpinnerBox(props) {
  const color = accentOr(getGlobalState().settings.accentColor);

  return (
    <DarkPanel className="w-full max-w-[520px] px-6 py-8 text-center">
      <div className="mb-6 flex justify-center">
        <IconBadge icon={Loader2} color={color} size={32} round iconClassName="animate-spin" />
      </div>

      <h2 className="oa-pix text-xl mb-3">
        {props.title}
      </h2>

      <div className="flex flex-col items-center gap-4">
        <div className="oa-well w-48 h-3">
          <div className="h-full motion-safe:animate-pulse" style={{ backgroundColor: color }} />
        </div>
        <p className="text-sm">
          {props.message}
        </p>
      </div>

      {props.footer ? (
        <p className="oa-small mt-6 font-mono">{props.footer}</p>
      ) : null}
    </DarkPanel>
  );
}

LoadingSpinnerBox.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string,
  footer: PropTypes.string,
};

LoadingSpinnerBox.defaultProps = {
  message: 'Loading...',
  footer: null,
};
