import { useState, useEffect, useCallback, useRef, useContext } from 'react';
import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver-es';
import Toolbar, { Item } from 'devextreme-react/toolbar';
import { exportDataGrid as exportDataGridXSLX } from 'devextreme/excel_exporter';
import { TaskListGrid, TaskListKanban, TaskListGantt, FormPopup, TaskFormDetails, TaskPanel } from '../../components';
import { useScreenSize } from '../../util/media-query';
import './planning-task-list.scss';
import notify from 'devextreme/ui/notify';
import TaskService from '../../services/api/task';
import { DateBox, SelectBox } from 'devextreme-react';
import LoadPanelComponent from '../../components/LoadPanelComponent';
import { useTaskPanel } from '../../hooks/useTaskPanel';
import { UserContext } from '../../hooks/UserContext';

const listsData = ['Гант диаграмм', 'Жагсаалт', 'Канбан самбар'];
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

export const PlanningTaskList = () => {
  const gridRef = useRef(null);
  const kanbanRef = useRef(null);
  const ganttRef = useRef(null);

  const [ganttView, listView, kanbanView] = listsData;
  const { user } = useContext(UserContext)
  const [view, setView] = useState(ganttView);
  const [index, setIndex] = useState(0);
  const [data, setData] = useState([]);
  const [departments, setDepartments] = useState([])
  const [resourceAssignments, setResourceAssignments] = useState([])
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDep, setSelectedDep] = useState(() => {
    if (user.roles[0].role_code === '1029' || /[23]/.test(user.roles[0].name)) {
      return user.structure_id
    } else {
      return 'ALL'
    }
  })
  const [formTaskInitData, setFormTaskInitData] = useState({ ...newTaskDefaults });
  const [popupVisible, setPopupVisible] = useState(false);
  const [taskId, setTaskId] = useState(0);
  const { isPanelOpened, toolbarKey, setPanelOpened, changePanelOpened, changePanelPinned } = useTaskPanel({ gridRef, kanbanRef, ganttRef }, view)
  const { isXSmall } = useScreenSize();

  const newTaskData = useRef({ ...newTaskDefaults })

  const isDataGrid = view === listView;
  const isKanban = view === kanbanView;

  const changePopupVisibility = useCallback((isVisible) => {
    setPopupVisible(isVisible);
  }, []);


  const fetchData = async () => {
    try {
      setLoading(true)
      const r = await TaskService.getAllTasks(currentYear, selectedDep)
      return r.data
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false)
    }
  }
  const getOrgWorkerData = async () => {
    try {
      const r = await TaskService.getOrgWorkers()
      setWorkers(r.data)
    } catch (err) {
      console.log('err')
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

  const loadData = useCallback(() => {
    Promise.all([
      fetchData().then((data) => {
        setData(data.tasks)
        setResourceAssignments(data.assignments)

      }),
    ]).catch((error) => console.log(error));
  }, [currentYear, selectedDep])

  useEffect(() => {
    getOrgWorkerData()
    getResourceData()
  }, []);

  useEffect(() => {
    loadData()
  }, [currentYear, selectedDep]);

  const onSaveClick = async () => {
    try {
      if (!newTaskData.current) return
      const r = await TaskService.taskAction('add', newTaskData.current)
      if (r.code === 200) {
        notify(
          {
            message: `Даалгавар амжилттай үүслээ`,
            position: { at: 'bottom center', my: 'bottom center' }
          },
          'success'
        );
        setFormTaskInitData({ ...newTaskDefaults })
        newTaskData.current = { ...newTaskDefaults }; // reset ref
        loadData()
      }

    } catch (err) {
      notify('Даалгавар үүсгэхэд алдаа гарлаа', 'error', 3000)
    }
  };


  const onDataChanged = useCallback((data) => {
    newTaskData.current = data
  }, []);

  const onTabClick = useCallback(
    (e) => {
      const newView = e.itemData || '';
      setView(newView);
      setIndex(listsData.findIndex((d) => d === newView));
      setPanelOpened(false)
    },
    [listsData]
  );

  const onAddTaskClick = useCallback(() => {
    setFormTaskInitData({ ...newTaskDefaults });
    setPopupVisible(true);
  }, []);

  const refresh = useCallback(() => {
    loadData()
  }, [data]);

  const showColumnChooser = useCallback(() => {
    gridRef.current?.instance.showColumnChooser();
  }, []);


  const exportToXSLX = useCallback(() => {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Main sheet');

    exportDataGridXSLX({
      component: gridRef.current?.instance,
      worksheet,
      autoFilterEnabled: true,
      customizeCell: ({ gridCell, excelCell }) => {
        if (gridCell.rowType === 'data') {
          if (gridCell.column.dataField === 'worker_ids') {
            const names = gridCell.value.map(id => {
              const worker = workers.find(w => w.id === id);
              return worker ? worker.name : id;
            });
            excelCell.value = names.join(", ");

          }
        }
      },
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'DataGrid.xlsx');
      });
    });
  }, [workers]);

  const search = useCallback((e) => {
    gridRef.current?.instance.searchByText(e.component.option('text') ?? '');
  }, []);

  const getTabsWidth = useCallback(() => {
    return isXSmall ? 220 : 'auto';
  }, []);

  const onDepChanged = (e) => {
    setSelectedDep(e.value)
  }
  const items = [
    { id: 'ALL', name: 'Бүгд' },
    ...departments
  ]
  return (
    <div className="view crm-task-list">
      <div className='view-wrapper view-wrapper-content-list'>
        <div className='view-wrapper view-wrapper-task-list'>
          <div className='d-flex' style={{ gap: 10 }}>
            <DateBox
              label="Төсвийн жил"
              value={new Date(currentYear, 0, 1)}
              defaultValue={currentYear}
              type='date'
              displayFormat='yyyy'
              calendarOptions={{
                minZoomLevel: 'decade',
                maxZoomLevel: 'decade'
              }}
              width="8rem"
              onValueChanged={(e) => {
                let year = new Date(e.value).getFullYear()
                setCurrentYear(year);
                setPanelOpened(false)
              }}

              
              style={{ borderRadius: 10 }}
            />
            <SelectBox
              label='Алба хэлтэс'
              items={items}
              valueExpr='id'
              displayExpr='name'
              value={selectedDep}
              width='20rem'
              onValueChanged={onDepChanged}
              style={{ borderRadius: 10 }}
            />
          </div>
          <Toolbar key={toolbarKey} className="toolbar-common theme-dependent">
            <Item location="before" widget="dxTabs" locateInMenu="auto"
              options={{
                dataSource: listsData,
                width: getTabsWidth(),
                selectedIndex: index,
                scrollByContent: isXSmall,
                showNavButtons: !isXSmall,
                onItemClick: onTabClick
              }} />
            <Item location="after" widget="dxButton" locateInMenu="auto"
              options={{
                icon: 'plus',
                text: 'Ажил нэмэх',
                onClick: onAddTaskClick,
                stylingMode: 'text',
                elementAttr: { class: 'addBtn' }
              }}>
            </Item>
            <Item location="after" widget="dxButton" showText="inMenu" locateInMenu="auto"
              options={{
                icon: 'refresh',
                stylingMode: 'text',
                text: 'Ачааллах',
                onClick: refresh
              }}>
            </Item>
            <Item
              location="after"
              widget="dxButton"
              showText="inMenu"
              locateInMenu="auto"
              options={{
                icon: 'columnchooser',
                text: 'Багана сонгох',
                stylingMode: 'text',
                onClick: showColumnChooser,
                disabled: view !== listView
              }}
            />
            <Item
              location="after"
              widget="dxButton"
              showText="inMenu"
              locateInMenu="auto"
              options={{
                icon: 'exportxlsx',
                text: 'Эксель рүү татах',
                stylingMode: 'text',
                onClick: exportToXSLX,
                disabled: view !== listView
              }}
            />
            <Item location="after" widget="dxTextBox" locateInMenu="auto"
              options={{
                mode: 'search',
                placeholder: 'Ажил хайх',
                onInput: search,
                disabled: view !== listView
              }}
            />
          </Toolbar>



          {loading && (
            <LoadPanelComponent
              visible
              position={{ of: '.main-content' }}
            />
          )}

          {!loading && isDataGrid && (
            <TaskListGrid
              dataSource={data}
              loadAllData={loadData}
              setTaskId={setTaskId}
              setPanelOpened={setPanelOpened}
              workers={workers}
              ref={gridRef} />)}

          {!loading && isKanban && (
            <TaskListKanban
              dataSource={data}
              workers={workers}
              ref={kanbanRef}
              setTaskId={setTaskId}
              setPanelOpened={setPanelOpened}
              loadAllData={loadData}
              setFormTaskInitData={setFormTaskInitData}
              changePopupVisibility={() => changePopupVisibility(!popupVisible)}
            />
          )}

          {!loading && view === ganttView && (
            <TaskListGantt
              loadAllData={loadData}
              workers={workers}
              setTaskId={setTaskId}
              setPanelOpened={setPanelOpened}
              resources={departments}
              resourceAssignments={resourceAssignments}
              dataSource={data}
              ref={ganttRef}
              changePopupVisibility={() => changePopupVisibility(!popupVisible)}
              setFormTaskInitData={setFormTaskInitData}
            />
          )}

        </div>
        <TaskPanel
          taskId={taskId}
          isOpened={isPanelOpened}
          tasks={data}
          changePanelOpened={changePanelOpened}
          workers={workers}
          view={isDataGrid ? "pin" : ''}
          departments={departments}
          changePanelPinned={changePanelPinned}
          loadAllData={loadData} />

        <FormPopup
          title="Шинэ ажил"
          visible={popupVisible}
          setVisible={changePopupVisibility}
          onSave={onSaveClick}
          height='90vh'
          width='30vw'
        >
          <TaskFormDetails
            data={formTaskInitData}
            tasks={data}
            departments={departments}
            editing
            workers={workers}
            onDataChanged={onDataChanged}
          />
        </FormPopup>
      </div>
    </div>
  );
};
