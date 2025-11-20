import React, { useMemo, useCallback, useContext } from 'react';
import List from 'devextreme-react/list';

import './UserMenuSection.scss';
import useLogout from '../../../hooks/useLogout';
import { UserContext } from '../../../hooks/UserContext';


export const UserMenuSection = ({ showAvatar, listRef }) => {
    const { user } = useContext(UserContext);
    const { logoutUser } = useLogout();

  const menuItems = useMemo(
    () => [
      {
        
      },
      {
        text: 'Гарах',
        icon: 'runner',
        onClick: logoutUser(user),
      },
    ],
    []
  );

  const listElementAttr = {
    class: 'user-info-list'
  };

  const onItemClick = useCallback(({ itemData }) => itemData?.onClick(), []);

  return (
    <>
      <div className='user-info'>
        { showAvatar && (
          <div className='image-container'>
            <div
              style={{
                backgroundImage: `url(${user?.avatarUrl})`,
              }}
              className='user-image'
            />
          </div>
        )}
        <div className='user-name'>{user?.name}</div>
      </div>
      <List ref={listRef} elementAttr={listElementAttr} onItemClick={onItemClick} items={menuItems} />
    </>
  );
};
