import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { accentOr, onAccent } from './Panels';

const IMAGE_TYPES = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const PHONE = '(max-width: 959px)';

function backgroundOf(image) {
  if (image && IMAGE_TYPES.some((type) => image.toLowerCase().endsWith(type))) {
    return `url(${image})`;
  }
  return 'url(assets/clientbg.jpg)';
}

function useIsPhone() {
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const onChange = () => setIsPhone(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return isPhone;
}

// Every page uses this frame: the page on a card, cut diagonally into the server image.
// `side` replaces the logo with a tile of page controls. On a phone it goes above the page instead.
// `wide` drops the image side, for pages that need the whole card.
// `title` is a heading shown under the logo instead of the server name. A phone keeps the name.
function TicketShell({
  settings, side, title, tabs, footer, wide, children,
}) {
  const accent = accentOr(settings.accentColor);
  document.documentElement.style.setProperty('--oa-accent', accent);
  document.documentElement.style.setProperty('--oa-on-accent', onAccent(accent));

  const isPhone = useIsPhone();
  const sideTile = side && !isPhone && !wide;
  const name = <span className="oa-chip oa-pix">{settings.serverDisplayName || 'OpenAudioMc'}</span>;

  return (
    <div className="oa-shell" style={{ '--oa-image': backgroundOf(settings.backgroundImage) }}>
      <div className={`oa-card ${sideTile ? 'oa-card-side' : ''} ${wide ? 'oa-card-wide' : ''}`}>
        <div className="oa-card-image" role="img" aria-label="Server background" />
        <div className="oa-card-edge" />
        <div className="oa-page">
          {tabs ? (
            <div className="oa-tabs">
              {tabs}
              {sideTile ? name : null}
            </div>
          ) : null}
          <main className={`oa-content ${tabs ? '' : 'oa-centered'}`}>
            {side && isPhone ? <div className="oa-panel mb-6">{side}</div> : null}
            {children}
          </main>
          {footer}
        </div>
        <aside className="oa-aside">
          {sideTile ? (
            <div className="oa-tile">
              <div className="oa-tile-side">{side}</div>
            </div>
          ) : (
            <>
              {settings.logoImage ? (
                <div className="oa-tile">
                  <div className="oa-tile-logo"><img src={settings.logoImage} alt="" /></div>
                </div>
              ) : null}
              {title && !isPhone ? title : name}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

TicketShell.propTypes = {
  side: PropTypes.node,
  title: PropTypes.node,
  tabs: PropTypes.node,
  footer: PropTypes.node,
  wide: PropTypes.bool,
};

TicketShell.defaultProps = {
  side: null,
  title: null,
  tabs: null,
  footer: null,
  wide: false,
};

export default connect((state) => ({ settings: state.settings }))(TicketShell);
