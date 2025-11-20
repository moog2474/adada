import React, { useEffect, useRef, useCallback, useMemo } from 'react';

import { TreeView } from 'devextreme-react/tree-view';
import { useScreenSize } from '../../../util/media-query';
import './SideNavigationMenu.scss';
import * as events from 'devextreme/events';
import { useTranslation } from '../../../hooks/useTranslation';
import { useLocation } from 'react-router-dom';

export const SideNavigationMenu = (props) => {
  const { children, selectedItemChanged, openMenu, compactMode, onMenuReady, menus } = props;

  const { isMongolian } = useTranslation()
  const { pathname } = useLocation()
  const { isLarge } = useScreenSize();
  function normalizePath() {
    return menus.map((item) => ({ ...item, expanded: isLarge, path: item.url && !/^\//.test(item.url) ? `/${item.url}` : item.url }));
  }

  const items = useMemo(
    normalizePath,
    [menus, isLarge]
  );


  const treeViewRef = useRef(null);
  const wrapperRef = useRef();
  const getWrapperRef = useCallback(
    (element) => {
      const prevElement = wrapperRef.current;
      if (prevElement) {
        events.off(prevElement, 'dxclick');
      }

      wrapperRef.current = element;
      events.on(element, 'dxclick', (e) => {
        openMenu(e);
      });
    },
    [openMenu]
  );

  useEffect(() => {
    const treeView = treeViewRef.current && treeViewRef.current.instance;
    if (!treeView) {
      return;
    }

    if (pathname !== undefined) {
      treeView.selectItem(pathname);
      treeView.expandItem(pathname);
    }

    if (compactMode) {
      treeView.collapseAll();
    }
  }, [compactMode]);

  const handleItemClick = (e) => {
    const itemElement = e.event.target;
    console.log(itemElement);
    
    // Check if the clicked element is an icon (or part of the icon area)
    const isIconClick = itemElement.closest('.dx-treeview-node-closed, .dx-treeview-node-opened');
    if (isIconClick) {
      // Manually expand/collapse based on current state
      const treeView = treeViewRef.current && treeViewRef.current.instance;
      if (!treeView) return;

      const item = e.itemData;
      if (item.expanded) {
        treeView.collapseItem(item.id);
      } else {
        treeView.expandItem(item.id);
      }
    } else {
      // Handle selection click (e.g., text clicks)
      selectedItemChanged(e);
    }
  };
  const menuItemTemplate = (item) => {
    return (
      <div className="menu-item">
        {item.img_icon && (
          <img
            src={item.img_icon}
            width={20}
            height={20}
            className="menu-item-icon"
            alt=""
          />
        )}
        <span className="menu-item-text">{item.text}</span>
      </div>
    );
  };
  return (
    <div className='dx-swatch-additional side-navigation-menu' ref={getWrapperRef}>
      {children}
      <div className='menu-container theme-dependent'>
        <TreeView
          ref={treeViewRef}
          items={items}
          keyExpr='id'
          dataStructure='plain'
          parentIdExpr='parent_id'
          displayExpr='text'
          selectionMode='single'
          focusStateEnabled={false}
          expandEvent='click'
          onItemClick={handleItemClick}
          onContentReady={onMenuReady}
          itemRender={menuItemTemplate}
          width='100%'
        />
      </div>
      <footer className='footer'>
        <span>Даталанд Технологи ХХК</span><br />
        <span>Утас: 75077171</span><br />
        <span>Имэйл: info@dataland.mn</span>
      </footer>
    </div>
  );
};
