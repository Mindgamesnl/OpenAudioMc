import { WatchMediaPerformance } from '../media/utils/MediaLoadStopwatch';
import { audioSignal, releaseAudio, takeAudio } from '../../medialib/AudioPool';

export class PreloadedMedia {
  constructor(source, namespace, keepCopy = false, corsRequired = false) {
    this.source = source;
    this.keepCopy = keepCopy;
    this.namespace = namespace;
    this.failed = false;
    this.failHandlers = [];
    const soundElement = takeAudio(corsRequired);

    // catch errors
    soundElement.addEventListener('error', () => {
      this.failed = true;
      this.failHandlers.forEach((handler) => {
        handler();
      });
    }, { signal: audioSignal(soundElement) });

    WatchMediaPerformance(soundElement);
    soundElement.autoplay = false;

    if (corsRequired) {
      soundElement.crossOrigin = 'anonymous';
    }

    // Eager metadata: set preload to metadata, assign src, and allow the browser to fetch headers only
    soundElement.preload = 'metadata';
    soundElement.src = source;

    this.audio = soundElement;
  }

  onErr(f) {
    if (this.failed) {
      f();
    } else {
      this.failHandlers.push(f);
    }
  }

  preDelete() {
    releaseAudio(this.audio);
  }
}
