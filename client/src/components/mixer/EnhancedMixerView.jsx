/* eslint-disable no-nested-ternary */
import React from 'react';
import { MediaManager } from '../../client/services/media/MediaManager';

export default class EnhancedMixerView extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      engineChannels: [],
      loop: -1,
    };
  }

  componentDidMount() {
    this.setState({
      loop: setInterval(() => {
        this.setState({
          engineChannels: MediaManager.engine ? Array.from(MediaManager.engine.channels.values()) : [],
        });
      }, 100), // Faster updates for better real-time feel
    });
  }

  componentWillUnmount() {
    clearInterval(this.state.loop);
  }

  render() {
    if (!this.state.engineChannels || this.state.engineChannels.length === 0) {
      return (
        <div className="oa-panel">
          <p className="oa-small p-3">No active engine channels</p>
        </div>
      );
    }
    return (
      <div className="space-y-3">
        {/* Medialib Engine Channels */}
        {this.state.engineChannels && this.state.engineChannels.length > 0 ? (
          <div className="oa-panel">
            <div className="oa-strip oa-strip-s">
              <h3 className="oa-pix">Engine channels</h3>
              <span>{this.state.engineChannels.length}</span>
            </div>
            <div className="grid gap-3 p-3">
              {this.state.engineChannels.map((ch, idx) => {
                const tracks = Array.from(ch.tracks.values());
                const tags = ch.tagSet ? Array.from(ch.tagSet.values ? ch.tagSet.values() : ch.tagSet) : [];
                return (
                  <div key={idx} className="oa-well p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2.5 h-2.5 ${ch._isDestroying ? 'bg-red-400' : 'bg-green-400'}`} />
                        <div className="text-white font-medium">{ch.id}</div>
                        {tags && tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {tags.map((t) => (
                              <span key={`${ch.id}-tag-${t}`} className="oa-kbd">
                                {t}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3 text-xs oa-muted">
                        <span>
                          Tracks:
                          {' '}
                          <span className="font-mono text-white">{tracks.length}</span>
                        </span>
                        <span>
                          Ch Vol:
                          {' '}
                          <span className="font-mono text-white">
                            {Math.round(ch.baseVolumePct ?? 0)}
                            %
                          </span>
                          <span className="font-mono text-white ml-1">
                            →
                            {Math.round(ch.currentVolumePct ?? 0)}
                            %
                          </span>
                        </span>
                        {ch._pendingRemoveFinalizer ? (
                          <span className="text-red-300">pending-destroy</span>
                        ) : null}
                      </div>
                    </div>
                    {tracks.map((t, tIdx) => (
                      <div key={tIdx} className="mt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs oa-muted">
                        <div className="space-y-1">
                          <div>
                            <span className="oa-muted">Track:</span>
                            {' '}
                            <span className="font-mono text-white">{t.id}</span>
                          </div>
                          <div>
                            <span className="oa-muted">State:</span>
                            {' '}
                            <span className={`font-mono ${t.state === 'playing' ? 'text-green-300' : t.state === 'destroyed' ? 'oa-muted' : 'text-yellow-300'}`}>{t.state}</span>
                          </div>
                          <div>
                            <span className="oa-muted">Epoch:</span>
                            {' '}
                            <span className="font-mono text-white">{t.epoch ?? 0}</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div>
                            <span className="oa-muted">Vol:</span>
                            {' '}
                            <span className="font-mono text-white">
                              {Math.round((t.volume || 0) * 100)}
                              %
                            </span>
                          </div>
                          <div>
                            <span className="oa-muted">Speed:</span>
                            {' '}
                            <span className="font-mono text-white">
                              {t.speedPct || 100}
                              %
                            </span>
                          </div>
                          <div>
                            <span className="oa-muted">Loop:</span>
                            {' '}
                            <span className={`font-mono ${t.loop ? 'text-green-300' : 'oa-muted'}`}>{t.loop ? 'YES' : 'NO'}</span>
                          </div>
                        </div>

                        {t.audio ? (
                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <span className="oa-muted">Pos:</span>
                              <span className="font-mono text-white">
                                {Number.isFinite(t.audio.currentTime) ? t.audio.currentTime.toFixed(2) : '0.00'}
                                {' '}
                                /
                                {' '}
                                {Number.isFinite(t.audio.duration) ? t.audio.duration.toFixed(2) : '0.00'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="oa-muted">Ready:</span>
                              <span className="font-mono text-white">{t.audio.readyState}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="oa-muted">Network:</span>
                              <span className="font-mono text-white">{t.audio.networkState}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="oa-muted">Buffered Ranges:</span>
                              <span className="font-mono text-white">{t.audio.buffered?.length || 0}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="oa-muted">Muted:</span>
                              <span className={`font-mono ${t.audio.muted ? 'text-red-300' : 'text-green-300'}`}>{t.audio.muted ? 'YES' : 'NO'}</span>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    );
  }
}
