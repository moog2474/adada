
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from 'devextreme-react/button';
import { ScrollView } from 'devextreme-react/scroll-view';
import Toolbar, { Item as ToolbarItem } from 'devextreme-react/toolbar';
import Accordion, { Item as AccordionItem } from 'devextreme-react/accordion';
import { CardActivities, CardNotes } from '../..';
import { getSizeQualifier, useScreenSize } from '../../../util/media-query';
import Form, { Item as FormItem, GroupItem, ColCountByScreen } from 'devextreme-react/form';
import SelectBox from 'devextreme-react/select-box';
import TextArea from 'devextreme-react/text-area';
import TagBox from 'devextreme-react/tag-box';
import { FormDateBox } from '../../utils/form-datebox/FormDateBox';
import { FormCheckList } from '../../utils/form-checklist/FormCheckList';
import { FormTextbox } from '../../utils/form-textbox/FormTextBox';
import { DropDownBox, DropDownButton, FileUploader, TreeView, ValidationGroup } from 'devextreme-react';
import notify from 'devextreme/ui/notify';
import { PRIORITY_ITEMS, STATUS_ITEMS, TASK_LABELS } from '../../../util';
import { editFieldRender, priorityFieldRender, priorityItemRender, renderDepartmentTag, renderWorkerItem, statusItemRender } from '../../../util/statusIndicatorRenderMethods';
import { isEqual, pick } from 'lodash';
import TaskService from '../../../services/api/task';
import './TaskPanel.scss'
import { urlServer } from '../../../shared/lib/request';


const items = [
    { id: 1, name: 'Засах', icon: 'edit', visible: false },
    { id: 2, name: 'Устгах', icon: 'remove' },
];

const normalizeTask = (obj) => {
    if (!obj) return {};
    return {
        ...pick(obj, [
            'task_parent_id',
            'task_subject',
            'task_start_date',
            'task_end_date',
            'task_status',
            'task_priority',
            'task_completion',
            'task_details_info',
            'checklist',
            'label_ids',
            'department_ids',
            'worker_ids',
        ]),
        worker_ids: [...(obj.worker_ids || [])].sort(),
        department_ids: [...(obj.department_ids || [])].sort(),
        label_ids: [...(obj.label_ids || [])].sort(),
        files: [...(obj.files || [])].sort(),
        checklist: (obj.checklist || [])
            .map(c => ({
                id: c.id,
                item_text: c.item_text?.trim() || '',
                is_completed: !!c.is_completed,
            }))
            .sort((a, b) => a.id - b.id),
    };
};
const isTaskChanged = (formData, originalData) => {
    return isEqual(normalizeTask(formData), normalizeTask(originalData));
};

