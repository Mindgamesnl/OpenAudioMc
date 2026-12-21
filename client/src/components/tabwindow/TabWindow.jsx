/* eslint-disable max-classes-per-file */
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { showTextModal } from '../modal/InputModal';
import { getGlobalState, setGlobalState } from '../../state/store';
import ServerConnectionWarning from '../connectionwarning/ServerConnectionWarning';
import TicketShell from '../layout/TicketShell';
import { reportVital } from '../../client/util/vitalreporter';
import { VERSION } from '../../build';

// Five taps on the version number show or hide the debug tab, for devices without a keyboard
let versionTaps = 0;
const tapVersion = () => {
  versionTaps += 1;
  if (versionTaps % 5 === 0) setGlobalState({ debug: !getGlobalState().debug });
};

export const setTab = (tab) => {
  setGlobalState({
    currentTab: tab,
  });
};

class TabWindow extends Component {
  constructor(props) {
    super(props);
    this.openUpgradeDialog = this.openUpgradeDialog.bind(this);
  }

  openUpgradeDialog() {
    showTextModal(
      'Important platform update',
      "OpenAudioMc moved to a new platform which will entirely replace the old one. Please check our full changelog on Spigot and update at your earliest convenience. If you have any questions, please contact us on Discord. Support for the legacy 'Craftmend' platform will be dropped this summer.",
      '',
      "<a href='https://www.spigotmc.org/resources/openaudiomc-proximity-voice-chat-and-music-without-mods.30691/update?update=498012'>Visit changelog on Spigot</a>",
      '<i>this message is only applicable to server owners</i>',
    );
  }

  render() {
    let pages = React.Children.toArray(this.props.children).map((child) => ({
      name: child.props.name,
      content: child.props.content,
      side: child.props.side,
      wide: child.props.wide,
      hidden: child.props.hidden,
      buttonContent: child.props.buttonContent,
      subtext: child.props.subtext,
      colorWhenHasSubtext: child.props.colorWhenHasSubtext,
      transparentNavbar: child.props.transparentNavbar,
    }));

    pages = pages.filter((page) => !page.hidden);

    const hiddenNavbar = this.props.navbarDetails === false && pages.length === 1;

    let tabToRender = this.props.currentTab;

    // safety check, current tab should never be higher than the amount of tabs
    if (this.props.currentTab >= pages.length) {
      reportVital(`metrics:errorinfo:tabwindow currentTab is higher than the amount of tabs. Tab: ${this.props.currentTab}, pages: ${pages.length}`);
      tabToRender = 0;
    }

    return (
      <TicketShell
        side={pages[tabToRender].side}
        wide={pages[tabToRender].wide}
        tabs={hiddenNavbar ? null : (
          <div role="tablist" className="oa-tablist">
            {pages.map((page, index) => (
              <button
                key={page.name}
                type="button"
                role="tab"
                aria-selected={tabToRender === index}
                className="oa-tab"
                onClick={() => setTab(index)}
              >
                {page.buttonContent}
                {page.name}
                {page.subtext ? <small>{page.subtext}</small> : null}
              </button>
            ))}
          </div>
        )}
        footer={(
          <div className="oa-foot">
            {/* The license check looks for this element. Keep the id, link and text as they are. */}
            <a id="notice" href="https://openaudiomc.net/">&copy; OpenAudioMc 2016-2026. All Rights Reserved.</a>
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
            <span className="font-mono" onClick={tapVersion}>
              Version
              {' '}
              {VERSION.revision}
            </span>
          </div>
        )}
      >
        <ServerConnectionWarning />
        {pages[tabToRender].content}
      </TicketShell>
    );
  }
}

export default connect(mapStateToProps)(TabWindow);

function mapStateToProps(state) {
  return {
    currentTab: state.currentTab,
    isPremium: state.isPremium,
    currentUser: state.currentUser,
    navbarDetails: state.navbarDetails,
    clickLock: state.clickLock,
    logoImage: state.settings.logoImage,
    accentColor: state.settings.accentColor,
  };
}

export class TabPage extends Component {
  render() {
    return this.props.children;
  }
}

TabPage.defaultProps = {
  hidden: false,
  side: null,
  wide: false,
  buttonContent: null,
  subtext: null,
  colorWhenHasSubtext: false,
  transparentNavbar: false,
};
