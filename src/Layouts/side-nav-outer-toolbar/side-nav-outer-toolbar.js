import React, { useState, useCallback, useEffect, useContext } from 'react';

import Drawer from 'devextreme-react/drawer';
import { Template } from 'devextreme-react/core/template';
import { useHistory } from 'react-router-dom';
import { AppHeader, SideNavigationMenu } from '../../components';
import { useScreenSize } from '../../util/media-query';
import { useMenuPatch } from '../../util/patches';

import './side-nav-outer-toolbar.scss';

const MenuOpenState = {
  Closed: 1,
  Opened: 2,
  TemporaryOpened: 3,
};

export const SideNavOuterToolbar = ({ user, children }) => {
  const navigate = useHistory();
  const { isXSmall, isLarge } = useScreenSize();
  const [patchCssClass, onMenuReady] = useMenuPatch();
  const [menuStatus, setMenuStatus] = useState(null);
  const [menus, setMenus] = useState([])
    useEffect(() => {
      if (!user) return;
      setMenus(user.menu);
    }, [user]);

  const getDefaultMenuOpenState = useCallback(
    () => (isLarge ? MenuOpenState.Opened : MenuOpenState.Closed),
    [isLarge]
  );

  const getMenuOpenState = useCallback(
    (status) => {
      if (status === null) {
        return getDefaultMenuOpenState();
      }
      return status;
    },
    [getDefaultMenuOpenState]
  );

  const getMenuStatus = useCallback(
    (status) => {
      return status === getDefaultMenuOpenState() ? null : status;
    },
    [getDefaultMenuOpenState]
  );

  const changeMenuStatus = useCallback(
    (reducerFn) => {
      setMenuStatus((prevMenuStatus) => {
        const result = reducerFn(getMenuOpenState(prevMenuStatus));
        return getMenuStatus(result ?? prevMenuStatus);
      });
    },
    [getMenuOpenState, getMenuStatus]
  );

  const toggleMenu = useCallback(
    ({ event }) => {
      changeMenuStatus((prevStatus) =>
        prevStatus === MenuOpenState.Closed
          ? MenuOpenState.Opened
          : MenuOpenState.Closed
      );
      event?.stopPropagation();
    },
    [changeMenuStatus]
  );

  const temporaryOpenMenu = useCallback(() => {
    changeMenuStatus((prevStatus) =>
      prevStatus === MenuOpenState.Closed
        ? MenuOpenState.TemporaryOpened
        : null
    );
  }, [changeMenuStatus]);

  const onOutsideClick = useCallback(() => {
    changeMenuStatus((prevStatus) =>
      prevStatus !== MenuOpenState.Closed && !isLarge
        ? MenuOpenState.Closed
        : null
    );
    return !isLarge;
  }, [isLarge, changeMenuStatus]);

  const onNavigationChanged = useCallback(
    ({ itemData: { path }, event, node }) => {
      if (
        getMenuOpenState(menuStatus) === MenuOpenState.Closed ||
        !path ||
        node?.selected
      ) {
        event?.preventDefault();
        return;
      }

      navigate.push(path);

      if (!isLarge || menuStatus === MenuOpenState.TemporaryOpened) {
        setMenuStatus(getMenuStatus(MenuOpenState.Closed));
        event?.stopPropagation();
      }
    },
    [navigate, menuStatus, isLarge]
  );

  useEffect(() => {
    changeMenuStatus(() => menuStatus);
  }, [isLarge]);

  return (
    <div className="side-nav-outer-toolbar">
      <AppHeader
        className="layout-header"
        menuToggleEnabled
        toggleMenu={toggleMenu}
        title='OpenGov систем'
      />

      <Drawer
        className={['drawer layout-body', patchCssClass].join(' ')}
        position="before"
        closeOnOutsideClick={onOutsideClick}
        openedStateMode={isLarge ? 'shrink' : 'overlap'}
        revealMode={isXSmall ? 'slide' : 'expand'}
        minSize={0}
        maxSize={300}
        shading={!isLarge}
        opened={getMenuOpenState(menuStatus) !== MenuOpenState.Closed}
        template="menu"
      >
        <div className="content">
          {React.Children.map(children, (item) => {
            return React.isValidElement(item) && item;
          })}
        </div>

        <Template name="menu">
          <SideNavigationMenu
            compactMode={getMenuOpenState(menuStatus) === MenuOpenState.Closed}
            selectedItemChanged={onNavigationChanged}
            openMenu={temporaryOpenMenu}
            menus={menus}
            onMenuReady={onMenuReady}
          />
        </Template>
      </Drawer>
    </div>
  );
};
