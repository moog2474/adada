import React, { useCallback, useContext } from 'react';
import Button from 'devextreme-react/button';
import { ThemeContext } from '../../../theme/theme';
import { BsInfoCircle } from "react-icons/bs";
export const Information = () => {
  const themeContext = useContext(ThemeContext);

  const onButtonClick = useCallback(() => {
    // themeContext?.switchTheme();
    console.log('clicked');
    
  }, []);

  return <div>
    <Button
      className='theme-button'
      stylingMode='text'
      render={()=> <BsInfoCircle size={20}/>}
      icon='fa-solid fa-circle-info'
      onClick={onButtonClick} />
  </div>;
};
