import React, { useCallback } from 'react';
import notify from 'devextreme/ui/notify';

import Button from 'devextreme-react/button';
import { formatDate } from 'devextreme/localization';
import './TaskKanbanCard.scss';
import { UserAvatar } from '../user-avatar/UserAvatar';
import { PRIORITY_ITEMS } from '../../../util';

const onClick = (task) => (e) => {
    e.event.stopPropagation();
    notify(`Edit '${task.text}' card event`);
};


export const TaskKanbanCard = ({ task, workers, setTaskId, setPanelOpened }) => {


    const onClick = useCallback(() => {
        setTaskId(task.id)
        setPanelOpened(true)
    }, []);

    let pr, wks
    switch (task.task_priority) {
        case 1:
            pr = 'low'
            break;
        case 2:
            pr = 'normal'
            break;
        case 3:
            pr = 'high'
            break;
        case 4:
            pr = 'important'
            break;
    }
    let subject 
    if(task.task_subject.length > 40){
      subject = task.task_subject.slice(0,40) + '...'
    } else {
        subject = task.task_subject
    }
    
    const Priority = PRIORITY_ITEMS.find(e => e.id === task.task_priority)
    wks = workers?.filter(item => task.worker_ids.includes(item.id)) || []
    return (
        task && <div className='kanban-card dx-card theme-text-color theme-bg-color' onClick={onClick}>
            <div className={`card-wrapper priority-${pr}`}>
                <div className='card-priority' />
                <Button
                    className='edit-button'
                    icon='edit'
                    stylingMode='text'
                    onClick={onClick}
                />
                <div className='card-content'>
                    <div className='card-subject theme-text-color' title={task.task_subject}>{subject}</div>
                    <div className='card-data'>
                        <span className='priority'>{Priority && Priority.name}</span>
                        <span className='date theme-text-color'>{formatDate(new Date(task.task_end_date), 'yyyy-MM-dd')}</span>
                    </div>
                    <div className='card-assignee'>
                        <div className='d-flex g-1'>
                        {wks.map((e)=>{
                            return <UserAvatar key={e.id} owner={e.name} />

                        })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
