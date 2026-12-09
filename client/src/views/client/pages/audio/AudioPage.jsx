import React from 'react';
import { connect } from 'react-redux';
import { VcOnboarding } from '../../../../components/onboarding/VcOnboarding';
import AudioVolume from '../../../../components/audio/AudioVolume';
import SoundCloudPlayer from '../../../../components/soundcloud/SoundCloudPlayer';
import { UnsupportedBanner } from '../../../../components/voice/UnsupportedBanner';
import { msg } from '../../../../client/OpenAudioAppContainer';
import { Hero, TRANSLATED_HTML } from '../../../../components/layout/Panels';

function AudioHome(props) {
  const { currentUser, voiceState } = props;

  let voiceSection = null;
  if (voiceState.enabled && !props.browserSupportsVoiceChat) {
    voiceSection = <UnsupportedBanner>{msg('vc.notCompatible')}</UnsupportedBanner>;
  } else if (voiceState.enabled && !props.clientSupportsVoiceChat) {
    voiceSection = <UnsupportedBanner>{msg('vc.badClient')}</UnsupportedBanner>;
  } else if (voiceState.enabled && !voiceState.ready) {
    voiceSection = <VcOnboarding />;
  }

  return (
    <div className="w-full max-w-[520px] flex flex-col gap-5">
      <Hero text={msg('home.welcome')} name={currentUser?.userName} />

      <div>
        <p className="text-white font-bold">{msg('home.subtitle')}</p>
        <p
          className={`oa-muted mt-1 ${TRANSLATED_HTML}`}
          dangerouslySetInnerHTML={{ __html: msg('home.volumeContext') }}
        />
      </div>

      <AudioVolume>
        {props.hasPlayingMedia ? (
          <span className="flex items-center gap-2 text-[13px]">
            <span className="oa-status" />
            {msg('home.playing')}
          </span>
        ) : null}
      </AudioVolume>

      {voiceSection ? <div className="oa-panel p-4">{voiceSection}</div> : null}

      <SoundCloudPlayer />
    </div>
  );
}

export default connect(mapStateToProps)(AudioHome);

function mapStateToProps(state) {
  return {
    browserSupportsVoiceChat: state.browserSupportsVoiceChat,
    voiceState: state.voiceState,
    clientSupportsVoiceChat: state.clientSupportsVoiceChat,
    volume: state.settings.normalVolume,
    hasPlayingMedia: state.hasPlayingMedia,
    currentUser: state.currentUser,
  };
}
