import React from 'react';
import PropTypes from 'prop-types';
import {
  Check, HeadphonesIcon, Mic, Volume2,
} from 'lucide-react';
import { connect } from 'react-redux';
import { setGlobalState } from '../../state/store';
import { msg } from '../../client/OpenAudioAppContainer';
import { BaseSegmentedPage } from '../layout/BaseSegmentedPage';
import {
  AccentButton, ActionCard, DarkPanel, Hero, accentOr,
} from '../layout/Panels';

function ClickPromptContent({ currentUser, voiceState, accentColor }) {
  const welcomeWithName = msg('home.confirmLoginBody').replace('%name', currentUser.userName);
  const features = [
    msg('home.onboarding.features.one'),
    msg('home.onboarding.features.two'),
    msg('home.onboarding.features.three'),
  ];

  return (
    <div className="flex flex-col gap-5 max-w-[520px]">
      <Hero text={`Welcome back, ${currentUser.userName}`} name={currentUser.userName} />
      <div className="flex items-center gap-3">
        <img
          src={`https://visage.surgeplay.com/bust/512/${currentUser?.uuid}`}
          alt="Your avatar"
          className="oa-avatar w-12 h-12 object-contain"
        />
        <div className="oa-muted min-w-0" dangerouslySetInnerHTML={{ __html: welcomeWithName }} />
      </div>

      <DarkPanel>
        <div className="oa-strip">
          <h2 className="oa-pix">{msg('home.onboarding.title')}</h2>
        </div>
        <div className="p-4 space-y-3">
          <p className="oa-muted text-sm">{msg('home.onboarding.description')}</p>

          <ActionCard
            icon={HeadphonesIcon}
            color={accentColor}
            title={msg('home.onboarding.audioonly.title')}
            description={msg('home.onboarding.audioonly.description')}
          >
            <AccentButton
              color={accentColor}
              onClick={() => setGlobalState({ voiceState: { autoJoinVoiceChat: false } })}
            >
              <Volume2 size={16} />
              {msg('home.confirmLoginButton')}
            </AccentButton>
          </ActionCard>

          {voiceState?.serverHasVoiceChat ? (
            <ActionCard
              icon={Mic}
              color={accentColor}
              title={msg('home.onboarding.withvoice.title')}
              description={msg('home.onboarding.withvoice.description')}
            >
              <AccentButton
                color="light"
                onClick={() => setGlobalState({ voiceState: { autoJoinVoiceChat: true } })}
              >
                <Mic size={16} />
                {msg('home.confirmLoginWithVoicechat')}
              </AccentButton>
            </ActionCard>
          ) : null}
        </div>

        <div className="p-4" style={{ borderTop: '2px solid var(--oa-ink)' }}>
          <h3 className="oa-row-title mb-2">{msg('home.onboarding.features.title')}</h3>
          <ul className="space-y-1">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <Check size={16} className="flex-shrink-0 mt-0.5" />
                <p className="oa-muted text-sm">{feature}</p>
              </li>
            ))}
          </ul>
        </div>
      </DarkPanel>
    </div>
  );
}

ClickPromptContent.propTypes = {
  currentUser: PropTypes.shape({
    userName: PropTypes.string,
    uuid: PropTypes.string,
  }).isRequired,
  voiceState: PropTypes.shape({
    serverHasVoiceChat: PropTypes.bool,
  }),
  accentColor: PropTypes.string.isRequired,
};

ClickPromptContent.defaultProps = {
  voiceState: null,
};

function StyledClickPrompt({ currentUser, voiceState, accentColor }) {
  return (
    <BaseSegmentedPage showVersion>
      <ClickPromptContent currentUser={currentUser} voiceState={voiceState} accentColor={accentColor} />
    </BaseSegmentedPage>
  );
}

StyledClickPrompt.propTypes = ClickPromptContent.propTypes;
StyledClickPrompt.defaultProps = ClickPromptContent.defaultProps;

function mapStateToProps(state) {
  return {
    voiceState: state.voiceState,
    currentUser: state.currentUser,
    accentColor: accentOr(state.settings.accentColor),
  };
}

export default connect(mapStateToProps)(StyledClickPrompt);
