import React, { useEffect, useState } from 'react';

const INTRO_DURATION_MS = 1500;
const LOGO_SRC = '/whv-intro-logo.png';

export const LogoIntro: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Safety net in case animationend never fires (e.g. backgrounded tab).
    const timer = window.setTimeout(() => setVisible(false), INTRO_DURATION_MS + 150);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="logo-intro"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setVisible(false);
      }}
    >
      <div className="logo-intro__mark">
        <img
          src={LOGO_SRC}
          alt="White Horse Ventures logo: gold serif lettering reading White Horse, above the word Ventures flanked by thin gold rules"
          width={1728}
          height={576}
          decoding="async"
          fetchPriority="high"
          className="logo-intro__img"
        />
        <span
          className="logo-intro__sheen"
          style={{ WebkitMaskImage: `url(${LOGO_SRC})`, maskImage: `url(${LOGO_SRC})` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
