import { DropDownButton } from 'devextreme-react/drop-down-button';

import './CardMenu.scss';

export const CardMenu = ({ items, visible = false }) => {
  return (
    <DropDownButton
      className='overflow-menu'
      items={items}
      visible={visible}
      icon='overflow'
      stylingMode='text'
      showArrowIcon={false}
      dropDownOptions={{ width: 'auto' }}
    />
  );
};
