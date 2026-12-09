import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { msg } from '../../client/OpenAudioAppContainer';
import './modwarning.css';

export function ModerationWarning() {
  return (
    <div className="oa-notice flex items-center gap-3">
      <AlertTriangle className="h-5 w-5 flex-shrink-0" />
      <p>{msg('vc.voiceModerationEnabled')}</p>
    </div>
  );
}
