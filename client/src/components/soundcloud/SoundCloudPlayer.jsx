import React from 'react';
import { connect } from 'react-redux';
import { ExternalLink } from 'lucide-react';

function SoundCloudPlayer(props) {
  if (!props.soundcloud.visible) {
    return null;
  }

  return (
    <a
      href={props.soundcloud.link}
      className="flex items-center gap-3 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl p-3 mt-3 hover:border-white/25 transition-colors"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        className="w-12 h-12 rounded-lg object-cover bg-black/40"
        src={props.soundcloud.image}
        alt=""
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400">Now playing on SoundCloud</p>
        <p className="text-white text-sm font-medium truncate">{props.soundcloud.title}</p>
      </div>
      <ExternalLink size={16} className="text-gray-400 flex-shrink-0" />
    </a>
  );
}

export default connect(mapStateToProps)(SoundCloudPlayer);
function mapStateToProps(state) {
  return {
    soundcloud: state.soundcloud,
  };
}
