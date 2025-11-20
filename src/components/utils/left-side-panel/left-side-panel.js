import React, { useState } from 'react';
import Button from 'devextreme-react/button';
import { useScreenSize } from '../../../util/media-query';
import { ScrollView } from 'devextreme-react';
import './left-side-panel.scss';

export const LeftSidePanel = (props) => {
  const { children } = props;
  const { isXSmall, isSmall, isMedium, isLarge } = useScreenSize();
  const [isOpened, setIsOpened] = useState(isMedium || isLarge);
  const classes = `
    left-side-panel
    ${(isXSmall || isSmall) ? 'overlapping' : ''}
    ${(isOpened || isMedium || isLarge) ? 'open' : ''}
  `.trim();
  
  return (
    <div
      id='left-side-panel'
      className={classes}
    >
      <div className='side-panel-container'>
        {(isXSmall || isSmall) &&
          <div className='button-container'>
            <Button
              className='open-button'
              icon={isOpened ? 'hidepanel' : 'showpanel'}
              onClick={() => setIsOpened(!isOpened)}
            />
          </div>
        }
        <div className='side-panel-content-wrapper'>
          <ScrollView 
            height='calc(100vh - 80px)'>
            {children}
          </ScrollView>
        </div>
      </div>
    </div>
  );
};
