import React, { memo } from 'react';
import { connect } from 'react-redux';
import { UserPlus, Map, Radio } from 'lucide-react';
import VoicePeerBox from '../../../../components/voice/VoicePeerBox';
import VoiceQuickSettings from '../../../../components/voice/ui/VoiceQuickSettings';
import GeneralVoiceSettings from '../../../../components/voice/ui/GeneralVoiceSettings';
import { ModerationWarning } from '../../../../components/voice/ModerationWarning';
import { msg } from '../../../../client/OpenAudioAppContainer';
import ChannelList from '../../../../components/voice/ui/VoiceChannels';
import { DarkPanel, ActionCard } from '../../../../components/layout/Panels';
import { ErrorPanel } from '../../../../components/layout/ErrorPanel';
import { LoadingSpinnerBox } from '../../../../components/loading/LoadingSpinnerBox';

function VoiceErrorState({ errorMessage }) {
  return (
    <div className="max-w-xl mx-auto">
      <ErrorPanel title={msg('vc.state.error.title')}>
        <p>{msg('vc.state.error.body')}</p>
        <p>{errorMessage}</p>
        <p className="oa-muted">{msg('vc.state.error.hints')}</p>
        <ul className="oa-muted list-disc pl-5 space-y-1">
          <li>{msg('vc.state.error.fix1')}</li>
          <li>{msg('vc.state.error.fix2')}</li>
          <li>{msg('vc.state.error.fix3')}</li>
          <li>{msg('vc.state.error.fix4')}</li>
        </ul>
      </ErrorPanel>
    </div>
  );
}

function VoicePage({ voiceState, color }) {
  if (voiceState.failedGeneric) {
    return <VoiceErrorState errorMessage={voiceState.failedErrorContext} />;
  }

  if (voiceState.loading) {
    return (
      <div className="flex justify-center">
        <LoadingSpinnerBox title={msg('vc.state.loading.title')} message={msg('vc.state.loading.body')} />
      </div>
    );
  }

  const hasPeers = voiceState.peers && Object.keys(voiceState.peers).length > 0;

  return (
    <div className="flex flex-col gap-6">
      {hasPeers ? <VoicePeerBox /> : (
        <DarkPanel>
          <div className="oa-strip">
            <h1 className="oa-pix">{msg('vc.empty.title')}</h1>
          </div>
          <div className="p-4 space-y-3">
            <p>{msg('vc.empty.description')}</p>
            <ActionCard
              icon={Map}
              color={color}
              title={msg('vc.empty.move.title')}
              description={msg('vc.empty.move.description')}
            />
            <ActionCard
              icon={Radio}
              color={color}
              title="Join a voice channel"
              description="Browse the voice channels below and join one to start talking."
            />
            <ActionCard
              icon={UserPlus}
              title={msg('vc.empty.invite.title')}
              color={color}
              description={msg('vc.empty.invite.description')}
            />
          </div>
        </DarkPanel>
      )}
      <ChannelList color={color} />
    </div>
  );
}

// Your own controls and every voice setting. The tab window shows this in the server pane.
function VoiceSide({ voiceState }) {
  if (voiceState.failedGeneric || voiceState.loading) return null;

  return (
    <>
      <div className="oa-strip">
        <h2 className="oa-pix">{msg('vc.title')}</h2>
      </div>
      <VoiceQuickSettings />
      <GeneralVoiceSettings />
      {voiceState.serverHasModeration ? (
        <div className="p-4">
          <ModerationWarning />
        </div>
      ) : null}
    </>
  );
}

const mapStateToProps = (state) => ({
  voiceState: state.voiceState,
  color: state.settings.accentColor,
});

const MemoizedVoicePage = memo(VoicePage);

export default connect(mapStateToProps)(MemoizedVoicePage);

export const VoicePageSide = connect(mapStateToProps)(VoiceSide);
