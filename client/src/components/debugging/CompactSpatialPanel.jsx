import React from 'react';
import { Radar } from '../graph/Radar';

export default function CompactSpatialPanel({ playerLocation, peers, speakers }) {
  return (
    <div className="oa-panel">
      <div className="oa-strip oa-strip-s">
        <h3 className="oa-pix">Spatial</h3>
        <span>{`${peers.length} players, ${speakers.length} speakers`}</span>
      </div>
      <div className="p-3">
        {/* Compact Radar */}
        <div className="mb-3" style={{ height: '120px' }}>
          <Radar
            player={playerLocation}
            entities={peers}
            speakers={speakers}
          />
        </div>

        {/* Compact Position Info */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="oa-muted">X:</span>
              <span className="text-white font-mono">{playerLocation.x.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="oa-muted">Y:</span>
              <span className="text-white font-mono">{playerLocation.y.toFixed(1)}</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="oa-muted">Z:</span>
              <span className="text-white font-mono">{playerLocation.z.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="oa-muted">Yaw:</span>
              <span className="text-white font-mono">
                {playerLocation.yaw ? `${playerLocation.yaw.toFixed(0)}°` : '--'}
              </span>
            </div>
          </div>
        </div>

        {peers.length === 0 && (
          <p className="oa-small mt-2">No players in range</p>
        )}
      </div>
    </div>
  );
}
