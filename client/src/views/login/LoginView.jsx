/* eslint-disable */
import React from 'react';
import PropTypes from "prop-types";
import {FadeToCtx} from '../../components/contexts';
import {BedrockAuthFlow} from './platforms/bedrock/BedrockAuthFlow';
import {BaseSegmentedPage} from "../../components/layout/BaseSegmentedPage.jsx";
import {AccentButton} from "../../components/layout/Panels.jsx";

import './login.css';

// Minecraft draws chat text with a hard shadow at a quarter of the brightness
const MC_CHAT_TEXT = { color: '#FFFFFF', textShadow: '2px 2px 0 #3F3F3F' };

class LoginPageContent extends React.Component {
  static contextType = FadeToCtx;

  static propTypes = {
    serverDisplayName: PropTypes.string,
    logoImage: PropTypes.string,
    accentColor: PropTypes.string,
  }

  constructor(props) {
    super(props);
    this.state = {
      token: '',
      showToken: false,
    };

    this.startBedrock = this.startBedrock.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  onSubmit(e) {
    if (e) e.preventDefault();
    let name = this.state.token;

    if (name.indexOf('#') !== -1) {
      name = name.split('#')[1];
    }

    if (name.length > 3) {
      window.location = `#${name}`;
      window.location.reload();
    }
  }

  startBedrock() {
    this.context.fadeToComponent(<BedrockAuthFlow/>);
  }

  render() {
    const { showToken } = this.state;
    const { accentColor } = this.props;

    return (
      <div className="flex flex-col gap-5 max-w-[520px]">
        <div>
          <h1 className="oa-pix text-3xl">Connect your audio</h1>
          <p className="oa-muted mt-2">Hear this server's music, sound effects and voice chat in your browser.</p>
        </div>

        <div className="oa-panel">
          <div className="p-4">
            <p>
              Type <span className="font-mono text-white">/audio</span> in chat, then click the link that appears.
            </p>

            {/* Minecraft's chat input bar. The reply is left out because each server configures its own */}
            <div aria-hidden="true" className="oa-well mt-3 px-3 py-2 font-mono text-base">
              <span style={MC_CHAT_TEXT}>/audio</span>
              <span style={MC_CHAT_TEXT} className="mc-cursor">_</span>
            </div>
          </div>

          <div className="oa-row" style={{ borderTop: '2px solid var(--oa-ink)', borderBottom: '2px solid var(--oa-ink)' }}>
            <div>
              <h3 className="oa-row-title">Playing on Bedrock?</h3>
              <p className="oa-small">Get a code here, then enter it in the game.</p>
            </div>
            <AccentButton color={accentColor} onClick={this.startBedrock} className="!w-auto whitespace-nowrap">
              Get a code
            </AccentButton>
          </div>

          <div className="p-4">
            {showToken ? (
              <form onSubmit={this.onSubmit}>
                <label htmlFor="token" className="oa-row-title block">Token</label>
                <p className="oa-small">Paste the token or pin you got from the server staff.</p>
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    id="token"
                    type="text"
                    autoFocus
                    autoComplete="off"
                    onInput={(e) => this.setState({ token: e.target.value })}
                    className="oa-field flex-1 min-w-0"
                  />
                  <button type="submit" className="oa-btn">Log in</button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => this.setState({ showToken: true })}
                className="text-sm underline underline-offset-4 hover:text-white"
              >
                Log in with a token instead
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default function LoginView(props) {
  return (
    <BaseSegmentedPage showVersion welcome>
      <LoginPageContent />
    </BaseSegmentedPage>
  );
}
