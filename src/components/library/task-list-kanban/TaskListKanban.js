import React, { useState, useEffect, useCallback } from 'react';

import ScrollView from 'devextreme-react/scroll-view';
import { Sortable } from 'devextreme-react/sortable';
import Button from 'devextreme-react/button';

import { TaskKanbanCard } from '../task-kanban-card/TaskKanbanCard';
import { DropDownButton } from 'devextreme-react';
import { STATUS_ITEMS } from '../../../util';
import './TaskListKanban.scss'
import notify from 'devextreme/ui/notify';
import TaskService from '../../../services/api/task';
import { useBreakPoint } from '../../../hooks/useBreakPoint';

const boardMenuItems = [
    { text: 'Нэмэх' },
    { text: 'Хуулах' },
    { text: 'Зөөх' },
];

const reorder = (items, item, fromIndex, toIndex) => {
    let result = items;
    if (fromIndex >= 0) {
        result = [...result.slice(0, fromIndex), ...result.slice(fromIndex + 1)];
    }

    if (toIndex >= 0) {
        result = [...result.slice(0, toIndex), item, ...result.slice(toIndex)];
    }

    return result;
};

const TaskList = ({ title, index, workers, status, tasks, onTaskDragStart, setFormTaskInitData, onTaskDrop, changePopupVisibility, setTaskId, setPanelOpened }) => {
    const { height } = useBreakPoint()
    return (
        <div className='listKanban'>
            <div className='list-title theme-text-color'>
                <span style={{ fontWeight: 700 }}>{title}</span>
                <DropDownButton
                    className='overflow-menu'
                    items={boardMenuItems}
                    visible={true}
                    disabled
                    icon='overflow'
                    stylingMode='text'
                    showArrowIcon={false}
                    dropDownOptions={{ width: 'auto' }}
                />
            </div>
            <ScrollView height={height - 250} className='scrollable-list' direction='vertical' showScrollbar='always' bounceEnabled={false}>
                <Sortable className='sortable-cards' group='cardsGroup' data={index} onDragStart={onTaskDragStart} onReorder={onTaskDrop} onAdd={onTaskDrop}>
                    {tasks.map((task) => (
                        <TaskKanbanCard
                            key={task.id}
                            workers={workers}
                            task={task}
                            setTaskId={setTaskId}
                            setPanelOpened={setPanelOpened}
                        />
                    ))}
                </Sortable>
                <div className='add-task'>
                    <Button icon='plus' text='Ажил нэмэх' stylingMode='text'
                        onClick={() => {
                            changePopupVisibility();
                            setFormTaskInitData((prev) => {
                                return {
                                    ...prev,
                                    task_status: status
                                }
                            })
                        }}
                        width='100%' />
                </div>
            </ScrollView>
        </div>
    );
};

export const TaskListKanban = React.forwardRef(({ dataSource, workers, changePopupVisibility, setFormTaskInitData, loadAllData, setTaskId, setPanelOpened }, ref) => {
    const [lists, setLists] = useState([]);
    const [statuses, setStatuses] = useState(STATUS_ITEMS);

    useEffect(() => {
        const initialLists = [];
        STATUS_ITEMS.forEach((status) => {
            dataSource && initialLists.push(dataSource.filter((task) => task.task_status === status.id));
        });
        setLists(initialLists);
    }, [dataSource]);

    const onListReorder = useCallback(({ fromIndex, toIndex }) => {
        setLists(reorder(lists, lists[fromIndex], fromIndex, toIndex));
        setStatuses(reorder(statuses, statuses[fromIndex], fromIndex, toIndex));
    }, []);

    const onTaskDragStart = useCallback(e => {
        e.itemData = lists[e.fromData][e.fromIndex];
    },
        [lists]
    );

    const onTaskDrop = useCallback(async e => {
        if (e.fromData === e.toData) {
            return;
        }
        const updatedList = [...lists];
        e.itemData.status = statuses[e.toData];
        updatedList[e.fromData] = reorder(updatedList[e.fromData], e.itemData, e.fromIndex, -1);
        updatedList[e.toData] = reorder(updatedList[e.toData], e.itemData, -1, e.toIndex);
        try {
            const data = {
                task_status: e.itemData.status.id,
                id: e.itemData.id,
                worker_ids: e.itemData.worker_ids
            }
            const r = await TaskService.taskAction('update', data)
            if (r.code === 200) {
                notify('Амжилттай заслаа', 'success', 3000)
            }
            loadAllData()
        } catch (err) {
            notify('Алдаа гарлаа', 'error', 3000)
        }
        setLists(updatedList);
    },
        [lists, statuses]
    );

    return (
        <div id='kanban' className='kanban'>
            <ScrollView direction='both' showScrollbar='always' width='100%'>
                <Sortable ref={ref} itemOrientation='horizontal' handle='.list-title' onReorder={onListReorder}>
                    {lists.map((tasks, listIndex) => {
                        const status = statuses[listIndex];
                        return  <TaskList
                                key={status.name}
                                title={status.name}
                                setFormTaskInitData={setFormTaskInitData}
                                status={status.id} workers={workers}
                                index={listIndex}
                                tasks={tasks}
                                onTaskDragStart={onTaskDragStart}
                                onTaskDrop={onTaskDrop}
                                changePopupVisibility={changePopupVisibility}
                                setTaskId={setTaskId}
                                setPanelOpened={setPanelOpened}
                            />
                    
                    })}
                </Sortable>
            </ScrollView>
        </div>
    )
});
