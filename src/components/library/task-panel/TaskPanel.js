
import React, { useEffect, useState, useCallback } from 'react';
import { withLoadPanel } from '../../../util/media-query';
import { TaskPanelDetails } from './TaskPanelDetails';
import TaskService from '../../../services/api/task';
import { useLocation } from 'react-router-dom/cjs/react-router-dom.min';


const TaskPanelWithLoadPanel = withLoadPanel(TaskPanelDetails);

export const TaskPanel = ({ taskId, isOpened, changePanelOpened, changePanelPinned = ()=>{}, workers = null, departments = null, tasks = null, loadAllData, year = null, view }) => {
  const [task, setTask] = useState();
  const [loading, setLoading] = useState(false)
  const [workers2, setWorkers2] = useState([])
  const [departments2, setDepartments2] = useState([])
  const [parents, setParents] = useState([])
  const { pathname } = useLocation();
  const fetchData = async () => {
    try {
      setLoading(true)
      const r = await TaskService.getTaskById(taskId)
      if (r.code === 200) {
        return r.data
      }
    } catch (err) {
      console.log('err');
    } finally {
      setLoading(false)
    }
  }
  const getOrgWorkerData = async () => {
    try {
      const r = await TaskService.getOrgWorkers()
      return r.data
    } catch (err) {
      console.log('err')
    }
  }
  const getResourceData = async () => {
    try {
      const r = await TaskService.getResources()
      return r.data
    } catch (err) {
      console.log('err')
    }
  }

  const getParents = async () => {
    try {
      const r = await TaskService.getParentTasks(taskId, year)
      return r.data
    } catch (err) {
      console.log('err');
    }
  }


  useEffect(() => {
    if(pathname === '/planning-scheduler'){
      if (!workers && !departments) {
        Promise.all([getOrgWorkerData(), getResourceData()])
          .then(([orgWorkers, resources]) => {
            setWorkers2(orgWorkers || []);
            setDepartments2(resources || []);
          })
          .catch(() => console.log('Error loading supporting data'));
      }
    }
  }, [])

  useEffect(() => {
    if (!tasks && taskId && year) {
      getParents()
        .then((parentTasks) => setParents(parentTasks || [])
        ).catch(() => console.log('Error loading supporting data'));
    }
  }, [tasks, taskId, year])


  const loadData = useCallback(() => {
    if (!taskId) return;
    fetchData().then((data) => {
      setTask(data);
    })
      .catch((error) => console.log(error));
  }, [taskId]);

  const onDataChanged = useCallback(data => {
    setTask(data);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);



  return (
    <TaskPanelWithLoadPanel
      key={task?.id}
      data={task}
      hasData={!!task}
      tasks={tasks || parents}
      isOpened={isOpened}
      loading={loading}
      view={view}
      onDataChanged={onDataChanged}
      loadAllData={loadAllData}
      loadTask={loadData}
      changePanelOpened={changePanelOpened}
      changePanelPinned={changePanelPinned}
      workers={workers || workers2}
      departments={departments || departments2}
      panelProps={{
        position: { of: '.panel' },
        container: '.panel'
      }}

    />
  );
};

