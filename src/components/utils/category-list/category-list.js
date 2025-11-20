import './category-list.scss';
import React, { useState, useCallback, useMemo } from 'react';
import List from 'devextreme-react/list';
import CheckBox from 'devextreme-react/check-box';
import { Button } from 'devextreme-react';
import { GoPencil } from "react-icons/go";
import { Form, Input, message, Tooltip } from 'antd'
import TaskService from '../../../services/api/task';


export const CategoryList = ({ items, setListItems, selectedItems, setSelectedItems }) => {
  const [editingItem, setEditingItem] = useState(null);
  const [editingValue, setEditingValue] = useState('');

  const preparedItems = useMemo(() => {
    return items.map(group => ({
      ...group,
      items: group.items.length > 0 ? group.items : [{ __empty: true }]
    }));
  }, [items]);

  const listTitleRender = (item) => {
    const is_private = item.key === 'Хувийн ангилал';
    return (
      <div className='list-header'>
        {is_private &&
          <Tooltip
            placement='right'
            trigger='click'
            color='white'
            showArrow={false}

            style={{ border: '1px solid blue' }}
            title={
              <div style={{ color: 'black', padding: 5 }}>
                Ангилал нэмэх:
                <Input
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                      let value = e.target.value;
                      if (!value) return
                      let res = await TaskService.postPlannerCategory({ name: value })
                      if (res?.success) {
                        setListItems(prev =>
                          prev.map(group => {
                            if (group.key === 'Хувийн ангилал') {
                              return {
                                ...group,
                                items: [...group.items, res.data]
                              };
                            }
                            return group;
                          })
                        );
                      }
                    }
                  }}
                />
              </div>
            }
          >
            <Button
              className='add-category-btn'
              icon='add'
              stylingMode='text'
              onClick={(e) => {
                e.event.stopPropagation();
              }}
            />
          </Tooltip>
        }
        {item.key}
      </div>
    );
  };

  const onSelectedItemKeysChange = useCallback((checkedItems) => {
    setSelectedItems(checkedItems);
  }, [setSelectedItems]);

  const listItemsRender = useCallback((item) => {
    if (item.__empty) return null;
    const isEditing = editingItem?.id === item.id;

    const handleEditClick = () => {
      setEditingItem(item);
      setEditingValue(item.name);
    };

    const handleSave = async () => {
      if (!editingItem) return;
      if (!editingValue.trim()) {
        message.error('Хоосон утга оруулж болохгүй!');
        return;
      }

      if (editingValue !== editingItem.name) {
        try {
          const result = await TaskService.postPlannerCategory({ id: editingItem.id, name: editingValue });
          if (result?.success) {
            setListItems(prevItems =>
              prevItems.map(group => ({
                ...group,
                items: group.items.map(i =>
                  i.id === editingItem.id ? { ...i, name: editingValue } : i
                )
              }))
            );
          }
        } catch (error) {
          console.error('Failed to update category:', error);
        }
      }
      setEditingItem(null);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        handleSave();
      }
    };

    return (
      <div className='d-flex justify-space-between align-item-center'>
        <div className='list-item d-flex align-center'>
          <CheckBox
            value={!selectedItems.includes(item.id)}
            focusStateEnabled={false}
          />
          <span className='list-item-text'>{item.name}</span>
        </div>
        {
          item.is_default
            ?
            <Button icon='close' style={{ visibility: 'hidden' }} />
            :
            (<Tooltip
                placement='right'
                trigger='click'
                color='white'
                showArrow={false}
                open={isEditing}
                onOpenChange={(visible) => {
                  if (!visible) handleSave();
                }}
                style={{ border: '1px solid blue' }}
                title={
                  <div style={{ color: 'black', padding: 5 }}>
                    Засварлах:
                    <Input
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      status={!editingValue.trim() ? 'error' : ''}
                      maxLength={255}
                    />
                  </div>
                }
              >
                <Button
                  stylingMode="text"
                  render={() => <GoPencil />}
                  onClick={(e) => {
                    e.event.stopPropagation();
                    handleEditClick();
                  }}
                />
              </Tooltip>
            )}
      </div>
    );
  }, [selectedItems, editingItem, editingValue]);


  return (
    <div className='calendar-list'>
      <List
        dataSource={preparedItems}
        repaintChangesOnly={true}
        activeStateEnabled={false}
        focusStateEnabled={false}
        hoverStateEnabled={false}
        groupRender={listTitleRender}
        itemRender={listItemsRender}
        grouped
        collapsibleGroups
        scrollingEnabled={false}
        selectionMode='multiple'
        onSelectedItemKeysChange={onSelectedItemKeysChange}
      />
    </div>
  );
};
