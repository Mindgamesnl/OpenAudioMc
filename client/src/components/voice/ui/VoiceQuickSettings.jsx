import React from 'react';
import { connect } from 'react-redux';
import { setGlobalState } from '../../../state/store';
import { reRenderAllGainNodes } from '../../../client/services/voice/VoiceModule';
import { msg } from '../../../client/OpenAudioAppContainer';
import { PipVector } from '../../dpip/PipVector';
import { VoiceMicButtonContent } from '../../icons/VoiceMic';
import { VoiceDeafenButtonContent } from '../../icons/VoicechatDeafenButton';
import { VoicePageButton } from '../../buttons/VoicePageButton';
import { DocumentPictureInPicture } from '../../dpip/DocumentPictureInPicture';
import VoiceChatPiP from '../../dpip/VoiceChatPiP';

import './quicksettings.css';

class VoiceQuickSettings extends React.Component {
  constructor(props) {
    super(props);

    this.onVolumeChange = this.onVolumeChange.bind(this);
    this.toggleMicMute = this.toggleMicMute.bind(this);
    this.togglePiP = this.togglePiP.bind(this);
    this.toggleDeafen = this.toggleDeafen.bind(this);
  }

  onVolumeChange(e) {
    setGlobalState({ settings: { voicechatVolume: e.target.value } });
    reRenderAllGainNodes();

    // were we deafened? then we need to unmute
    if (this.props.voicechatDeafened) {
      this.toggleDeafen();
    }
  }

  togglePiP() {
    setGlobalState({ settings: { voicePiPEnabled: !this.props.voicePiPEnabled } });
  }

  toggleMicMute() {
    const muted = !this.props.voicechatMuted;
    setGlobalState({ settings: { voicechatMuted: muted } });
  }

  toggleDeafen() {
    const deafened = !this.props.voicechatDeafened;
    setGlobalState({ settings: { voicechatDeafened: deafened }, voiceState: { deafenedBefore: true } });
  }

  render() {
    // are we moderating? then only show that banner
    if (this.props.isModerating) {
      return (
        <div className="p-4">
          <div className="oa-notice">{msg('vc.youAreModerating')}</div>
        </div>
      );
    }

    // check if documentPictureInPicture is supported
    const isPipSupported = document.pictureInPictureEnabled;

    const pipEnabled = this.props.voicePiPEnabled;

    let uuid;
    if (this.props.currentUser && this.props.currentUser.uuid) {
      uuid = this.props.currentUser.uuid;
    } else {
      // setup placeholder
      uuid = '00000000-0000-0000-0000-000000000000';
    }

    let avatarState = '';
    if (this.props.isSpeaking) {
      avatarState = 'oa-live';
    } else if (this.props.voicechatMuted) {
      avatarState = 'oa-off';
    }

    return (
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <img
            alt="Your avatar"
            className={`oa-avatar w-11 h-11 ${avatarState}`}
            src={`https://visage.surgeplay.com/face/512/${uuid}`}
          />
          <div className="min-w-0">
            <div className="oa-row-title truncate">{this.props.currentUser?.userName}</div>
            <div className="oa-small">{msg('vc.myStatus')}</div>
          </div>
        </div>

        <div className={`grid gap-2 ${!this.props.peersHidden ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <VoicePageButton
            highlighted={this.props.voicechatMuted}
            highlightRed
            isDisabled={this.props.isMutedServerSide}
            onClick={this.toggleMicMute}
          >
            <VoiceMicButtonContent muted={this.props.voicechatMuted} />
          </VoicePageButton>

          <VoicePageButton
            highlighted={this.props.voicechatDeafened}
            highlightRed
            onClick={this.toggleDeafen}
          >
            <VoiceDeafenButtonContent deafened={this.props.voicechatDeafened} />
          </VoicePageButton>

          {!this.props.peersHidden ? (
            <VoicePageButton
              highlighted={pipEnabled}
              highlightGreen
              isDisabled={!isPipSupported}
              onClick={this.togglePiP}
            >
              <PipVector />
            </VoicePageButton>
          ) : null}
        </div>

        <label className="block" htmlFor="voiceVolume">
          <span className="oa-small flex justify-between">
            <span>Voice volume</span>
            <span>
              {this.props.voicechatVolume}
              %
            </span>
          </span>
          <input
            id="voiceVolume"
            onInput={this.onVolumeChange}
            className="oa-range"
            style={{ '--pct': `${Math.min((this.props.voicechatVolume / 120) * 100, 100)}%` }}
            type="range"
            min="0"
            max="120"
            step="1"
            value={this.props.voicechatVolume}
          />
        </label>

        {(this.props.voicePiPEnabled && !this.props.peersHidden)
          ? <DocumentPictureInPicture><VoiceChatPiP /></DocumentPictureInPicture> : null}
      </div>
    );
  }
}

export default connect(mapStateToProps)(VoiceQuickSettings);

function mapStateToProps(state) {
  return {
    voicechatMuted: state.settings.voicechatMuted,
    voicechatDeafened: state.settings.voicechatDeafened,
    voicechatVolume: state.settings.voicechatVolume,
    voicePiPEnabled: state.settings.voicePiPEnabled,
    isModerating: state.voiceState.isModerating,
    isMutedServerSide: state.voiceState.isMutedServerSide,
    isSpeaking: state.voiceState.isSpeaking,
    currentUser: state.currentUser,
    peersHidden: state.voiceState.peersHidden,
  };
}
