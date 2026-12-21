// Legacy Mixer removed; medialib is the single source of truth
import { getGlobalState, store } from '../../../state/store';
import { SocketManager } from '../socket/SocketModule';
import * as PluginChannel from '../../util/PluginChannel';
import { debugLog } from '../debugging/DebugService';
import { MediaEngine } from '../../medialib/MediaEngine';
import { MediaTrack } from '../../medialib/MediaTrack';

export const MediaManager = new class IMediaManager {
  constructor() {
    this.sounds = {};
    this.startSound = null;
    this.engine = new MediaEngine();

    let lastVolume = 0;
    store.subscribe(() => {
      if (store.getState().settings.normalVolume === null) return;
      if (lastVolume !== store.getState().settings.normalVolume) {
        lastVolume = store.getState().settings.normalVolume;
        this.setMasterVolume(lastVolume);
      }
    });

    this.postBoot = this.postBoot.bind(this);
    // Safari can drop the media session data when it's set before a sound plays, so set it again for every sound
    MediaTrack.onPlayStarted = () => this.setupMediaSession();
    this.startVolumeMonitor();
  }

  startVolumeMonitor() {
    let oldVolume = -1;
    setInterval(() => {
      const currentVolume = getGlobalState().settings.normalVolume;
      if (oldVolume !== currentVolume) {
        oldVolume = currentVolume;
        SocketManager.send(PluginChannel.VOLUME_CHANGED, {
          volume: currentVolume,
        });
      }
    }, 1000);
  }

  async setupAmbianceSound(source) {
    // dont do anything if its empty or whatever
    if (source === '' || source == null) return;
    // Register an engine channel for ambiance for deterministic control
    try {
      const chId = 'ambiance-from-account';
      const engineChannel = this.engine.ensureChannel(chId, 0);
      engineChannel.setTag('AMBIANCE');
      const preloaded = await (await import('../preloading/AudioPreloader')).AudioPreloader.getResource(source, false);
      const track = new MediaTrack({
        id: `${chId}::0`, source, audio: preloaded, loop: true,
      });
      engineChannel.addTrack(track);
      engineChannel.setChannelVolumePct(0); // start muted, engine tick will fade based on activity
      // play and loop
      track.play();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Failed to setup medialib ambiance track', e);
    }
  }

  // What iOS and other systems show on the lock screen and in their media controls
  setupMediaSession() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') {
      debugLog('[media session] not supported');
      return;
    }
    const { serverDisplayName, logoImage } = getGlobalState().settings;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: serverDisplayName || 'OpenAudioMc',
        artist: 'OpenAudioMc',
        artwork: logoImage ? [{ src: logoImage }] : [],
      });
    } catch (e) {
      debugLog(`[media session] metadata failed, ${e.name}: ${e.message}`);
    }
    // The server decides what plays and where it is in the track, so the system controls must not pause, seek or skip
    const set = [];
    ['play', 'pause', 'stop', 'seekto', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack'].forEach((action) => {
      try {
        navigator.mediaSession.setActionHandler(action, () => {
          debugLog(`[media session] ignored ${action}`);
          navigator.mediaSession.playbackState = 'playing';
        });
        set.push(action);
      } catch (e) { /* this browser doesn't know the action */
      }
    });
    navigator.mediaSession.playbackState = 'playing';
    // An endless duration makes the system show a live stream, without a scrub bar
    try {
      navigator.mediaSession.setPositionState({ duration: Infinity, playbackRate: 1, position: 0 });
    } catch (e) {
      debugLog(`[media session] position state failed, ${e.name}: ${e.message}`);
    }
    if (!this.mediaSessionLogged) {
      this.mediaSessionLogged = true;
      debugLog(`[media session] title ${navigator.mediaSession.metadata && navigator.mediaSession.metadata.title}, handlers: ${set.join(' ')}`);
    }
  }

  async postBoot() {
    this.setupMediaSession();
    if (this.startSound != null) {
      try {
        const engineChannel = this.engine.ensureChannel('startsound', 100);
        const preloaded = await (await import('../preloading/AudioPreloader')).AudioPreloader.getResource(this.startSound, false);
        const track = new MediaTrack({
          id: 'startsound::0', source: this.startSound, audio: preloaded, loop: false,
        });
        engineChannel.addTrack(track);
        track.play();
      } catch (e) { /* ignore */
      }
    }

    if (this.ambianceSound !== '') {
      await this.setupAmbianceSound(this.ambianceSound);
    }
  }

  destroySounds(soundId, all, instantly, transition, atTheEnd = () => {
  }) {
    debugLog('Destroying sounds', soundId, all, instantly, transition);
    const matched = this.engine.destroySounds({
      soundId, all, instantly, fadeTimeMs: transition,
    });
    if (soundId && typeof atTheEnd === 'function') {
      if (instantly) {
        atTheEnd();
      } else {
        this.engine.whenFinished(soundId, atTheEnd);
      }
    }
    return matched;
  }

  setMasterVolume(optionalNewVolume = null) {
    // Update all engine channels to reflect the new master volume
    if (this.engine && this.engine.bumpVolumeChange) this.engine.bumpVolumeChange(optionalNewVolume);
  }
}();
