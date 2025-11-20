import React, { useCallback, useEffect, useState } from 'react';
import { Toolbar, Item as ToolbarItem } from 'devextreme-react/toolbar';
import TabPanel, { Item as TabPanelItem } from 'devextreme-react/tab-panel';
import ValidationGroup from 'devextreme-react/validation-group';
import Button from 'devextreme-react/button';
import ScrollView from 'devextreme-react/scroll-view';

import { TaskForm, CardActivities, CardNotes, CardMessages } from '../../components'

import './planning-task-details.scss';
import TaskService from '../../services/api/task';


export const PlanningTaskDetails = (props) => {
  const taskId = props.taskId;
  const [task, setTask] = useState();
  const [workers, setWorkers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    try {
      const r = await TaskService.getTaskById(taskId)
      if (r.code === 200) {
        return r.data
      }
    } catch (err) {
      console.log('err');
    }
  }

  const getResourceData = async () => {
    try {
      const r = await TaskService.getResources()
      setDepartments(r.data)
    } catch (err) {
      console.log('err')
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

  const loadData = useCallback(() => {
    getOrgWorkerData().then((data) => {
      setWorkers(data);
    })
    fetchData().then((data) => {
      setTask(data);
      setIsLoading(false);
    })
      .catch((error) => console.log(error));
  }, [taskId]);

  useEffect(() => {
    getResourceData()
    loadData();
  }, []);


  return (
    <ScrollView className='view-wrapper-scroll'>
      <div className='view-wrapper view-wrapper-details' style={{ padding: '0 10px' }}>
        {/* <Toolbar className='toolbar-details theme-dependent'>
          <ToolbarItem visible={!props.taskId} location='before' >
            <Button
              icon='arrowleft'
              stylingMode='text'
              onClick={() => history.goBack()}
            />
          </ToolbarItem>
        </Toolbar> */}
        <div className='panels'>
          <div className='left'>
            <ValidationGroup>
              <TaskForm
                 task={task} 
                 isLoading={isLoading} 
                 workers={workers} 
                 departments={departments} 
                 tasks={props.tasks}
                 loadAllTasks={props.loadAllTasks}
                 loadData={loadData}
                ganttEdit={props.ganttEdit} 
                setPopupVisible={props.setPopupVisible}/>
            </ValidationGroup>
          </div>
          <div className='right'>
            <div className='dx-card details-card'>
              <TabPanel
                showNavButtons
                focusStateEnabled={false}
                deferRendering={false}
              >
                <TabPanelItem title='Үйл ажиллагаа'>
                  <CardActivities activities={task?.activities} isLoading={isLoading} />
                </TabPanelItem>
                <TabPanelItem title='Тэмдэглэл'>
                  <CardNotes items={task?.notes} task_id={task?.id} loadData={loadData} />
                </TabPanelItem>
                {/* <TabPanelItem title='Зурвас'>
                  <CardMessages items={task?.messages} id={task?.id} loadData={loadData} />
                </TabPanelItem> */}
              </TabPanel>
            </div>
          </div>
        </div>
      </div>
    </ScrollView>
  );
};
