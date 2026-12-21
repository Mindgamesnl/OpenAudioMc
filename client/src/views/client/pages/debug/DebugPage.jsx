/* eslint-disable no-restricted-syntax, guard-for-in */
import React from 'react';
import { connect } from 'react-redux';
import CompactDebugPanel from '../../../../components/debugging/CompactDebugPanel';
import CompactSystemInfo from '../../../../components/debugging/CompactSystemInfo';
import CompactTransceiversPanel from '../../../../components/debugging/CompactTransceiversPanel';
import CompactSpatialPanel from '../../../../components/debugging/CompactSpatialPanel';
import CompactLogViewer from '../../../../components/debugging/CompactLogViewer';
import EnhancedMixerView from '../../../../components/mixer/EnhancedMixerView';
import {
  feedDebugValue,
  getDebugLog,
  getDebugValues,
  getLatestDebugValue,
} from '../../../../client/services/debugging/DebugService';
import { DebugStatistic } from '../../../../client/services/debugging/DebugStatistic';
import { WorldModule } from '../../../../client/services/world/WorldModule';
import { VoiceModule } from '../../../../client/services/voice/VoiceModule';

class DebugPage extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      radarTask: null,
      graphTask: null,
      debugColors: [
        '#EF4444', // red-500
        '#3B82F6', // blue-500
        '#10B981', // green-500
        '#F59E0B', // yellow-500
        '#8B5CF6', // purple-500
        '#EC4899', // pink-500
        '#06B6D4', // cyan-500
        '#84CC16', // lime-500
        '#F97316', // orange-500
        '#6366F1', // indigo-500
      ],
      transceiverNames: [],
      playerLocation: {
        x: 0,
        y: 0,
        z: 0,
      },
      speakers: [],
      peers: [],
      panels: [],
    };
  }

  componentDidMount() {
    this.setState({
      radarTask: setInterval(() => {
        if (this.props.voiceState.peersHidden) return;
        if (WorldModule.player) {
          this.setState({
            playerLocation: {
              x: WorldModule.player.location.x,
              y: WorldModule.player.location.y,
              z: WorldModule.player.location.z,
              yaw: WorldModule.player.yaw,
            },
            transceiverNames: VoiceModule.peerManager.getChannelNames(),
            peers: VoiceModule.getPeerLocations(),
            speakers: WorldModule.getSpeakerLocations(),
          });
        }
      }, 100), // Faster updates for better responsiveness
      graphTask: setInterval(() => {
        // Track memory usage if available
        if (performance.memory?.usedJSHeapSize) {
          const memoryUsageMB = (performance.memory.usedJSHeapSize / 1024 / 1024);
          feedDebugValue(DebugStatistic.MEMORY_USAGE_MB, parseFloat(memoryUsageMB.toFixed(1)));
        }

        const panels = [];
        let values = getDebugValues();

        // Sort values by name
        const keys = Object.keys(values);
        keys.sort();
        const sortedValues = {};
        for (const key of keys) {
          sortedValues[key] = values[key];
        }
        values = sortedValues;

        let ci = 0;
        for (const debugValueName in values) {
          const stat = values[debugValueName];
          let latest = getLatestDebugValue(stat);
          if (latest == null) latest = 0;

          panels.push(
            <CompactDebugPanel
              key={debugValueName}
              title={debugValueName}
              color={this.state.debugColors[ci]}
              data={stat.values}
            />,
          );

          if (!stat.advancesItself) {
            feedDebugValue(stat, latest); // advance time
          }
          ci++;
          if (ci >= this.state.debugColors.length) ci = 0;
        }

        this.setState({
          panels,
        });
      }, 250), // Slightly faster updates for metrics
    });
  }

  componentWillUnmount() {
    clearInterval(this.state.radarTask);
    clearInterval(this.state.graphTask);
  }

  render() {
    const log = getDebugLog();

    return (
      <div className="flex flex-col gap-5">
        <div className="oa-head">
          <h1 className="oa-pix">Debug console</h1>
          <span>
            Press
            {' '}
            <kbd className="oa-kbd">d</kbd>
            {' '}
            or tap the version number 5 times to close
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <CompactSystemInfo />
          <CompactTransceiversPanel transceiverNames={this.state.transceiverNames} />
          <div className="md:col-span-2">
            <CompactSpatialPanel
              playerLocation={this.state.playerLocation}
              peers={this.state.peers}
              speakers={this.state.speakers}
            />
          </div>
        </div>

        {this.state.panels.length > 0 && (
          <div>
            <div className="oa-head mb-2">
              <h2 className="oa-pix" style={{ fontSize: 20 }}>Performance metrics</h2>
              <span>
                {this.state.panels.length}
                {' '}
                active
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {this.state.panels}
            </div>
          </div>
        )}

        <div>
          <div className="oa-head mb-2">
            <h2 className="oa-pix" style={{ fontSize: 20 }}>Audio mixer</h2>
          </div>
          <EnhancedMixerView />
        </div>

        <CompactLogViewer log={log} />
      </div>
    );
  }
}

export default connect(mapStateToProps)(DebugPage);

function mapStateToProps(state) {
  return {
    voiceState: state.voiceState,
  };
}
