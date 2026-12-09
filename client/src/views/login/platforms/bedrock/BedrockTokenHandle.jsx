import React from 'react';
import { BaseSegmentedPage } from '../../../../components/layout/BaseSegmentedPage';
import { LoginCode } from './LoginCode';
import { FadeToCtx, OAC } from '../../../../components/contexts';

class BedrockTokenHandleContent extends React.Component {
  static contextType = FadeToCtx;

  constructor(props) {
    super(props);
    this.state = {
      copied: false,
    };
    this.handleCode = this.handleCode.bind(this);
    this.copyCommand = this.copyCommand.bind(this);
  }

  handleCode(code) {
    // unlock
    OAC.attemptLoginWithTokenSet(JSON.parse(code))
      .then(() => {
        OAC.bootApp();
      })
      .catch(() => {
        this.context.fadeToComponent(null);
      });
  }

  copyCommand(code) {
    const command = `/audio ${code}`;
    navigator.clipboard.writeText(command)
      .then(() => {
        this.setState({ copied: true });
        setTimeout(() => this.setState({ copied: false }), 2000);
      })
      .catch(() => {
        // Could not copy text
      });
  }

  render() {
    const { copied } = this.state;

    return (
      <div className="flex flex-col gap-5 max-w-[520px]">
        <div>
          <h1 className="oa-pix text-3xl">Bedrock Edition</h1>
          <p className="oa-muted mt-2">Enter this code in the game. You&apos;ll connect as soon as you do.</p>
        </div>

        <div className="oa-panel">
          <div className="oa-strip">
            <h2 className="oa-pix">Step 2 of 2: your code</h2>
          </div>
          <div className="p-4">
            <LoginCode
              onAccept={this.handleCode}
              onCopy={this.copyCommand}
              copied={copied}
            />
          </div>
        </div>
      </div>
    );
  }
}

export function BedrockTokenHandle() {
  return (
    <BaseSegmentedPage showVersion welcome>
      <BedrockTokenHandleContent />
    </BaseSegmentedPage>
  );
}
