import React from 'react';
import './UserAvatar.scss';

export const UserAvatar = ({ owner }) => (
  <div className='circler'>
    {owner
      .split(' ')
      .map((name) => name[2])
      .join('')}
  </div>
);
