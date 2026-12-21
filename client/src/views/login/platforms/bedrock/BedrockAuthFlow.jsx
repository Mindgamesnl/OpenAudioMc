/* eslint-disable */
import React from 'react';
import PropTypes from 'prop-types';
import { BaseSegmentedPage } from '../../../../components/layout/BaseSegmentedPage';
import { WrappedUserMedia } from '../../../../client/services/voice/util/WrappedUserMedia';
import { setGlobalState } from '../../../../state/store';
import { BedrockTokenHandle } from './BedrockTokenHandle';
import { FadeToCtx } from '../../../../components/contexts';
import { AccentButton } from '../../../../components/layout/Panels';
import { ArrowRight, Loader2, Mic } from 'lucide-react';


export let premadeAudioStream = null;

// Stops the microphone that was opened in step 1. Returns false when there was none.
export function releasePremadeAudioStream() {
  if (!premadeAudioStream) return false;
  premadeAudioStream.getTracks().forEach((track) => track.stop());
  premadeAudioStream = null;
  return true;
}

class BedrockAuthFlowContent extends React.Component {
  static contextType = FadeToCtx;

  static propTypes = {
    accentColor: PropTypes.string,
    serverDisplayName: PropTypes.string,
    logoImage: PropTypes.string,
  };

  constructor(props) {
    super(props);
    this.state = {
      microphonePermissionsGranted: false,
      microphoneErrorMessage: null,
      microphoneOptions: [],
      selectedMicrophone: null,
      microphoneLoading: false,
    };

    this.requestMicrophonePermissions = this.requestMicrophonePermissions.bind(this);
    this.changeMicInput = this.changeMicInput.bind(this);
  }

  componentDidMount() {
    setGlobalState({ voiceState: { autoJoinVoiceChat: true }, ignoreUrlToken: true });
  }

  requestMicrophonePermissions() {
    this.setState({ microphoneLoading: true });
    const wrapped = new WrappedUserMedia();

    let success = function audioSuccess(stream) {
      premadeAudioStream = stream;
      this.setState({ microphonePermissionsGranted: true, microphoneErrorMessage: null });

      navigator.mediaDevices.enumerateDevices().then((devices) => {
        const microphones = devices.filter((device) => device.kind === 'audioinput');
        const microphoneOptions = microphones.map((microphone) => ({ key: microphone.deviceId, value: microphone.label }));
        this.setState({ microphoneOptions, microphoneLoading: false });
      });
    };

    let failed = function audioFailure(error) {
      if (error.name === 'PermissionDeniedError' || error.name === 'NotAllowedError') {
        this.setState({
          microphonePermissionsGranted: false,
          microphoneErrorMessage: 'Your browser blocked the microphone. Allow it in your browser settings and try again.',
          microphoneLoading: false,
        });
      } else {
        this.setState({
          microphonePermissionsGranted: false,
          microphoneErrorMessage: "Couldn't get access to your microphone. Try again later.",
          microphoneLoading: false,
        });
      }
    };

    failed = failed.bind(this);
    success = success.bind(this);
    wrapped.successCallback = (success);
    wrapped.errorCallback = failed;

    wrapped.getUserMedia(this.state.selectedMicrophone);
  }

  changeMicInput(id) {
    releasePremadeAudioStream();

    this.setState({
      microphonePermissionsGranted: false,
      microphoneErrorMessage: 'Loading new microphone...',
      selectedMicrophone: id,
    }, this.requestMicrophonePermissions);
  }

  continue() {
    // push to global state
    setGlobalState({
      platformInfo: {
        flow: 'bedrock',
        notificationsReady: false,
      },
      settings: {
        preferredMicId: this.state.selectedMicrophone,
      },
    });

    this.context.fadeToComponent(<BedrockTokenHandle />);
  }

  render() {
    const granted = this.state.microphonePermissionsGranted;
    const loading = this.state.microphoneLoading;
    const hasMicrophone = this.state.microphoneOptions.length > 0;
    const { accentColor } = this.props;

    return (
      <div className="flex flex-col gap-5 max-w-[520px]">
        <div>
          <h1 className="oa-pix text-3xl">Bedrock Edition</h1>
          <p className="oa-muted mt-2">
            Allow your microphone to connect. Next time, you'll connect automatically.
          </p>
        </div>

        <div className="oa-panel">
          <div className="oa-strip">
            <h2 className="oa-pix">Step 1 of 2: microphone</h2>
            {granted ? (
              <span className="flex items-center gap-2">
                <span className="oa-status" />
                Allowed
              </span>
            ) : null}
          </div>

          <div className="p-4 flex flex-col gap-4">
            <p>Voice chat needs your microphone to send your voice to other players.</p>

            {hasMicrophone ? (
              <label htmlFor="bedrock-mic" className="block">
                <span className="oa-row-title block mb-1">Microphone</span>
                <select
                  id="bedrock-mic"
                  className="oa-field"
                  onChange={(e) => this.changeMicInput(e.target.value)}
                  value={this.state.selectedMicrophone || ''}
                >
                  <option value="" disabled>Choose a microphone</option>
                  {this.state.microphoneOptions.map((option) => (
                    <option key={option.key} value={option.key}>{option.value}</option>
                  ))}
                </select>
              </label>
            ) : null}

            {this.state.microphoneErrorMessage ? (
              <div className="oa-notice" role="alert">{this.state.microphoneErrorMessage}</div>
            ) : null}

            {granted ? (
              <AccentButton color={accentColor} onClick={this.continue.bind(this)}>
                Continue
                <ArrowRight size={16} />
              </AccentButton>
            ) : (
              <AccentButton color={accentColor} disabled={loading} onClick={this.requestMicrophonePermissions}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
                {loading ? 'Waiting for your browser...' : 'Allow microphone'}
              </AccentButton>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export class BedrockAuthFlow extends React.Component {
  render() {
    return (
      <BaseSegmentedPage showVersion welcome>
        <BedrockAuthFlowContent />
      </BaseSegmentedPage>
    );
  }
}
