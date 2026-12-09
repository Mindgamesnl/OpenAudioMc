import React from 'react';
import { Loader2, Mic } from 'lucide-react';
import { VoiceModule } from '../../client/services/voice/VoiceModule';
import { getGlobalState } from '../../state/store';
import { msg } from '../../client/OpenAudioAppContainer';
import { AccentButton, TRANSLATED_HTML } from '../layout/Panels';

export class VcOnboarding extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      clicked: false,
    };

    this.onClick = this.onClick.bind(this);
  }

  onClick() {
    if (this.state.clicked) return;
    this.setState({ clicked: true });
    VoiceModule.startVoiceChat();
  }

  render() {
    return (
      <div>
        <div className="flex items-start gap-3">
          <div className="oa-well p-2 flex-shrink-0">
            <Mic size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="oa-row-title">{msg('vc.title')}</h2>
            <p className="text-sm mt-0.5">
              {msg('vc.onboarding').replace('%range', getGlobalState().voiceState.radius)}
            </p>
          </div>
        </div>

        <p
          className={`oa-muted text-sm leading-relaxed mt-3 ${TRANSLATED_HTML}`}
          dangerouslySetInnerHTML={{ __html: msg('vc.safetyFooter') }}
        />

        <AccentButton
          disabled={this.state.clicked}
          onClick={this.onClick}
          className="mt-4"
        >
          {this.state.clicked ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
          {msg('vc.join')}
        </AccentButton>
      </div>
    );
  }
}
