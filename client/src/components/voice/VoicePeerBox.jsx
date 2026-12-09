import React from 'react';
import { connect } from 'react-redux';
import { Tooltip } from 'react-tooltip';
import { VoicePeerRow } from './VoicePeerRow';
import { msg } from '../../client/OpenAudioAppContainer';
import EmptyVoiceState from './ui/NoPeers';

const VoicePeerRowMemo = React.memo(VoicePeerRow);

function VoicePeerBox(props) {
  const shouldBeHidden = props.peersHidden && !props.isModerating;
  let total = 0;
  let talking = 0;

  const peers = Object.values(props.voicePeers)
    .filter((peer) => (peer.options != null ? peer.options.visible : true))
    .map((peer) => {
      total++;
      if (peer.speaking) talking++;
      return (
        <VoicePeerRowMemo
          loading={peer.loading}
          name={peer.displayName}
          displayUuid={peer.displayUuid}
          loadingMessage={peer.loadingMessage}
          key={peer.uuid}
          streamKey={peer.streamKey}
          uuid={peer.uuid}
          speaking={peer.speaking}
          muted={peer.muted}
          spatialAudio={(peer.options != null ? peer.options.spatialAudio : true)}
        />
      );
    });

  let peerMessage = msg('vc.peerTable');
  peerMessage = peerMessage.replace('{talking}', talking);
  peerMessage = peerMessage.replace('{total}', total);

  if (shouldBeHidden) {
    return (
      <div>
        <div className="oa-head">
          <h1 className="oa-pix">{msg('vc.peersHiddenTitle')}</h1>
        </div>
        <p className="mt-2">{msg('vc.peersHiddenText')}</p>
      </div>
    );
  }

  // is there anyone?
  if (peers.length === 0) {
    return (
      <EmptyVoiceState />
    );
  }

  return (
    <div>
      <div className="oa-head">
        <h1 className="oa-pix">{msg('navbar.vc')}</h1>
        <span>{peerMessage}</span>
      </div>
      <ul className="mt-1 grid gap-x-7" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))' }}>
        {peers}
      </ul>
      <Tooltip id="proximity-voice-tooltip" />
      <Tooltip id="global-voice-tooltip" />
    </div>
  );
}

export default connect(mapStateToProps)(VoicePeerBox);

function mapStateToProps(state) {
  return {
    voicePeers: state.voiceState.peers,
    currentUser: state.currentUser,
    peersHidden: state.voiceState.peersHidden,
    isModerating: state.voiceState.isModerating,
  };
}
