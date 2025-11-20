import React, { useMemo } from 'react';
import { UserAvatar } from '../user-avatar/UserAvatar';
import './TaskListGantt.scss';

function getTaskColor(taskId) {
    const color = taskId % 6;
    return `custom-task-color-${color}`;
}

export default function TaskTemplate({ taskData, taskSize, taskResources, workers, dataSource }) {
    const data = dataSource?.find(it => it.id === taskData?.id);
    const isParent = dataSource?.some(it => it.task_parent_id === data.id);

    const wks = useMemo(() => {
        if (!data || !Array.isArray(data.worker_ids) || isParent) return [];
        return workers?.filter(item => data.worker_ids.includes(item.id)) ?? [];
    }, [isParent, data, workers]);

    if (!taskData || !taskSize || !data) {
        return <div style={{ display: "none" }} />;
    }
    if(new Date(taskData.task_start_date).getTime() === new Date(taskData.task_end_date).getTime()){
        return <div className='milestone' title={taskData.task_subject}/>
    }

    return (
        <div
            className={`custom-task ${getTaskColor(taskData.id)}`}
            style={{ width: `${taskSize.width}px`, position: 'relative' }}
        >
            {!isParent && wks?.length > 0 && (
                <div className="custom-task-img-wrapper">
                    <div className="d-flex g-1">
                        {wks.map(e => {
                            return <UserAvatar key={e.id} owner={e.name} />
                        })}
                    </div>
                </div>
            )}
            <div className="custom-task-wrapper">
                <div className="custom-task-title">{taskData.task_subject}</div>
                {!isParent && <div className="custom-task-row">{taskResources[0]?.text ?? ''} {taskResources && taskResources.length > 1 && `+${taskResources.length - 1}` }</div>}
            </div>
            <div className="custom-task-progress" style={{ width: `${taskData.task_completion}%` }} />
        </div>
    );
}
