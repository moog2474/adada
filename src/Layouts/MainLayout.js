import React, { useState, useCallback, useEffect, useContext } from 'react';
import Drawer from 'devextreme-react/drawer';
import { Template } from 'devextreme-react/core/template';
import { useHistory } from 'react-router-dom';
import { AppHeader, SideNavigationMenu } from '../components';
import { useScreenSize } from '../util/media-query';
import { useMenuPatch } from '../util/patches';
import { UserContext } from '../hooks/UserContext';
import Chatbot from '../components/Chatbot/Chatbot';
import OGPopup from '../components/OGPopup/OGPopup';
import ChatbotIcon from '../components/Chatbot/bot-avatar.png';

import './side-nav-outer-toolbar.scss';

const MenuOpenState = {
  Closed: 1,
  Opened: 2,
  TemporaryOpened: 3,
};

export const SideNavOuterToolbar = ({ title, children }) => {
  const navigate = useHistory();
  const { isXSmall, isLarge } = useScreenSize();
  const { user } = useContext(UserContext);
  const [patchCssClass, onMenuReady] = useMenuPatch();
  const [menuStatus, setMenuStatus] = useState(null);
  const [menus, setMenus] = useState([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    setMenus(user.menu);
  }, [user]);

  const getDefaultMenuOpenState = useCallback(
    () => (isLarge ? MenuOpenState.Opened : MenuOpenState.Closed),
    [isLarge]
  );

  const getMenuOpenState = useCallback(
    (status) => (status === null ? getDefaultMenuOpenState() : status),
    [getDefaultMenuOpenState]
  );

  const getMenuStatus = useCallback(
    (status) => (status === getDefaultMenuOpenState() ? null : status),
    [getDefaultMenuOpenState]
  );

  const changeMenuStatus = useCallback(
    (reducerFn) => {
      setMenuStatus((prev) => {
        const result = reducerFn(getMenuOpenState(prev));
        return getMenuStatus(result ?? prev);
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
      prevStatus === MenuOpenState.Closed ? MenuOpenState.TemporaryOpened : null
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

  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);
console.log(user);

  return (
    <div className="side-nav-outer-toolbar">
      <AppHeader
        className="layout-header"
        menuToggleEnabled
        toggleMenu={toggleMenu}
        title={title || 'OpenGov систем'}
      />

      <Drawer
        className={['drawer layout-body', patchCssClass].join(' ')}
        position="before"
        closeOnOutsideClick={onOutsideClick}
        openedStateMode={isLarge ? 'shrink' : 'overlap'}
        revealMode={isXSmall ? 'slide' : 'expand'}
        minSize={isXSmall ? 0 : 48}
        maxSize={250}
        shading={!isLarge}
        opened={getMenuOpenState(menuStatus) !== MenuOpenState.Closed}
        template="menu"
      >
        <div className="content">
          {React.Children.map(children, (item) => React.isValidElement(item) && item)}

          {/* Chatbot toggle button for specific users */}
          {user && user.username === '00000' && (
            <div
              style={{
                position: 'fixed',
                right: 20,
                top: '50%',
                width: 50,
                height: 50,
                cursor: 'pointer',
                zIndex: 1000,
              }}
              onClick={openModal}
            >
              <img src={ChatbotIcon} alt="Chatbot Avatar" className="chatbot-avatar" />
            </div>
          )}

          <OGPopup
            title="OpenAI"
            icon={ChatbotIcon}
            isOpen={showModal}
            width={800}
            height="80vh"
            noFooter
            closeModal={closeModal}
          >
            <Chatbot />
          </OGPopup>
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
