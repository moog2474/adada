import React, { useCallback, useEffect, useRef, useState } from 'react';


import Form, { SimpleItem, GroupItem, ColCountByScreen, RequiredRule } from 'devextreme-react/form';

import SelectBox from 'devextreme-react/select-box';
import TextArea from 'devextreme-react/text-area';
import TagBox from 'devextreme-react/tag-box';

import { FormTextbox } from '../../utils/form-textbox/FormTextBox';
import { FormDateBox } from '../../utils/form-datebox/FormDateBox';
import { FormCheckList } from '../../utils/form-checklist/FormCheckList';

import { PRIORITY_ITEMS, STATUS_ITEMS, TASK_LABELS } from '../../../util';
import { editFieldRender, statusItemRender, priorityFieldRender, priorityItemRender, renderWorkerItem, renderDepartmentTag } from '../../../util/statusIndicatorRenderMethods';
import './TaskForm.scss';
import { getSizeQualifier } from '../../../util/media-query';
import { DropDownBox, TreeView, Validator } from 'devextreme-react';


export const TaskFormDetails = ({ editing, data, departments, tasks, onDataChanged, workers }) => {
  const [formData, setFormData] = useState({ ...data })
  const [orgWorkers, setOrgWorkers] = useState(workers)
  const [parentTasks, setParentTasks] = useState(tasks || [])
  const [allowedDates, setAllowedDates] = useState({})
  const treeRef = useRef(null)

  useEffect(() => {
    setParentTasks(tasks);
    const parentTask = tasks?.find(task => task.id === data.task_parent_id);
    setAllowedDates({
      min: parentTask?.task_start_date ?? undefined,
      max: parentTask?.task_end_date ?? undefined,
    });
  }, [tasks, data.task_parent_id]);

  useEffect(() => {
    setFormData({ ...data });
  }, [data]);

  const updateField = (field) => (value) => {
    const newData = { ...formData, [field]: value };
    onDataChanged(newData);
    setFormData(newData);
  };

  useEffect(() => {
    if (!workers) return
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

  const syncTreeViewSelection = useCallback((e) => {
    const tView = (e.component?.selectItem && e.component) || treeRef.current?.instance;
    if (!tView) return;

    if (e.value === null) {
      tView.unselectAll();
    } else {
      tView.selectItem(e.value);
    }
    if (e.value !== undefined) {
      updateField('task_parent_id')(e.value)
    }
  }, [formData.task_parent_id])

  return (
    <Form
      className={`plain-styled-form task-form-details`}
      screenByWidth={getSizeQualifier}
    >
      <SimpleItem colSpan={2}>
        <DropDownBox
          label="Үндсэн ажил"
          value={formData.task_parent_id}
          valueExpr='id'
          displayExpr='task_subject'
          showClearButton={true}
          stylingMode="underlined"
          labelMode='floating'
          dropDownOptions={{ height: 400 }}
          dataSource={parentTasks}
          onValueChanged={syncTreeViewSelection}
          contentRender={() => (
            <TreeView
              ref={treeRef}
              dataSource={parentTasks}
              selectedItem={formData.task_parent_id}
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
      </SimpleItem>
      <SimpleItem colSpan={2}>
        <FormTextbox
          label='Ажлын нэр'
          value={formData.task_subject}
          isEditing={!editing}
          onValueChange={updateField('task_subject')}
        />
      </SimpleItem>
      <SimpleItem colSpan={2}>
        <TagBox
          dataSource={TASK_LABELS}
          valueExpr="id"
          displayExpr="name"
          placeholder=''
          label='Ажлын төрөл'
          labelMode='floating'
          value={formData.label_ids}
          searchEnabled
          stylingMode="underlined"
          onValueChange={updateField('label_ids')}
        >
        </TagBox>
      </SimpleItem>

      <GroupItem itemType='group'>
        <ColCountByScreen xs={1} sm={2} md={2} lg={2} />
        <SimpleItem colSpan={2}>
          <TagBox
            dataSource={departments}
            valueExpr="id"
            displayExpr="name"
            placeholder=''
            label='Алба хэлтэс'
            labelMode='floating'
            applyValueMode='useButtons' dasasdas
            value={formData.department_ids}
            searchEnabled
            stylingMode="underlined"
            onValueChange={updateField('department_ids')}
            tagRender={(item) => renderDepTag(item)}
          />
        </SimpleItem>

        <SimpleItem cssClass='accent' colSpan={2}>
          <TagBox
            dataSource={orgWorkers}
            valueExpr="id"
            placeholder=''
            label='Ажилтан сонгох'
            labelMode='floating'
            displayExpr="name"
            value={formData.worker_ids}
            searchEnabled
            stylingMode="underlined"
            onValueChange={updateField('worker_ids')}
            dropDownOptions={{
              maxHeight: 500
            }}
            applyValueMode='useButtons'
            itemRender={(e) => renderWorker(e)}
            tagRender={(e) => renderWorkerTag(e, '5px 2px 0 0')}
          />
        </SimpleItem>

        <SimpleItem>
          <SelectBox
            label='Ач холбогдол'
            labelMode='floating'
            value={formData.task_priority}
            valueExpr='id'
            displayExpr='name'
            items={PRIORITY_ITEMS}
            stylingMode='underlined'
            fieldRender={priorityFieldRender}
            itemRender={priorityItemRender}
            onValueChange={updateField('task_priority')}
          >
            <Validator>
              <RequiredRule message='Ач холбогдол сонгоно уу' />
            </Validator>
          </SelectBox>
        </SimpleItem>
        <SimpleItem>
          <SelectBox
            label='Төлөв'
            labelMode='floating'
            value={formData.task_status}
            items={STATUS_ITEMS}
            valueExpr='id'
            displayExpr='name'
            stylingMode='underlined'
            fieldRender={editFieldRender}
            itemRender={statusItemRender}
            onValueChange={updateField('task_status')}
          />
        </SimpleItem>
        <SimpleItem>
          <FormDateBox
            value={formData.task_start_date}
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
        </SimpleItem>
        <SimpleItem>
          <FormDateBox
            value={formData.task_end_date}
            name='Set Due Date'
            allowedDate={{
              min: formData.task_start_date || allowedDates.min,
              max: allowedDates.max,
            }}
            label='Дуусах огноо'
            onValueChange={updateField('task_end_date')}
          />
        </SimpleItem>
      </GroupItem>
      <SimpleItem colSpan={2}>
        <div className='textArea'>
          <TextArea
            label='Тайлбар'
            labelMode='floating'
            value={formData.task_details_info}
            stylingMode='underlined'
            autoResizeEnabled
            maxHeight={150}
            maxLength={500}
            valueChangeEvent='keyup'
            onValueChange={updateField('task_details_info')}
          />
          <div className="char-counter">
            {(formData.task_details_info?.length ?? 0)} / {500}
          </div>
        </div>
      </SimpleItem>
      <SimpleItem colSpan={2}>
        <FormCheckList
          onChange={updateField('checklist')}
          checklist={formData.checklist}
        />
      </SimpleItem>
    </Form>
  );
}