export const TaskPanelDetails = ({ data, tasks, isOpened, changePanelOpened, onDataChanged, changePanelPinned, workers, departments, loadAllData, loadTask, view }) => {
    const [isPinned, setIsPinned] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [disable, setDisable] = useState(true)
    const { isLarge, isMedium } = useScreenSize();
    const [formData, setFormData] = useState(data);
    const [originalData, setOriginalData] = useState(data);
    const [orgWorkers, setOrgWorkers] = useState(workers)
    const [parentTasks, setParentTasks] = useState(tasks || [])
    const [allowedDates, setAllowedDates] = useState({})
    const [removedIds, setRemovedIds] = useState([])
    const treeRef = useRef(null)

    useEffect(() => {
        let d = tasks?.filter(e => e?.id !== formData?.id)
        let c = d.map((e) => {
            let validate = formData.task_start_date < e.task_start_date || formData.task_end_date > e.task_end_date
            return {
                ...e,
                disabled: validate
            }
        })
        setParentTasks(c);
        const parentTask = tasks?.find(task => task.id === data.task_parent_id);
        if (parentTask) {
            const { task_start_date, task_end_date } = parentTask;
            setAllowedDates({
                min: task_start_date,
                max: task_end_date,
            });
        } else {
            setAllowedDates({
                min: undefined,
                max: undefined,
            });
        }
    }, [tasks, data?.id]);

    useEffect(() => {
        setFormData(data);
        setOriginalData({
            ...data,
            checklist: data.checklist?.map(c => ({ ...c })) || [],
        });
    }, []);

    const updateField = (field) => (value) => {
        const newData = { ...formData, [field]: value };
        onDataChanged(newData);
        setFormData(newData);
        setDisable(isTaskChanged(newData, originalData))
    };

    useEffect(() => {
        if (formData?.department_ids?.length > 0) {
            setOrgWorkers(workers.filter(e => formData.department_ids.includes(e.department_id)));
        } else {
            setOrgWorkers(workers);
        }
    }, [formData.department_ids, workers]);

    const renderWorker = useCallback((e) => renderWorkerItem(e), []);
    const renderWorkerTag = useCallback((e) => renderWorkerItem(e, '5px 2px 0 0'), []);
    const renderDepTag = useCallback((e) => renderDepartmentTag(e, '5px 2px 0 0'), []);
    const renderTaskItem = useCallback((item) => <div>{item.task_subject}</div>, []);

    const syncTreeViewSelection = (e) => {
        const tView = (e.component.selectItem && e.component) || (treeRef.current && treeRef.current.instance);
        if (tView) {
            if (e.value === null) {
                tView.unselectAll();
                updateField('task_parent_id')(e.value)
            } else {
                const values = e.value || formData.task_parent_id;
                tView.selectItem(values)
            }
        }
        if (e.value !== undefined) {
            updateField('task_parent_id')(e.value)
        }
    }

    useEffect(() => {
        changePanelPinned();
    }, [isPinned]);

    const onPinClick = useCallback(() => {
        setIsPinned(!isPinned);
    }, [isPinned]);

    const onClosePanelClick = useCallback(() => {
        setIsPinned(false);
        setIsEditing(false)
        setRemovedIds([])
        changePanelOpened(false);
    }, []);

    const toggleEditHandler = useCallback(() => {
        setIsEditing(!isEditing);
    }, [isEditing]);

    const cancelHandler = useCallback(() => {
        toggleEditHandler();
        const clonedOriginal = {
            ...originalData,
            checklist: originalData.checklist.map(c => ({ ...c })),
        };
        setFormData(clonedOriginal);
        setRemovedIds([])
        setDisable(true)
    }, [originalData, toggleEditHandler, setDisable]);

    const onSaveClick = async ({ validationGroup }) => {
        try {
            if (!validationGroup.validate().isValid) return;
            const formDataToSend = new FormData();
            (formData.files || []).forEach(file => {
                if (file instanceof File) {
                    formDataToSend.append('files', file);
                }
            });
            Object.entries(data).forEach(([key, value]) => {
                if (Array.isArray(value) || typeof value === 'object') {
                    formDataToSend.append(key, JSON.stringify(value));
                } else {
                    formDataToSend.append(key, value);
                }
            });

            formDataToSend.append('removedIds', JSON.stringify(removedIds));
            const r = await TaskService.taskAction('update', formDataToSend)
            if (r.code === 200) {
                notify('Амжилттай заслаа', 'success', 3000)
                setIsEditing(!isEditing);
                setDisable(!disable)
                setRemovedIds([])
                loadAllData()
                loadTask()
            }
        } catch (err) {
            notify('Засах явцад алдаа гарлаа', "error", 3000)
        }
    };

    const renderCustomOpportunities = useCallback(() => {
        return (<CardNotes items={data?.notes} task_id={data?.id} loadData={loadTask} isEditing={!isEditing} />)
    }, [data, isEditing]);

    const renderCustomActivities = useCallback(() => {
        return (<CardActivities activities={data?.activities} />);
    }, [data]);

    const handleChecklistChange = (updatedChecklist, completionPercent) => {
        const newData = {
            ...formData,
            checklist: updatedChecklist,
            task_completion: completionPercent
        };
        setFormData(newData);
        onDataChanged(newData);
        setDisable(isTaskChanged(newData, originalData))
    };

    const handleValueChanged = useCallback((e) => {
        const file = e[0];
        if (file && file.size > 5000000) {
            notify({ message: `Оруулсан файлын хэмжээ 5MB-аас их байна`, width: 500, type: 'warning', duration: 3000 }, { direction: 'left-push', position: 'top right' });
            return
        }
        setFormData((prev) => ({
            ...prev,
            files: [...prev.files, file]
        }))
        setDisable(false)
    }, [formData]);

    const handlePreview = (file) => {
        if (!file) return;

        if (typeof file === 'string') {
            const url = `${urlServer}/api/uploads/tasks/task/${file}`;
            window.open(url, '_blank');
            return;
        }
        if (file instanceof File) {
            const fileType = file.type || 'application/octet-stream';
            const reader = new FileReader();

            reader.onload = (e) => {
                if (fileType.startsWith('image/')) {
                    const imgWindow = window.open('', '_blank');
                    if (imgWindow) {
                        imgWindow.document.write(`<img src="${e.target.result}" style="max-width:100%;height:auto;">`);
                        imgWindow.document.title = file.name;
                    }
                } else {
                    const blob = new Blob([e.target.result], { type: fileType });
                    const url = URL.createObjectURL(blob);
                    window.open(url, '_blank');
                }
            };

            if (fileType.startsWith('image/')) {
                reader.readAsDataURL(file);
            } else {
                reader.readAsArrayBuffer(file);
            }
        } else {
            console.warn('Unsupported file type:', file);
        }
    }

    const removeFiles = useCallback((file) => {
        const updatedFiles = (formData.files || []).filter(f => {
            if (file.id) return f.id !== file.id;
            const fileNameMatches = f.file_name ? f.file_name === file.file_name : f.name === file.name;
            const fileModifiedMatches = f.lastModified ? f.lastModified === file.lastModified : true;
            return !(fileNameMatches && fileModifiedMatches);
        });

        if (file.id) {
            setRemovedIds(prev => [...prev, file.file_id])
        }
        updateField('files')(updatedFiles);
    }, [formData])


    return (
        <div id='contact-panel' className={`panel ${isOpened ? 'open' : ''} ${isPinned && (isLarge || isMedium) ? 'pin' : ''}`}>
            <div className='data-wrapper'>
                <Toolbar className='panel-toolbar'>
                    <ToolbarItem
                        location='before'
                        visible={isLarge || isMedium}
                    >
                        <Button
                            icon={isPinned ? 'pin' : 'unpin'}
                            stylingMode='text'
                            visible={view === 'pin' ? true : false}
                            onClick={onPinClick}
                        />
                    </ToolbarItem>
                    <ToolbarItem location='after' visible={!isEditing}>
                        <Button icon='edit' stylingMode='text' onClick={toggleEditHandler} />
                    </ToolbarItem>
                    <ToolbarItem location='after' visible={isEditing}>
                        <Button icon='save' disabled={disable} stylingMode='text' onClick={onSaveClick} />
                    </ToolbarItem>
                    <ToolbarItem location='after' visible={isEditing}>
                        <Button icon='undo' stylingMode='text' onClick={cancelHandler} />
                    </ToolbarItem>
                    <ToolbarItem location='after'>
                        <Button
                            icon='close'
                            stylingMode='text'
                            onClick={onClosePanelClick}
                        />
                    </ToolbarItem>
                </Toolbar>
                <ScrollView className='panel-scroll'>
                    <ValidationGroup>
                        <div className='data-part border'>
                            <Form
                                className={`plain-styled-form ${!isEditing ? ' view-mode' : ''}`}
                                screenByWidth={getSizeQualifier}
                            >
                                <FormItem colSpan={2}>
                                    <DropDownBox
                                        label="Үндсэн ажил"
                                        labelMode='floating'
                                        value={formData.task_parent_id || null}
                                        valueExpr='id'
                                        displayExpr='task_subject'
                                        readOnly={!isEditing}
                                        showClearButton={true}
                                        stylingMode="underlined"
                                        dropDownOptions={{ height: 400 }}
                                        dataSource={parentTasks}
                                        onValueChanged={syncTreeViewSelection}
                                        contentRender={() => (
                                            <TreeView
                                                ref={treeRef}
                                                dataSource={parentTasks}
                                                keyExpr="id"
                                                parentIdExpr="task_parent_id"
                                                displayExpr="task_subject"
                                                selectionMode="single"
                                                selectByClick={true}
                                                dataStructure="plain"
                                                noDataText="Мэдээлэл хоосон байна"
                                                searchEnabled={true}
                                                expandNodesRecursive={true}
                                                onContentReady={syncTreeViewSelection}
                                                showCheckBoxesMode='normal'
                                                onItemSelectionChanged={(e) => {
                                                    let aa = e.component.getSelectedNodeKeys()
                                                    if (aa.length > 0) {
                                                        updateField('task_parent_id')(aa[0])
                                                    } else {
                                                        updateField('task_parent_id')(null)
                                                    }
                                                }}
                                                itemRender={renderTaskItem}
                                            />
                                        )}
                                    />
                                </FormItem>
                                <FormItem colSpan={2}>
                                    <FormTextbox
                                        label='Ажлын нэр'
                                        value={formData.task_subject}
                                        isEditing={!isEditing}
                                        onValueChange={updateField('task_subject')}
                                    />
                                </FormItem>
                                <FormItem colSpan={2}>
                                    <TagBox
                                        dataSource={TASK_LABELS}
                                        valueExpr="id"
                                        displayExpr="name"
                                        placeholder=''
                                        label='Ажлын төрөл'
                                        labelMode='floating'
                                        readOnly={!isEditing}
                                        value={formData.label_ids}
                                        searchEnabled
                                        stylingMode="underlined"
                                        onValueChange={updateField('label_ids')}
                                        listOptions={{
                                            pageLoadMode: "scrollBottom",
                                            showScrollbar: "always",
                                            useNativeScrolling: true,
                                            scrolling: { mode: "virtual" }
                                        }}
                                    >
                                    </TagBox>
                                </FormItem>

                                <GroupItem itemType='group'>
                                    <ColCountByScreen xs={1} sm={2} md={2} lg={2} />
                                    <FormItem colSpan={2}>
                                        <TagBox
                                            dataSource={departments}
                                            valueExpr="id"
                                            displayExpr="name"
                                            placeholder=''
                                            label='Алба хэлтэс'
                                            labelMode='floating'
                                            readOnly={!isEditing}
                                            value={formData.department_ids}
                                            searchEnabled
                                            stylingMode="underlined"
                                            applyValueMode='useButtons'
                                            onValueChange={updateField('department_ids')}
                                            listOptions={{
                                                pageLoadMode: "scrollBottom",
                                                showScrollbar: "always",
                                                useNativeScrolling: true,
                                                scrolling: { mode: "virtual" }
                                            }}
                                            tagRender={(item) => renderDepTag(item)}
                                        />
                                    </FormItem>

                                    <FormItem cssClass='accent' colSpan={2}>
                                        <TagBox
                                            dataSource={orgWorkers}
                                            valueExpr="id"
                                            placeholder=''
                                            label='Ажилтан сонгох'
                                            labelMode='floating'
                                            displayExpr="name"
                                            value={formData.worker_ids}
                                            readOnly={!isEditing}
                                            searchEnabled
                                            stylingMode="underlined"
                                            onValueChange={updateField('worker_ids')}
                                            dropDownOptions={{
                                                maxHeight: 500
                                            }}
                                            listOptions={{
                                                pageLoadMode: "scrollBottom",
                                                showScrollbar: "always",
                                                useNativeScrolling: true,
                                                scrolling: { mode: "virtual" }
                                            }}
                                            applyValueMode='useButtons'
                                            itemRender={(e) => renderWorker(e)}
                                            tagRender={(e) => renderWorkerTag(e, '5px 2px 0 0')}
                                        />
                                    </FormItem>

                                    <FormItem>
                                        <SelectBox
                                            label='Ач холбогдол'
                                            labelMode='floating'
                                            value={formData.task_priority}
                                            valueExpr='id'
                                            displayExpr='name'
                                            items={PRIORITY_ITEMS}
                                            readOnly={!isEditing}
                                            stylingMode='underlined'
                                            fieldRender={priorityFieldRender}
                                            itemRender={priorityItemRender}
                                            onValueChange={updateField('task_priority')}
                                        />
                                    </FormItem>
                                    <FormItem>
                                        <SelectBox
                                            label='Төлөв'
                                            labelMode='floating'
                                            value={formData.task_status}
                                            items={STATUS_ITEMS}
                                            valueExpr='id'
                                            displayExpr='name'
                                            readOnly={!isEditing}
                                            stylingMode='underlined'
                                            fieldRender={editFieldRender}
                                            itemRender={statusItemRender}
                                            onValueChange={updateField('task_status')}
                                        />
                                    </FormItem>
                                    <FormItem>
                                        <FormDateBox
                                            value={formData.task_start_date}
                                            readOnly={!isEditing}
                                            name='Set Start Date'
                                            allowedDate={{
                                                min: allowedDates.min,
                                                max: formData.task_end_date || allowedDates.max,
                                            }}
                                            label='Эхлэх огноо'
                                            onValueChange={(date) => {
                                                updateField('task_start_date')(date)
                                                if (formData.task_end_date && date > formData.task_end_date) {
                                                    updateField('task_end_date')(null)
                                                }
                                            }}
                                        />
                                    </FormItem>
                                    <FormItem>
                                        <FormDateBox
                                            value={formData.task_end_date}
                                            readOnly={!isEditing}
                                            name='Set Due Date'
                                            allowedDate={{
                                                min: formData.task_start_date || allowedDates.min,
                                                max: allowedDates.max,
                                            }}
                                            label='Дуусах огноо'
                                            onValueChange={updateField('task_end_date')}
                                        />
                                    </FormItem>
                                </GroupItem>
                                <FormItem colSpan={2}>
                                    <div className='textArea'>
                                        <TextArea
                                            label='Тайлбар'
                                            labelMode='floating'
                                            readOnly={!isEditing}
                                            value={formData.task_details_info}
                                            stylingMode='underlined'
                                            maxHeight={150}
                                            autoResizeEnabled
                                            maxLength={500}
                                            valueChangeEvent='keyup'
                                            onValueChange={updateField('task_details_info')}
                                        />
                                        <div className="char-counter">
                                            {(formData.task_details_info?.length ?? 0)} / {500}
                                        </div>
                                    </div>
                                </FormItem>
                                <FormItem colSpan={2}>
                                    <FormCheckList
                                        readOnly={!isEditing}
                                        onChange={handleChecklistChange}
                                        checklist={formData.checklist}
                                        val={formData.task_completion}
                                    />
                                </FormItem>
                                <FormItem colSpan={2}>
                                    <div className='files'>
                                        <span className='title'>Хавсаргасан файл</span>
                                        {(formData.files || []).map((e, index) => {
                                            const cleanName = e?.name?.replace(/^\d+-/, "");
                                            return (
                                                <div className='file-card' key={`${e.name}.${index}}`} onClick={(el) => {
                                                    el.stopPropagation()
                                                    handlePreview(e?.id ? e.name : e)
                                                }}>
                                                    <div className='file-info'>
                                                        <span class="file-icon">📄</span>
                                                        <span>{cleanName}</span>
                                                    </div>
                                                    <DropDownButton
                                                        stylingMode='text'
                                                        icon="more"
                                                        useSelectMode={false}
                                                        showArrowIcon={false}
                                                        dropDownOptions={{ width: 100 }}
                                                        disabled={!isEditing}
                                                        keyExpr='id'
                                                        displayExpr='name'
                                                        items={items}
                                                        onButtonClick={(event) => {
                                                            event.event.stopPropagation()
                                                        }}
                                                        onItemClick={(event) => {
                                                            event.event.stopPropagation()
                                                            removeFiles(e)
                                                        }}
                                                    />
                                                </div>)
                                        })}
                                        <FileUploader
                                            readOnly={!isEditing}
                                            showFileList={false}
                                            maxFileSize={5000000}
                                            disabled={formData?.files?.length > 4}
                                            accept='image/jpg, image/png, .pdf'
                                            className='file-uploader'
                                            uploadMode='useForm'
                                            selectButtonText='Файл хавсаргах'
                                            onValueChange={handleValueChanged}
                                        />


                                    </div>
                                </FormItem>
                            </Form>
                        </div>
                    </ValidationGroup>
                    <div className='data-part'>
                        <Accordion multiple collapsible>
                            <AccordionItem title='Тэмдэглэл' render={renderCustomOpportunities} />
                            <AccordionItem title='Үйлдэл' render={renderCustomActivities} />
                        </Accordion>
                    </div>
                </ScrollView>
            </div>
        </div>
    );
};
