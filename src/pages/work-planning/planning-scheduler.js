import './planning-scheduler.scss';
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import Button from 'devextreme-react/button';
import Calendar from 'devextreme-react/calendar';
import Scheduler, { Resource } from 'devextreme-react/scheduler';
import { CategoryList } from '../../components/utils/category-list/category-list';
import { LeftSidePanel } from '../../components/utils/left-side-panel/left-side-panel';
import { TooltipContentTemplate } from '../../components/library/scheduler-tooltip/scheduler-tooltip';
import moment from 'moment';
import { locale } from 'devextreme/localization';
import notify from 'devextreme/ui/notify';
import TaskService from '../../services/api/task';
import Compressor from 'compressorjs';
import FileServices from '../../services/api/file';
import { urlServer } from '../../shared/lib/request';
import { TaskPanel } from '../../components';
import { useTaskPanel } from '../../hooks/useTaskPanel';
import Toolbar from "devextreme/ui/toolbar"
import { useScreenSize } from '../../util/media-query';
import { SpeedDialAction } from 'devextreme-react';
import FileUploader from 'devextreme/ui/file_uploader';

locale('mn');
moment.locale('mn');

const views = [
    { type: 'day', name: 'Өдрөөр', maxAppointmentsPerCell: 'unlimited' },
    { type: 'workWeek', name: 'Ажлын өдрөөр', maxAppointmentsPerCell: 'unlimited' },
    { type: 'month', name: 'Сараар', maxAppointmentsPerCell: 'auto' },
    { type: 'agenda', name: 'Үйл явдлаар', maxAppointmentsPerCell: 'auto' },
];

