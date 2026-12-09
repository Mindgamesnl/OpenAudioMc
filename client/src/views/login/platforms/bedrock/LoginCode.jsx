import React from 'react';
import PropTypes from 'prop-types';
import { Check, Copy } from 'lucide-react';
import { ChecklistItem } from '../../../../components/checklist/ChecklistItem';
import { API_ENDPOINT } from '../../../../client/config/ApiEndpoints';

export class LoginCode extends React.Component {
  static propTypes = {
    onAccept: PropTypes.func.isRequired,
    onCopy: PropTypes.func.isRequired,
    copied: PropTypes.bool,
  };

  static defaultProps = {
    copied: false,
  };

  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      connected: false,
      errored: false,
      code: null,
      finished: false,
      errorContext: null,
    };
    this.websocket = null;
    this.onMessage = this.onMessage.bind(this);
  }

  componentDidMount() {
    this.websocket = new WebSocket(API_ENDPOINT.PREAUTH_WS);
    this.websocket.onopen = () => {
      this.setState({
        connected: true,
      });
    };

    let msgHandler = (event) => {
      if (event.data.startsWith('code:')) {
        const code = event.data.split(':')[1];
        this.setState({
          loading: false,
          code,
        });
      } else {
        this.setState({
          finished: true,
        });
        this.onMessage(event.data);
      }
    };

    msgHandler = msgHandler.bind(this);

    this.websocket.onmessage = msgHandler;

    const erOrClose = (error) => {
      let errorMessage = null;
      if (error && error.message) {
        errorMessage = error.message;
        // call window.onerror
        window.onerror(errorMessage, 'bedrock-auth-ws', 0, 0, error);
      }

      const newState = {
        loading: false,
        connected: false,
        code: null,
        errored: true,
      };

      if (errorMessage) {
        newState.errorContext = errorMessage;
      }

      this.setState(newState);
    };

    this.websocket.onerror = erOrClose;
    this.websocket.onclose = erOrClose;
  }

  componentWillUnmount() {
    try {
      this.websocket.close();
    } catch (e) {
      // ignore
    }
  }

  onMessage(event) {
    this.props.onAccept(event);
  }

  render() {
    const { copied, onCopy } = this.props;

    if (this.state.finished) {
      return (
        <ChecklistItem
          text="Connecting!"
          subtext="Please wait for the connection to complete"
          checked
        />
      );
    }

    // initial display
    if (this.state.code == null) {
      let text = 'Connecting...';
      let subtext = "We're getting a code for you";

      if (this.state.errored) {
        text = 'Error connecting';
        subtext = `Something went wrong, please try again later. Error: ${this.state.errorContext}`;
      }

      if (this.state.connected) {
        text = 'Connected!';
        subtext = 'Waiting for a code';
      }

      return (
        <ChecklistItem
          text={text}
          subtext={subtext}
          loading={this.state.loading}
          checked={!this.state.errored}
        />
      );
    }

    const command = `/audio ${this.state.code}`;

    return (
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          {this.state.code.split('').map((char, index) => (
            <div
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              className="oa-well oa-pix flex-1 h-16 flex items-center justify-center text-4xl"
            >
              {char}
            </div>
          ))}
        </div>

        <div className="oa-well flex items-center justify-between gap-3 pl-3">
          <code className="font-mono text-white">{command}</code>
          <button type="button" onClick={() => onCopy(this.state.code)} className="oa-btn oa-btn-small -m-0.5">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <p className="oa-small">Keep this tab open while you enter the code.</p>
      </div>
    );
  }
}
