import React from 'react';
import { connect } from 'react-redux';
import { setGlobalState } from '../../state/store';
import { msg } from '../../client/OpenAudioAppContainer';

// `children` sits on the right of the label, for the playing status
class AudioVolume extends React.Component {
  constructor(props) {
    super(props);
    this.onChange = this.onChange.bind(this);
  }

  onChange(e) {
    setGlobalState({ settings: { normalVolume: parseInt(e.target.value, 10) } });
  }

  render() {
    const { volume, children } = this.props;

    return (
      <label className="block" htmlFor="audioVolume">
        <span className="flex items-baseline justify-between gap-3 text-white font-bold text-lg">
          <span className="tabular-nums">
            {msg('home.audioControls')}
            {': '}
            {volume}
            %
          </span>
          {children}
        </span>
        <input
          id="audioVolume"
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={this.onChange}
          className="oa-range oa-range-big mt-1"
          style={{ '--pct': `${volume}%` }}
        />
      </label>
    );
  }
}

export default connect(mapStateToProps)(AudioVolume);

function mapStateToProps(state) {
  return {
    volume: state.settings.normalVolume,
  };
}
