import React, { useCallback, useEffect, useState } from 'react';

import { TaskFormDetails } from './TaskFormDetails';
import './TaskForm.scss';
import { withLoadPanel } from '../../../util/media-query';
const TaskFormWithLoadPanel = withLoadPanel(TaskFormDetails);

export const TaskForm = ({ task, tasks, isLoading, workers, departments}) => {
  const [data, setData] = useState(task);


  useEffect(() => {
    if (task) {
      setData(task);
    }
  }, [task]);

  const onDataChanged = useCallback(data => {
    setData(data);
  }, []);

  return (
    <div className='task-form'>
      <TaskFormWithLoadPanel
        loading={isLoading}
        hasData={!!data}
        data={data}
        tasks={tasks}
        workers={workers}
        departments={departments}
        onDataChanged={onDataChanged}
        panelProps={{
          container: '.task-form',
          position: { of: '.task-form' },
        }}
      />
    </div>
  );
};
