import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gantt, Tasks, Column, Toolbar, Item, Editing, Resources, ResourceAssignments, FilterRow } from 'devextreme-react/gantt';
import './TaskListGantt.scss';
import notify from 'devextreme/ui/notify';
import TaskService from '../../../services/api/task';
import TaskTemplate from './TaskTemplate';
import TaskTooltip from './TaskTooltip';
import moment from 'moment';
import { useBreakPoint } from '../../../hooks/useBreakPoint'

moment.locale('mn')
export const newTaskDefaults = {
  task_subject: '',
  task_details_info: '',
  task_priority: null,
  task_start_date: null,
  task_end_date: null,
  worker_ids: [],
  department_ids: [],
  label_ids: [],
  task_status: 1,
  task_parent_id: null,
  task_completion: 0,
};
const items = [
  { type: 'days', name: 'Өдрөөр' },
  { type: 'weeks', name: '7 хоногоор' },
  { type: 'months', name: 'Сараар' },
  { type: 'years', name: 'Жилээр' }
]

export const TaskListGantt = React.forwardRef(({ loadAllData, workers, dataSource, resources, resourceAssignments, setTaskId, setPanelOpened, changePopupVisibility, setFormTaskInitData }, ref) => {
  const { height } = useBreakPoint()
  const ganttRef = useRef(null)
  const [currentView, setCurrentView] = useState('months')
  const [isReady, setIsReady] = useState(false)

  const onTaskShowing = (e) => {
    if (!e) return;
    e.cancel = true;
    setFormTaskInitData({
      ...newTaskDefaults,
      task_parent_id: parseInt(e.values.task_parent_id)
    })
    changePopupVisibility()
  }

  const onEdit = useCallback((e) => {
    e.cancel = true
    setTaskId(parseInt(e.key))
    setPanelOpened(true)
  }, [])

  const onDelete = async (e) => {
    const taskId = e.values?.id ?? e.key;
    if (!taskId) return;
    try {
      let r = await TaskService.taskAction('remove', { id: taskId });
      if (r.code === 200) {
        loadAllData();
        notify('Амжилттай устгалаа', 'success', 3000);
      }
    } catch (err) {
      notify('Устгахад алдаа гарлаа', 'error', 3000);
    }
  };


  const onContextMenuPreparing = useCallback((e) => {
    if (!e || !e.data) return;
    if (e.targetType === 'task') {
      e.items = [e.items[0].items[1], e.items[1], e.items[2]];
    }
  }, []);

  const handleContentReady = useCallback(() => {
    if (!isReady) setIsReady(true);
  }, [isReady]);

  useEffect(() => {
    if (!ganttRef.current?.instance) return
    const newDate = new Date();
    const prevDate = new Date(newDate);
    isReady && ganttRef.current.instance.scrollToDate(prevDate.setDate(newDate.getDate() - 30))
  }, [])

  useEffect(() => {
    if (!isReady || !ganttRef.current?.instance) return;

    const gantt = ganttRef.current.instance;
    const today = new Date();
    const scrollDate = new Date(today);

    let offset = 30;
    switch (currentView) {
      case 'days': offset = 1; break;
      case 'weeks': offset = 7; break;
      case 'months': offset = 30; break;
      case 'years': offset = 730; break;
    }

    scrollDate.setDate(today.getDate() - offset);
    setTimeout(() => {
      gantt.scrollToDate(scrollDate);
    }, 50);
  }, [isReady, currentView]);
  return (
    <div className=''>
      <Gantt
        className='gantt theme-dependent'
        ref={ganttRef}
        onContentReady={handleContentReady}
        onTaskEditDialogShowing={onEdit}
        onScaleCellPrepared={(e) => {
          const { startDate, endDate, scaleType, scaleElement } = e
          if (scaleType === 'months') {
            const headerText = moment(startDate).format(currentView === 'weeks' ? 'YYYY [оны] MMM' : 'MMM');
            scaleElement.innerText = headerText;
          }
          if (scaleType === "weeks") {
            const start = moment(startDate).format(currentView === 'days' ? 'YYYY.MM.DD' : 'ddd DD')
            const end = moment(endDate).subtract(1, 'days').format(currentView === 'days' ? 'YYYY.MM.DD' : 'ddd DD');
            e.scaleElement.innerText = `${start} ~ ${end}`;
          }
          if (scaleType === 'days') {
            scaleElement.innerText = moment(startDate).format('dddd DD')
          }
        }}
        taskListWidth={500}
        onTaskInserting={(e) => {
          e.cancel = true;
          onTaskShowing(e)
        }}
        onTaskDeleting={(e) => { e.cancel = true; onDelete(e) }}
        onTaskMoving={(e) => e.cancel = true}
        scaleType={currentView}
        height={height - 200}
        onContextMenuPreparing={onContextMenuPreparing}
        taskTooltipContentRender={(props) => {

          if (!props) return null;
          return (
            <TaskTooltip
              id={props.id}
              title={props.task_subject}
              start={props.task_start_date}
              end={props.task_end_date}
              progress={props.task_completion}
              workers={workers}
              dataSource={dataSource}
            />
          );

        }}
        taskContentRender={(props) => {
          if (!props) return null;
          return (
            <TaskTemplate
              {...props}
              workers={workers}
              dataSource={dataSource}
            />
          );

        }}
      >
        <FilterRow visible />
        <Tasks dataSource={dataSource} startExpr='task_start_date' parentIdExpr='task_parent_id' progressExpr='task_completion' endExpr='task_end_date' titleExpr='task_subject' />
        <Column dataField='task_subject' caption='Ажлын нэр' width={300} />
        <Column dataField='task_start_date' caption='Эхлэх огноо' dataType='date' width={100} format={'yyyy-MM-dd'} />
        <Column dataField='task_end_date' caption='Дуусах огноо' dataType='date' width={100} format={'yyyy-MM-dd'} />
        <Resources dataSource={resources} keyExpr='id' textExpr='name' />
        <ResourceAssignments dataSource={resourceAssignments} resourceIdExpr='org_structure_id' taskIdExpr='task_id' />
        <Toolbar>
          <Item name='collapseAll' locateInMenu='auto' />
          <Item name='expandAll' locateInMenu='auto' />
          <Item name={'separator'} />
          <Item name='addTask' locateInMenu='auto' />
          <Item name='deleteTask' locateInMenu='auto' />
          <Item name={'separator'} />
          <Item name='zoomIn' locateInMenu='auto' />
          <Item name='zoomOut' locateInMenu='auto' />
          <Item location='after' widget='dxSelectBox' locateInMenu='auto' options={{
            value: currentView,
            dataSource: items,
            valueExpr: 'type',
            displayExpr: 'name',
            stylingMode: 'underlined',
            onValueChanged: (e) => setCurrentView(e.value)
          }} />
        </Toolbar>
        <Editing enabled allowResourceAdding={false} allowResourceDeleting={false} />
      </Gantt>
    </div>
  );
});
