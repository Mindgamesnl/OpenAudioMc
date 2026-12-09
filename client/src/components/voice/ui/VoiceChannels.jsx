import React, { useState, useCallback, memo } from 'react';
import { Loader } from 'lucide-react';
import { connect } from 'react-redux';
import { SocketManager } from '../../../client/services/socket/SocketModule';
import * as PluginChannel from '../../../client/util/PluginChannel';
import { msg } from '../../../client/OpenAudioAppContainer';
import { accentOr } from '../../layout/Panels';

// Extracted socket communication to separate functions
const sendChannelAction = (action, channelName) => {
  SocketManager.send(PluginChannel.CHANNEL_UI, {
    action,
    target: channelName,
  });
};

// Memoized individual channel component
const ChannelCard = memo(({
  channel,
  isActive,
  color,
  onJoin,
  onLeave,
  hasActiveChannel,
  loadingChannel,
}) => {
  channel.firstMembers = Object.values(channel.firstMembers);
  const { name, firstMembers, otherMembers = 0 } = channel;
  const totalMembers = (firstMembers?.length || 0) + otherMembers;
  const isLoading = loadingChannel === name;
  const buttonDisabled = loadingChannel !== null;

  let joinLabel = msg('vc.channel.join');
  if (isLoading) joinLabel = msg('vc.channel.leaving');
  else if (!channel.joinable) joinLabel = msg('vc.channel.noPermissions');

  let members = msg('vc.channel.noMembersYet');
  if (otherMembers > 0) members = `+${otherMembers} ${msg('vc.channel.moreMembers')}`;
  else if (totalMembers > 0) members = firstMembers.map((member) => member.name).join(', ');

  return (
    <li className="oa-peer !min-h-[54px]" style={isActive ? { boxShadow: `inset 6px 0 0 ${color}`, paddingLeft: 16 } : {}}>
      <span className="flex-1 min-w-0">
        <span className="block truncate text-white font-bold">{name}</span>
        <span className="oa-small flex items-center gap-1">
          {firstMembers.map((member) => (
            <img
              key={member.uuid}
              src={`https://visage.surgeplay.com/face/64/${member.uuid}`}
              alt=""
              className="w-5 h-5 flex-shrink-0"
              style={{ imageRendering: 'pixelated' }}
            />
          ))}
          <span className="truncate">{members}</span>
        </span>
      </span>

      {isActive ? (
        <button
          type="button"
          onClick={() => onLeave(name)}
          disabled={buttonDisabled}
          className="oa-btn oa-btn-primary oa-btn-small"
        >
          {isLoading ? <Loader size={14} className="animate-spin" /> : null}
          {isLoading ? msg('vc.channel.joining') : msg('vc.channel.leave')}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onJoin(name)}
          disabled={hasActiveChannel || !channel.joinable || buttonDisabled}
          className="oa-btn oa-btn-small"
        >
          {isLoading ? <Loader size={14} className="animate-spin" /> : null}
          {joinLabel}
        </button>
      )}
    </li>
  );
});

function ChannelList({ channels, activeChannelId, color }) {
  const [loadingChannel, setLoadingChannel] = useState(null);
  const hasActiveChannel = activeChannelId != null;
  const channelArray = Object.values(channels);

  const handleJoinChannel = useCallback(async (channelName) => {
    setLoadingChannel(channelName);
    try {
      sendChannelAction('JOIN_CHANNEL', channelName);
      // eslint-disable-next-line no-promise-executor-return
      await new Promise((resolve) => setTimeout(resolve, 2500));
    } finally {
      setLoadingChannel(null);
    }
  }, []);

  const handleLeaveChannel = useCallback(async (channelName) => {
    setLoadingChannel(channelName);
    try {
      sendChannelAction('LEAVE_CHANNEL', channelName);
      // eslint-disable-next-line no-promise-executor-return
      await new Promise((resolve) => setTimeout(resolve, 2500));
    } finally {
      setLoadingChannel(null);
    }
  }, []);

  // do we not even have channels? then don't render
  if (Object.keys(channels).length === 0) {
    return null;
  }
  return (
    <div>
      <div className="oa-head">
        <h2 className="oa-pix" style={{ fontSize: 20 }}>{msg('vc.channel.title')}</h2>
        <span>
          {channelArray.length}
          {' '}
          {channelArray.length === 1 ? msg('vc.channel.single') : msg('vc.channel.multiple')}
        </span>
      </div>

      <ul className="mt-1">
        {channelArray.map((channel) => (
          <ChannelCard
            key={channel.name}
            channel={channel}
            isActive={activeChannelId === channel.name}
            color={color}
            onJoin={handleJoinChannel}
            onLeave={handleLeaveChannel}
            hasActiveChannel={hasActiveChannel}
            loadingChannel={loadingChannel}
          />
        ))}
      </ul>
      {hasActiveChannel ? <p className="oa-small mt-2">{msg('vc.channel.leaveCurrentFirst')}</p> : null}
    </div>
  );
}

const mapStateToProps = (state) => ({
  channels: state.voiceChannels.channels,
  activeChannelId: state.voiceChannels.activeChannelId,
  color: accentOr(state.settings.accentColor),
});

export default connect(mapStateToProps)(ChannelList);
