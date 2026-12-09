import React from 'react';
import PropTypes from 'prop-types';
import Cookies from 'js-cookie';
import { Volume2, VolumeX } from 'lucide-react';
import { VoiceModule } from '../../client/services/voice/VoiceModule';
import { getVolumeForPeer } from '../../client/services/voice/peers/VoicePeer';
import { PeerMutedSvg } from '../icons/peermuted';
import { ProximitySvg } from '../icons/proxsvg';
import { GlobalSvg } from '../icons/globalsvg';
import { msg } from '../../client/OpenAudioAppContainer';

export class VoicePeerRow extends React.Component {
  static propTypes = {
    streamKey: PropTypes.string.isRequired,
    name: PropTypes.string,
    uuid: PropTypes.string,
    displayUuid: PropTypes.string,
    muted: PropTypes.bool,
    speaking: PropTypes.bool,
    loading: PropTypes.bool,
    hideVolume: PropTypes.bool,
    spatialAudio: PropTypes.bool,
    loadingMessage: PropTypes.string,
  };

  static defaultProps = {
    name: 'Unknown',
    uuid: '00000000-0000-0000-0000-000000000000',
    displayUuid: '00000000-0000-0000-0000-000000000000',
    muted: false,
    speaking: false,
    loading: false,
    hideVolume: false,
    spatialAudio: false,
    loadingMessage: 'Waiting for stream...',
  };

  constructor(props) {
    super(props);

    this.state = {
      volume: getVolumeForPeer(this.props.uuid),
    };

    this.onVolumeInput = this.onVolumeInput.bind(this);
    this.toggleMuteButton = this.toggleMuteButton.bind(this);
  }

  onVolumeInput(e) {
    this.setState({ volume: e.target.value });
    // attempt to find the peer
    const peer = VoiceModule.peerMap.get(this.props.streamKey);
    if (peer) {
      peer.stream.setVolume(e.target.value);
      // save to cookie
      Cookies.set(`voice-volume-${this.props.uuid}`, e.target.value, { expires: 365 });
    }
  }

  toggleMuteButton() {
    if (this.state.volume === 0) {
      this.onVolumeInput({ target: { value: 100 } });
    } else {
      this.onVolumeInput({ target: { value: 0 } });
    }
  }

  render() {
    // get props
    const {
      name, muted, speaking, displayUuid, loading,
    } = this.props;

    let avatarState = '';
    if (speaking) {
      avatarState = 'oa-live';
    } else if (muted) {
      avatarState = 'oa-off';
    }

    const showVolume = !this.props.hideVolume;
    const { volume } = this.state;

    if (loading) {
      return (
        <li className="oa-peer motion-safe:animate-pulse">
          <span className="oa-avatar w-8 h-8" />
          <span className="flex-1 min-w-0 truncate">
            {msg('vc.peerLoading').replace('{name}', name)}
            <span className="oa-small block truncate">{this.props.loadingMessage}</span>
          </span>
        </li>
      );
    }

    return (
      <li className="oa-peer">
        <img
          src={`https://visage.surgeplay.com/face/512/${displayUuid}`}
          className={`oa-avatar w-8 h-8 ${avatarState}`}
          alt=""
        />
        <span className="flex-1 min-w-0 flex items-center gap-1 text-white">
          <span className="truncate">{name}</span>
          {this.props.spatialAudio ? (<ProximitySvg />) : <GlobalSvg />}
          {muted ? (<PeerMutedSvg />) : null}
        </span>

        {showVolume ? (
          <input
            className="oa-range"
            style={{ width: 84, flexShrink: 0, '--pct': `${(volume / 140) * 100}%` }}
            aria-label={`Volume of ${name}`}
            onChange={this.onVolumeInput}
            type="range"
            min="0"
            max="140"
            step="1"
            value={volume}
          />
        ) : null}

        <button
          type="button"
          aria-label={Number(volume) === 0 ? `Unmute ${name}` : `Mute ${name}`}
          className="oa-peer-mute"
          onClick={this.toggleMuteButton}
        >
          {Number(volume) === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </li>
    );
  }
}
