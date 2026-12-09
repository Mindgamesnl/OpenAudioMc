import React from 'react';
import PropTypes from 'prop-types';
import { compareProdVersions } from '../../client/util/versioning';
import { getGlobalState } from '../../state/store';
import { VERSION } from '../../build';
import { Hero, accentOr } from './Panels';
import TicketShell from './TicketShell';

export class BaseSegmentedPage extends React.Component {
  // prop types
  static propTypes = {
    showVersion: PropTypes.bool,
    welcome: PropTypes.bool,
    noFooter: PropTypes.bool,
  };

  // default props
  static defaultProps = {
    showVersion: false,
    welcome: false,
    noFooter: false,
  };

  constructor(props) {
    super(props);
    this.state = {
      versionDiff: 'loading...',
    };
  }

  async componentDidMount() {
    try {
      if (!this.props.showVersion) return;
      const version = await compareProdVersions();
      this.setState({ versionDiff: version });
    } catch (e) {
      this.setState({
        versionDiff: {
          text: 'Failed to fetch version',
          outOfDate: false,
          color: 'text-red-500',
        },
      });
    }
  }

  render() {
    const { settings } = getGlobalState();
    const serverName = settings.serverDisplayName || 'OpenAudioMc';

    return (
      <TicketShell
        title={this.props.welcome ? <Hero text={`Welcome to ${serverName}`} name={serverName} /> : null}
        footer={!this.props.noFooter ? (
          <div className="oa-foot">
            <span>&copy; OpenAudioMc 2016-2026. All Rights Reserved.</span>
            <span className="flex gap-5">
              {this.props.showVersion ? (
                <a href="https://openaudiomc.net/docs/client_major_changelog">
                  <span className="font-mono">
                    Version
                    {' '}
                    {VERSION.revision}
                  </span>
                  <span className={`ml-2 ${this.state.versionDiff.color}`}>
                    (
                    {this.state.versionDiff.text}
                    )
                  </span>
                </a>
              ) : null}
              <a href="https://openaudiomc.net/">Website</a>
            </span>
          </div>
        ) : null}
      >
        {React.cloneElement(this.props.children, {
          accentColor: accentOr(settings.accentColor),
          serverDisplayName: settings.serverDisplayName,
          logoImage: settings.logoImage,
        })}
      </TicketShell>
    );
  }
}
