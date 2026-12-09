import React from 'react';
import './generalcettings.css';
import { connect } from 'react-redux';
import { msg } from '../../../client/OpenAudioAppContainer';
import {
  addMicVolumeListener,
  removeMicVolumeListener,
} from '../../../client/services/voice/processing/MicrophoneProcessor';
import { setGlobalState } from '../../../state/store';
import { VoiceModule } from '../../../client/services/voice/VoiceModule';

class GeneralVoiceSettings extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      listenerId: null,
      isAboveThreshold: false,
      currentMicVolume: 0,
    };

    this.micSensitiveInput = this.micSensitiveInput.bind(this);
    this.micAutoSensitivityInput = this.micAutoSensitivityInput.bind(this);
    this.selectMic = this.selectMic.bind(this);
    this.monitoringInput = this.monitoringInput.bind(this);
    this.toggleEchoCancellation = this.toggleEchoCancellation.bind(this);
  }

  componentDidMount() {
    if (!this.state.listenerId) {
      const id = addMicVolumeListener((volume, isActive) => {
        // volume is now 0-100 normalized
        this.setState({
          currentMicVolume: volume,
          isAboveThreshold: isActive,
        });
      });
      this.setState({ listenerId: id });
    }
  }

  componentWillUnmount() {
    if (this.state.listenerId) {
      removeMicVolumeListener(this.state.listenerId);
    }
  }

  toggleEchoCancellation() {
    setGlobalState({ settings: { voiceEchoCancellation: !this.props.voiceEchoCancellation } });
    VoiceModule.restartVoiceChat();
  }

  monitoringInput(e) {
    setGlobalState({ settings: { voicechatMonitoringEnabled: e.target.checked } });
  }

  micAutoSensitivityInput(e) {
    setGlobalState({ settings: { automaticSensitivity: e.target.checked } });
  }

  micSensitiveInput(e) {
    setGlobalState({ settings: { microphoneSensitivity: e.target.value } });
  }

  selectMic(e) {
    setGlobalState({ settings: { preferredMicId: e.target.value } });
  }

  render() {
    const mics = Object.values(this.props.voiceState.mics);
    const currentMic = this.props.preferredMicId;

    return (
      // Open on desktop. Folded on a phone, so the player list stays near the top
      <details className="oa-fold" open={window.matchMedia('(min-width: 960px)').matches}>
        <summary className="oa-strip">
          <h2 className="oa-pix">Voice settings</h2>
        </summary>

        <label className="oa-row !flex-col !items-stretch !gap-1" htmlFor="micDevice">
          <span className="oa-row-title">Microphone</span>
          <select id="micDevice" className="oa-field" value={currentMic} onChange={this.selectMic}>
            {mics.map((device) => (
              <option key={device.id} value={device.id}>{device.name}</option>
            ))}
          </select>
        </label>

        <label className="oa-row" htmlFor="autoSensitivityToggle">
          <span>
            <span className="oa-row-title block">{msg('vc.settings.micActivationAuto.title')}</span>
            <span className="oa-small">{msg('vc.settings.micActivationAuto.body')}</span>
          </span>
          <input
            id="autoSensitivityToggle"
            type="checkbox"
            className="oa-toggle"
            onChange={this.micAutoSensitivityInput}
            checked={this.props.autoMicSensitivity}
          />
        </label>

        {!this.props.autoMicSensitivity && (
          <div className="oa-row !flex-col !items-stretch !gap-2">
            <span>
              <span className="oa-row-title block">{msg('vc.settings.micActivationManual.title')}</span>
              <span className="oa-small">{msg('vc.settings.micActivationManual.body')}</span>
            </span>

            {/* Live mic level, with a line where the mic turns on */}
            <div className="oa-well relative h-6">
              <div
                className="h-full"
                style={{
                  width: `${this.state.currentMicVolume}%`,
                  background: this.state.isAboveThreshold ? 'var(--oa-accent)' : '#6b6c70',
                }}
              />
              <div className="absolute top-0 w-0.5 h-full bg-white" style={{ left: `${this.props.microphoneSensitivity}%` }} />
            </div>

            <input
              className="oa-range"
              style={{ '--pct': `${this.props.microphoneSensitivity}%` }}
              aria-label={msg('vc.settings.micActivationManual.title')}
              onInput={this.micSensitiveInput}
              type="range"
              min="0"
              max="100"
              step="1"
              value={this.props.microphoneSensitivity}
            />
            <div className="oa-small flex justify-between">
              <span>More sensitive</span>
              <span>
                {this.state.isAboveThreshold
                  ? msg('vc.settings.micActivationManual.active')
                  : msg('vc.settings.micActivationManual.inactive')}
              </span>
              <span>Less sensitive</span>
            </div>
          </div>
        )}

        <label className="oa-row" htmlFor="monitoringToggle">
          <span>
            <span className="oa-row-title block">{msg('vc.settings.monitoring.title')}</span>
            <span className="oa-small">{msg('vc.settings.monitoring.body')}</span>
          </span>
          <input
            id="monitoringToggle"
            type="checkbox"
            className="oa-toggle"
            onChange={this.monitoringInput}
            checked={this.props.monitoringEnabled}
          />
        </label>

        <label className="oa-row" htmlFor="echoCancellationToggle">
          <span>
            <span className="oa-row-title block">{msg('settings.voicechat.echocancel.title')}</span>
            <span className="oa-small">Reduce echo and feedback</span>
          </span>
          <input
            id="echoCancellationToggle"
            type="checkbox"
            className="oa-toggle"
            onChange={this.toggleEchoCancellation}
            checked={this.props.voiceEchoCancellation}
          />
        </label>

        {(!this.props.voiceState.microphoneTriggeredOnce && this.props.voiceState.microphoneSanityPrompt) ? (
          <div className="p-4">
            <div className="oa-notice">
              <h3 className="oa-row-title">{msg('vc.noMicInputYetTitle')}</h3>
              <p>{msg('vc.noMicInputYetBody')}</p>
            </div>
          </div>
        ) : null}
      </details>
    );
  }
}

export default connect(mapStateToProps)(GeneralVoiceSettings);

function mapStateToProps(state) {
  return {
    rolloffFactor: state.settings.rolloffFactor,
    surroundSound: state.settings.voicechatSurroundSound,
    monitoringEnabled: state.settings.voicechatMonitoringEnabled,
    autoMicSensitivity: state.settings.automaticSensitivity,
    microphoneSensitivity: state.settings.microphoneSensitivity,
    preferredMicId: state.settings.preferredMicId,
    voiceState: state.voiceState,
    voiceEchoCancellation: state.settings.voiceEchoCancellation,
  };
}
