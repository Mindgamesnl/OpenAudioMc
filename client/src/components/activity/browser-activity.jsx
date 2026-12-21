import React, { Component, createRef } from 'react';
import { webm, mp4 } from './media';
import { debugLog } from '../../client/services/debugging/DebugService';

// The video has an audio track. On iOS, starting a video with sound pauses all other audio on the page.
// So the video is only the fallback for browsers without the Screen Wake Lock API.
const hasWakeLock = 'wakeLock' in navigator;

class NoSleepComponent extends Component {
  constructor(props) {
    super(props);
    this.state = { enabled: false, task: null };
    this.videoRef = createRef();

    this.onPageClick = this.onPageClick.bind(this);
    this.requestWakeLock = this.requestWakeLock.bind(this);
    this.wakeLock = null;
  }

  componentDidMount() {
    // listen for clicks
    document.addEventListener('click', this.onPageClick);
    // The browser releases the wake lock when the page is hidden
    document.addEventListener('visibilitychange', this.requestWakeLock);

    // go to start on video end
    this.videoRef.current.addEventListener('ended', () => {
      this.videoRef.current.currentTime = 2;
      this.videoRef.current.play();
    });

    this.setState({
      task: setInterval(() => {
        // jump to random time in video
        if (this.state.enabled && this.videoRef.current) {
          let newTime = Math.random() * this.videoRef.current.duration;
          // make sure newTime is fafe (no nonfinite numbers)
          // eslint-disable-next-line no-restricted-globals
          if (newTime === Infinity || newTime === -Infinity || isNaN(newTime)) {
            newTime = 0;
          }
          this.videoRef.current.currentTime = newTime;
        }
      }, 800),
    });
  }

  componentWillUnmount() {
    // stop listening for clicks
    document.removeEventListener('click', this.onPageClick);
    document.removeEventListener('visibilitychange', this.requestWakeLock);
    clearInterval(this.state.task);
  }

  onPageClick() {
    if (hasWakeLock) {
      this.wantsWakeLock = true;
      this.requestWakeLock();
    } else {
      this.setState({ enabled: true });
    }
  }

  async requestWakeLock() {
    if (!this.wantsWakeLock || document.visibilityState !== 'visible') return;
    if (this.wakeLock && !this.wakeLock.released) return;
    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
      debugLog('[wake lock] acquired');
    } catch (e) {
      debugLog(`[wake lock] failed, ${e.name}: ${e.message}`);
    }
  }

  render() {
    if (this.state.enabled) {
      this.videoRef.current.play();
    }

    return (
      <>
        {this.props.children}
        <div className="hidden">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video ref={this.videoRef} title="No Sleep" playsInline>
            <source src={webm} type="video/webm" />
            <source src={mp4} type="video/mp4" />
          </video>
        </div>
      </>
    );
  }
}

export default NoSleepComponent;
