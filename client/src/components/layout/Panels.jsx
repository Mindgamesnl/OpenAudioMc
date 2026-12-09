import React from 'react';
import PropTypes from 'prop-types';

// Pages outside the client view render before the server sends its accent color
export const DEFAULT_ACCENT = '#e0923f';

export function accentOr(color) {
  return color || DEFAULT_ACCENT;
}

// Black or white, whichever has the higher WCAG contrast on the accent
export function onAccent(color) {
  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_ACCENT;
  const channel = (i) => {
    const c = parseInt(hex.substr(i, 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#0a0a0b';
}

// The page heading. `text` is a translated line; if it contains `name`, the name gets its own block.
export function Hero({ text, name }) {
  const at = name ? text.indexOf(name) : -1;
  if (at === -1) return <h1 className="oa-pix oa-hero">{text}</h1>;
  return (
    <h1 className="oa-pix oa-hero">
      <span className="oa-hero-lead">{text.slice(0, at)}</span>
      <br />
      <span className="oa-hero-name">{name}</span>
      {text.slice(at + name.length).replace(/^[!.]+$/, '')}
    </h1>
  );
}

Hero.propTypes = {
  text: PropTypes.string.isRequired,
  name: PropTypes.string,
};

Hero.defaultProps = {
  name: null,
};

// The color prop is kept for callers. Panels stay grey so any accent works.
// eslint-disable-next-line no-unused-vars
export function DarkPanel({ children, className, color }) {
  return <div className={`oa-panel ${className}`}>{children}</div>;
}

DarkPanel.propTypes = {
  className: PropTypes.string,
  color: PropTypes.string,
};

DarkPanel.defaultProps = {
  className: '',
  color: undefined,
};

export function IconBadge({
  // eslint-disable-next-line no-unused-vars
  icon: Icon, color, size, round, iconClassName,
}) {
  const box = size >= 32 ? 'w-16 h-16' : 'p-2';
  return (
    <div className={`oa-well ${box} flex-shrink-0 flex items-center justify-center`}>
      <Icon size={size} className={iconClassName} style={{ color: '#fff' }} />
    </div>
  );
}

IconBadge.propTypes = {
  icon: PropTypes.elementType.isRequired,
  color: PropTypes.string.isRequired,
  size: PropTypes.number,
  round: PropTypes.bool,
  iconClassName: PropTypes.string,
};

IconBadge.defaultProps = {
  size: 20,
  round: false,
  iconClassName: undefined,
};

export function ActionCard({
  icon, title, description, color, children,
}) {
  return (
    <div className="oa-well p-4">
      <div className="flex items-start gap-3">
        <IconBadge icon={icon} color={color} />
        <div className="flex-1 min-w-0">
          <h3 className="oa-row-title mb-1">{title}</h3>
          <p className="oa-muted text-sm">{description}</p>
          {children ? <div className="mt-3">{children}</div> : null}
        </div>
      </div>
    </div>
  );
}

ActionCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.node.isRequired,
  description: PropTypes.node,
  color: PropTypes.string.isRequired,
};

ActionCard.defaultProps = {
  description: null,
};

export function AccentButton({
  children, onClick, color, disabled, className,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`oa-btn ${color === 'light' ? 'oa-btn-light' : 'oa-btn-primary'} w-full ${className}`}
    >
      {children}
    </button>
  );
}

AccentButton.propTypes = {
  onClick: PropTypes.func,
  color: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};

AccentButton.defaultProps = {
  onClick: undefined,
  disabled: false,
  className: '',
};

// Translations put commands in <pre> tags, which would otherwise break onto their own line
export const TRANSLATED_HTML = '[&_pre]:inline [&_pre]:font-mono [&_pre]:text-white [&_pre]:bg-[#1a1b1d] '
  + '[&_pre]:px-1.5 [&_pre]:py-0.5 [&_pre]:whitespace-nowrap [&_b]:font-normal';
