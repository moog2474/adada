import { useState, useEffect, useCallback } from 'react';
// import LoadPanel from 'devextreme-react/load-panel';
import LoadPanelComponent from '../components/LoadPanelComponent';


export const withLoadPanel = (WrappedComponent) => {
  return ({ panelProps, loading, hasData, ...props }) => {
    if(!hasData) {
      return <LoadPanelComponent visible={loading} {...panelProps} />;
    } else {
      return (
        <>
          {loading && <LoadPanelComponent visible={loading} {...panelProps} />}
          <WrappedComponent {...(props)} />
        </>
      );
    }
  };
};

export const useScreenSize = () => {
  const [screenSize, setScreenSize] = useState(getScreenSize());

  const onSizeChanged = useCallback(() => {
    setScreenSize(getScreenSize());
  }, []);

  useEffect(() => {
    subscribe(onSizeChanged);
    return () => {
      unsubscribe(onSizeChanged);
    };
  }, [onSizeChanged]);

  return screenSize;
};

export const useScreenSizeClass = () => {
  const screenSize = useScreenSize();

  if (screenSize.isLarge) return 'screen-large';
  if (screenSize.isMedium) return 'screen-medium';
  if (screenSize.isSmall) return 'screen-small';
  return 'screen-x-small';
};

// Handlers array
let handlers = [];

// Media queries
const xSmallMedia = window.matchMedia('(max-width: 575.98px)');
const smallMedia = window.matchMedia('(min-width: 576px) and (max-width: 991.98px)');
const mediumMedia = window.matchMedia('(min-width: 992px) and (max-width: 1199.98px)');
const largeMedia = window.matchMedia('(min-width: 1200px)');

[xSmallMedia, smallMedia, mediumMedia, largeMedia].forEach((media) => {
  media.addEventListener('change', (e) => {
    if (e.matches) {
      handlers.forEach((handler) => handler());
    }
  });
});

const subscribe = (handler) => handlers.push(handler);

const unsubscribe = (handler) => {
  handlers = handlers.filter((h) => h !== handler);
};

function getScreenSize() {
  return {
    isXSmall: xSmallMedia.matches,
    isSmall: smallMedia.matches,
    isMedium: mediumMedia.matches,
    isLarge: largeMedia.matches,
  };
}

export function getSizeQualifier(width) {
  if (width <= 420) return 'xs';
  if (width <= 992) return 'sm';
  if (width < 1200) return 'md';
  return 'lg';
}