export const PlanningScheduler = () => {
    const [listItems, setListItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState(listItems || []);
    const schedulerRef = useRef(null);
    const [currentView, setCurrentView] = useState('workWeek');
    const [date, setDate] = useState(new Date());
    const [schedulerCurrentDate, setSchedulerCurrentDate] = useState(new Date());
    const [tasks, setTasks] = useState([]);
    const updateTimeouts = useRef({});
    const { isPanelOpened, setPanelOpened, changePanelOpened } = useTaskPanel({ schedulerRef }, 'scheduler');
    const [targeted, setTargeted] = useState(null)
    const { isXSmall, isSmall } = useScreenSize();

    useEffect(() => {
        localStorage.setItem('visibleCategories', JSON.stringify(selectedItems));
    }, [selectedItems]);

    const filteredTasks = useMemo(() => {
        if (!selectedItems.length) return tasks;
        const selectedIds = selectedItems.map(c => c.id);
        return tasks.filter(task => !selectedIds.includes(task.planner_category_id));
    }, [tasks, selectedItems]);

    const handleCategoryChange = useCallback((checkedItems) => {
        setSelectedItems(checkedItems);
    }, []);


    useEffect(() => {
        getScheduleData()
        getPlannerCategory();
    }, []);

    const getPlannerCategory = async () => {
        try {
            let res = await TaskService.getPlannerCategory();
            setListItems(res.data);
        } catch (error) {
            console.log('error', error);
        }
    }

    const getScheduleData = async () => {
        try {
            let res = await TaskService.getScheduleData();
            setTasks(res.data);
        } catch (error) {
            console.log('error', error);
        }
    }

    const showAppointmentCreationForm = useCallback(() => {
        schedulerRef.current?.instance.showAppointmentPopup();
    }, []);

    const onSelectedDateChange = useCallback((e) => {
        const selectedDate = e instanceof Date ? e : new Date();
        setDate(selectedDate);

        const schedulerInstance = schedulerRef.current?.instance;
        const startViewDate = schedulerInstance?.getStartViewDate();
        const endViewDate = schedulerInstance?.getEndViewDate();

        if (schedulerCurrentDate.getMonth() !== selectedDate.getMonth() ||
            (startViewDate && startViewDate > selectedDate) ||
            (endViewDate && endViewDate < selectedDate)) {
            setSchedulerCurrentDate(selectedDate);
        }
    }, []);

    const resourcesList = useMemo(() => {
        return listItems.reduce(function (res, calendarList) {
            return res.concat(calendarList.items);
        }, []);
    }, [listItems]);

    const MyAppointment = (props) => {
        const appointment = props.data.appointmentData;

        const dayDiff = moment(appointment.end_date).diff(moment(appointment.start_date), 'days');
        const all_day = dayDiff > 0;

        const isExpired = moment().isAfter(moment(appointment.end_date))
        const color = isExpired ? '#DC3522' : 'rgba(51, 51, 51, 0.7)'

        return (
            currentView === 'Үйл явдлаар' ?
                <div className='dx-item-content dx-scheduler-appointment-content'>
                    <div className='dx-scheduler-agenda-appointment-left-layout'>
                        <div className='dx-scheduler-agenda-appointment-marker dx-scheduler-appointment-has-resource-color'></div>
                    </div>
                    <div className='dx-scheduler-agenda-appointment-right-layout'>
                        <div className='dx-scheduler-appointment-title'>{appointment.subject}</div>
                        <div style={{ display: 'flex', fontSize: 12, gap: 20 }}>
                            <div className='dx-scheduler-appointment-content-date' style={{ color }}>
                                {all_day
                                    ? moment(appointment.start_date).format('M/D/YYYY') + ' - ' + moment(appointment.end_date).format('M/D/YYYY')
                                    : moment(appointment.start_date).format('HH:mm') + ' - ' + moment(appointment.end_date).format('HH:mm')
                                }
                            </div>
                            <div>  {appointment.planner_category_id && (
                                'Ангилал: ' +
                                listItems
                                    .flatMap(group => group.items)
                                    .find(item => item.id === appointment.planner_category_id)?.name
                            )}
                            </div>
                        </div>
                    </div>
                </div>
                :
                all_day === true ?
                    <div>
                        {appointment.subject}
                        <span style={{ fontSize: 12, paddingLeft: 30, color }}>{moment(appointment.start_date).format('M/D/YYYY')} - {moment(appointment.end_date).format('M/D/YYYY')}</span>
                    </div>
                    :
                    <div>
                        <div>{appointment.subject}</div>
                        {currentView !== 'Сараар' && <div style={{ fontSize: 12, opacity: .7 }}>
                            {moment(appointment.start_date).format("HH:mm")} - {moment(appointment.end_date).format("HH:mm")}
                        </div>}
                    </div>
        )
    }

    const removeFile = async (id) => {
        try {
            await TaskService.deletePlannerFile(id)
        } catch (err) {
            notify('Файл устгахад алдаа гарлаа', 'error', 3000)
        }
    }

    let tempFiles = [];
    const onAppointmentFormOpening = (e) => {
        const form = e.form;
        const data = e.appointmentData;

        if (data.files && Array.isArray(data.files)) {
            tempFiles = [...data.files];
        }

        form.option('items', [
            {
                dataField: "subject",
                colSpan: 2,
                editorType: "dxTextBox",
                editorOptions: { stylingMode: "underlined" },
                label: { text: "Гарчиг", showColon: false, location: "top" },
                validationRules: [{ type: "required", message: "Гарчиг оруулна уу" }],
            },
            {
                dataField: "start_date",
                editorType: "dxDateBox",
                editorOptions: { stylingMode: "underlined", type: "datetime", displayFormat: "yyyy-MM-dd HH:mm" },
                label: { text: "Эхлэх огноо", showColon: false, location: "top" },
                colSpan: 1,
                validationRules: [{ type: "required", message: "Эхлэх огноо оруулна уу" }],
            },
            {
                dataField: "end_date",
                editorType: "dxDateBox",
                editorOptions: { stylingMode: "underlined", type: "datetime", displayFormat: "yyyy-MM-dd HH:mm" },
                label: { text: "Дуусах огноо", showColon: false, location: "top" },
                colSpan: 1,
                validationRules: [{ type: "required", message: "Дуусах огноо оруулна уу" }],
            },
            {
                dataField: "description",
                editorType: "dxTextArea",
                editorOptions: { stylingMode: "outlined", height: 100 },
                label: { text: "Тайлбар", showColon: false, location: "top" },
                colSpan: 2,
            },
            {
                dataField: "planner_category_id",
                editorType: "dxSelectBox",
                editorOptions: {
                    items: listItems
                        .filter(group => Array.isArray(group.items))
                        .map(group => ({
                            key: group.key,
                            items: group.items.filter(item => item.id !== 1),
                        })),
                    displayExpr: "name",
                    valueExpr: "id",
                    stylingMode: "underlined",
                    grouped: true,
                },
                label: { text: "Ангилал", showColon: false, location: "top" },
                colSpan: 2,
            },
            {
                itemType: "simple",
                dataField: "files",
                colSpan: 2,
                template: (dataField, formItemElement) => {
                    const container = document.createElement("div");
                    const uploaderElement = document.createElement("div");
                    new FileUploader(uploaderElement, {
                        selectButtonText: "Файл хавсаргах",
                        multiple: true,
                        uploadUrl: `${urlServer}/api/uploads/documents`,
                        uploadMode: "instantly",
                        stylingMode: "underlined",
                        accept: 'image/jpg, image/png, .pdf',
                        onValueChanged: async (e) => {
                            const files = e.value;

                            for (let fileData of files) {
                                if (!fileData) continue;
                                if (fileData.size > 10 * 1024 * 1024) continue;

                                const formData = new FormData();

                                if (fileData.size / 1024 > 500 && fileData.type.includes("image")) {
                                    await new Promise((resolve) => {
                                        new Compressor(fileData, {
                                            quality: 0.8,
                                            type: "image/jpeg",
                                            convertTypes: ["image/png", "image/webp"],
                                            convertSize: 500000,
                                            success: async (compressedResult) => {
                                                const arrayBuffer = await compressedResult.arrayBuffer();
                                                const compressedFile = new File([arrayBuffer], fileData.name, {
                                                    type: fileData.type,
                                                });
                                                formData.append("file", compressedFile);
                                                resolve();
                                            },
                                        });
                                    });
                                } else {
                                    formData.append("file", fileData);
                                }

                                const fileRes = await FileServices.uploadFile(formData, 44);

                                if (!data.files) data.files = [];
                                data.files.push({
                                    file_id: fileRes.data.id,
                                    file_name: fileRes.data.file_name,
                                    folder_url: fileRes.data.folder_url,
                                });
                                tempFiles = data.files;
                                form.repaint();
                            }
                        },
                    });

                    container.appendChild(uploaderElement);

                    if (Array.isArray(data.files) && data.files.length > 0) {
                        const listContainer = document.createElement("div");
                        listContainer.className = "file-card-container";

                        data.files.forEach((f, index) => {
                            const file = document.createElement("div");
                            file.className = "file-card";

                            const name = document.createElement("span");
                            name.textContent = `📄 ${f.file_name}`;
                            name.style.cursor = "pointer";
                            name.onclick = () =>
                                window.open(`${urlServer}/api${f.folder_url}`, "_blank");

                            const removeBtn = document.createElement("span");
                            removeBtn.textContent = "✖";
                            removeBtn.className = "remove-btn";
                            removeBtn.style.cursor = "pointer";
                            removeBtn.onclick = () => {
                                removeFile(f.file_id);
                                data.files.splice(index, 1);
                                form.repaint();
                            };

                            file.appendChild(name);
                            file.appendChild(removeBtn);
                            listContainer.appendChild(file);
                        });

                        container.appendChild(listContainer);
                    }

                    return container;
                },
                label: { text: "Хавсаргасан файл", showColon: false, location: "top" },
            }
        ]);

        const popup = e.popup;
        const toolbarItems = popup.option('toolbarItems');
        const doneButton = toolbarItems.find(item => item.shortcut === 'done');
        if (doneButton) {
            doneButton.options = {
                ...(doneButton.options || {}),
                type: 'default',
            };
        }
        popup.option('toolbarItems', toolbarItems);
        e.popup.option("onHiding", () => {
            e.appointmentData.files = tempFiles;
        });

        const editor = form.getEditor("planner_category_id");
        if (editor) {
            const currentValue = data.planner_category_id ?? null;
            editor.option("value", currentValue || 4);  //Ангилагдаагүй default id 
        }
    };

    const onAppointmentUpdating = (e) => {
        if (tempFiles && tempFiles.length > 0) {
            e.newData.files = [...tempFiles];
        }
    };

    const onAppointmentAdded = async ({ appointmentData }) => {
        try {
            const plannerRes = await TaskService.postPlanner({
                action: "create",
                data: appointmentData,
            });

            const plannerId = plannerRes.data.id;

            if (tempFiles?.length) {
                await Promise.all(
                    tempFiles.map(async (file) => {
                        return TaskService.postPlannerFiles({
                            planner_id: plannerId,
                            file_id: file.file_id,
                        });
                    })
                );
            }

            const newPlanner = {
                ...plannerRes.data,
                files: tempFiles || [],
            };

            setTasks(prev => {
                const filtered = prev.filter(t => t.id);
                return [...filtered, newPlanner];
            });

            notify({
                width: "fit-content",
                message: "Амжилттай хадгалагдлаа!",
                type: "success",
                displayTime: 3000,
            });
        } catch (error) {
            console.error("Error submitting planner or files:", error);
        }
    };

    const editCurrentAppointment = async (appointment) => {
        schedulerRef.current?.instance.hideAppointmentTooltip();
        schedulerRef.current?.instance.showAppointmentPopup(appointment, false);
    };

    const deleteAppointment = async (appointment) => {
        try {
            await TaskService.postPlanner({ action: 'delete', data: appointment });
            schedulerRef.current?.instance.deleteAppointment(appointment);
            schedulerRef.current?.instance.hideAppointmentTooltip();
        } catch (error) {
            console.log('Error deleting appointment', error);
        }
    };

    const onAppointmentUpdated = (e) => {
        const id = e.appointmentData.id;
        const updatedData = e.appointmentData;

        if (updateTimeouts.current[id]) {
            clearTimeout(updateTimeouts.current[id]);
        }

        updateTimeouts.current[id] = setTimeout(async () => {
            try {
                await TaskService.postPlanner({ action: 'update', data: updatedData });

                if (updatedData.files?.length) {
                    const newFiles = updatedData.files.filter(f => typeof f.file_id === "string");
                    if (newFiles.length > 0) {
                        await Promise.all(
                            newFiles.map(async (file) => {
                                return TaskService.postPlannerFiles({
                                    planner_id: id,
                                    file_id: file.file_id,
                                });
                            })
                        );
                    }
                }
            } catch (error) {
                console.log('Error updating appointment', error);
            } finally {
                delete updateTimeouts.current[id];
            }
        }, 3000);
    };

    const customizeDateNavigatorText = useCallback((e) => {
        let value;
        const start = moment(e.startDate);
        const end = moment(e.endDate);
        const startWith = moment(schedulerRef.current?.instance.getStartViewDate());
        const endWith = moment(schedulerRef.current?.instance.getEndViewDate());

        switch (currentView) {
            case 'Өдрөөр':
                value = start.format('dddd, ll');
                break;
            case 'Сараар':
                value = start.format('YYYY оны M сар');
                break;
            case 'Үйл явдлаар':
                value = startWith.isSame(endWith, 'month')
                    ? `${startWith.format('ll')} → ${endWith.format('D')}`
                    : `${startWith.format('ll')} → ${endWith.format('ll')}`;
                break;
            default:
                value = start.isSame(end, 'month')
                    ? `${start.format('ll')} → ${end.format('D')}`
                    : `${start.format('ll')} → ${end.format('M сарын D')}`;
                break;
        }
        return value
    }, [currentView, schedulerCurrentDate, date])

    const onAppointmentClick = (e) => {
        if (e.appointmentData.planner_category_id === 1) {
            setTargeted(e.appointmentData);
            setPanelOpened(true)
        }
    }

    const onContentReady = (e) => {
        let toolbarInstance = Toolbar.getInstance(e.element.querySelector(".dx-toolbar"));
        let items = toolbarInstance.option("items");
        const viewSwitcher = items.find(i => i.cssClass === "dx-scheduler-view-switcher");
        if (viewSwitcher) {
            viewSwitcher.widget = "dxButtonGroup";
            toolbarInstance.option("items", items);
        }
    };

    return (
        <div className='view-wrapper view-wrapper-calendar scheduler'>
            <div className='calendar-content'>
                <LeftSidePanel>
                    <div className={isXSmall || isSmall ? 'left-content small' : 'left-content'}>
                        <div className='buttons'>
                            <Button
                                text='Төлөвлөх'
                                icon='add'
                                type='default'
                                onClick={showAppointmentCreationForm}
                            />
                        </div>
                        <div className='calendar'>
                            <Calendar
                                value={date}
                                firstDayOfWeek={1}
                                onValueChange={onSelectedDateChange}
                                showTodayButton={true}
                                minZoomLevel='year'
                            />
                        </div>
                        <CategoryList
                            items={listItems}
                            setListItems={setListItems}
                            selectedItems={selectedItems}
                            setSelectedItems={handleCategoryChange}
                        />
                    </div>
                </LeftSidePanel>
                <div className='scheduler-main-content'>
                    <Scheduler
                        ref={schedulerRef}
                        dataSource={filteredTasks}
                        allDayPanelMode='all'
                        adaptivityEnabled={isXSmall}
                        views={views}
                        defaultCurrentView='workWeek'
                        startDateExpr='start_date'
                        endDateExpr='end_date'
                        textExpr='subject'
                        firstDayOfWeek={1}
                        showCurrentTimeIndicator={true}
                        height='calc(100vh - 80px)'
                        scrolling={true}
                        cellDuration={60}
                        timeCellRender={(e) => moment(e.date).format("HH:mm")}
                        customizeDateNavigatorText={customizeDateNavigatorText}
                        dateCellRender={(e) => {
                            if (currentView === 'Сараар') {
                                return moment(e.date).format('dddd')
                            } else {
                                return moment(e.date).format('dddd D')
                            }
                        }}
                        timeZone='Asia/Ulaanbaatar'
                        currentDate={schedulerCurrentDate}
                        currentView={currentView}
                        onCurrentViewChange={(e) => setCurrentView(e)}
                        useDropDownViewSwitcher={false}
                        appointmentComponent={MyAppointment}
                        onAppointmentFormOpening={onAppointmentFormOpening}
                        onAppointmentUpdating={onAppointmentUpdating}
                        onAppointmentAdded={onAppointmentAdded}
                        onAppointmentTooltipShowing={(e) => {
                            if (e.appointments[0]?.appointmentData?.planner_category_id === 1) e.cancel = true
                        }}
                        onAppointmentDblClick={(e) => {
                            if (e.appointmentData?.planner_category_id === 1) e.cancel = true
                        }}
                        onAppointmentClick={onAppointmentClick}
                        appointmentTooltipRender={({ appointmentData }) => (
                            <TooltipContentTemplate
                                deleteAppointment={deleteAppointment}
                                editCurrentAppointment={editCurrentAppointment}
                                appointmentData={appointmentData}
                            />
                        )}
                        onAppointmentUpdated={onAppointmentUpdated}
                        editing={{
                            allowAdding: true,
                            allowUpdating: true,
                            allowDeleting: true,
                        }}
                        onContentReady={onContentReady}
                    >
                        <Resource
                            dataSource={resourcesList}
                            fieldExpr='planner_category_id'
                            useColorAsDefault={true}
                            colorExpr='color'
                            label='Ангилал'
                        />
                    </Scheduler>
                    <SpeedDialAction
                        icon='add'
                        visible={isXSmall}
                        onClick={showAppointmentCreationForm}
                    />
                </div>
            </div>
            <TaskPanel
                taskId={targeted?.id}
                year={moment(targeted?.start_date).year()}
                isOpened={isPanelOpened}
                view={'scheduler'}
                loadAllData={getScheduleData}
                changePanelPinned={() => console.log()}
                changePanelOpened={changePanelOpened}
            />
        </div>
    );
};
