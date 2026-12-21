import { debugLog } from '../services/debugging/DebugService';

// iOS only lets an audio element play outside a tap when it was created or loaded during a tap.
// The pool holds elements made that way. An element keeps that permission when its src changes, so elements are reused.

const POOL_SIZE = 32;
const plain = [];
// Elements bound to a MediaElementAudioSourceNode. The binding is permanent and needs a CORS source.
const routed = [];
const unlocked = new WeakSet();
const sources = new WeakMap();
// One AbortController per element in use. Aborting it removes the listeners of the previous user.
const listeners = new WeakMap();

// Call this from a click handler
export function unlockAudioPool() {
  const missing = POOL_SIZE - plain.length;
  while (plain.length < POOL_SIZE) {
    const audio = new Audio();
    audio.load();
    unlocked.add(audio);
    plain.push(audio);
  }
  if (missing > 0) {
    const activation = navigator.userActivation ? navigator.userActivation.isActive : 'unknown';
    debugLog(`[pool] unlocked ${missing} elements, user activation: ${activation}`);
  }
}

export function takeAudio(cors = false) {
  let audio = cors ? routed.pop() : null;
  if (audio) {
    // Play through the audio context until a renderer takes over
    const node = sources.get(audio);
    node.connect(node.context.destination);
  } else {
    audio = plain.pop() || new Audio();
  }
  let origin = 'new, not unlocked';
  if (sources.has(audio)) origin = 'routed pool';
  else if (unlocked.has(audio)) origin = 'pool';
  debugLog(`[pool] take (${origin}), left: ${plain.length} plain, ${routed.length} routed`);
  listeners.set(audio, new AbortController());
  return audio;
}

// Pass this as the signal of addEventListener, the listener is then removed when the element is released
export function audioSignal(audio) {
  const listening = listeners.get(audio);
  return listening ? listening.signal : undefined;
}

// An element can only ever have one source node, so it's kept with the element
export function elementSource(audioCtx, audio) {
  let node = sources.get(audio);
  if (node) {
    node.disconnect();
  } else {
    node = audioCtx.createMediaElementSource(audio);
    sources.set(audio, node);
  }
  return node;
}

export function releaseAudio(audio) {
  const listening = listeners.get(audio);
  // Not in use, or already released by another holder
  if (!audio || !listening) return;
  listeners.delete(audio);
  listening.abort();
  const node = sources.get(audio);
  try {
    if (node) node.disconnect();
    audio.pause();
    audio.removeAttribute('crossorigin');
    audio.removeAttribute('stopwatchReady');
    audio.removeAttribute('stopwatchTime');
    audio.loop = false;
    audio.muted = false;
    audio.playbackRate = 1;
    audio.volume = 1;
    // Drop the source so the browser frees the connection and the buffer.
    // Removing the attribute doesn't raise the error an empty src does.
    audio.removeAttribute('src');
    audio.load();
  } catch (e) { /* ignore */
  }
  const pool = node ? routed : plain;
  const keep = unlocked.has(audio) && pool.length < POOL_SIZE;
  if (keep) pool.push(audio);
  debugLog(`[pool] release (${keep ? 'kept' : 'dropped'}), left: ${plain.length} plain, ${routed.length} routed`);
}
