import './FormPopup.scss';
import React, { useCallback, useRef } from 'react';

import { Popup, ToolbarItem } from 'devextreme-react/popup';
import { ValidationGroup } from 'devextreme-react/validation-group';
import { useScreenSize } from '../../../util/media-query';
import { Button, ScrollView } from 'devextreme-react';

export const FormPopup = ({ title, visible, width = 500, height = 'auto', onSave, setVisible, wrapperAttr = { class: '' }, children }) => {
  const { isXSmall } = useScreenSize();
  const validationGroup = useRef(null);

  const close = () => {
    validationGroup.current?.instance.reset();
    setVisible(false);
  };

  const onCancelClick = useCallback(() => {
    close();
  }, [close, validationGroup]);

  const onSaveClick = () => {
    if (!validationGroup.current?.instance.validate().isValid) return;
    onSave && onSave();
    close();
  };

  return (
    <Popup
      title={title}
      visible={visible}
      fullScreen={isXSmall}
      width={width}
      wrapperAttr={{ ...wrapperAttr, class: `${wrapperAttr?.class} form-popup` }}
      height={height}
      dragEnabled={false}
      onVisibleChange={setVisible}
    >
      <ScrollView height={'100%'} showScrollbar='always'>
        <ValidationGroup ref={validationGroup}>
          {children}
        </ValidationGroup>
      </ScrollView>
        <ToolbarItem
          toolbar='bottom'
          location='center'
        >
          <div className={`form-popup-buttons-container ${width <= 360 ? 'flex-buttons' : ''}`}>
            <Button
              text='Цуцлах'
              stylingMode='contained'
              onClick={onCancelClick}
            />
            <Button
              text='Хадгалах'
              stylingMode='contained'
              className='addBtn'
              onClick={onSaveClick}
            />
          </div>
        </ToolbarItem>
    </Popup>
  );
};
