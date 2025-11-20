import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  DataGrid, Column, Selection, Sorting, HeaderFilter,
  RequiredRule, Paging, Pager, Scrolling, LoadPanel,
  Lookup,
  ColumnChooser
} from 'devextreme-react/data-grid';
import { StatusIndicator, renderWorkerItem } from '../../../util/statusIndicatorRenderMethods';

import './TaskListGrid.scss';
import { PRIORITY_ITEMS, STATUS_ITEMS } from '../../../util';
import { Tooltip } from 'antd';
import { useBreakPoint } from '../../../hooks/useBreakPoint';
import moment from 'moment';

moment.locale('mn')

const priorityCellRender = ({ text }) => {
  return <StatusIndicator text={`| ${text}`} />;
};
const CellComponent = ({ data }) => {
  let filtered = STATUS_ITEMS.filter(e => e.id == data.value)
  return <StatusIndicator text={filtered[0]?.name} />
};

export const TaskListGrid = React.forwardRef(({ dataSource, workers, setPanelOpened, setTaskId }, ref) => {
  const [data, setData] = useState();
  const { height } = useBreakPoint()

  useEffect(() => {
    setData(dataSource);
  }, [dataSource]);

  const filteredWorkersForHeader = useMemo(() => {
    if (!data || !workers) return [];
    const workerIdsInData = new Set();
    data.forEach(d => d.worker_ids?.forEach(id => workerIdsInData.add(id)));
    return workers
      .filter(w => workerIdsInData.has(w.id))
      .map(w => ({ value: w.id, text: w.name }));
  }, [data, workers]);

  const onCellPrepared = (e) => {
    let style = e.cellElement.style
    style.fontSize = '14px'
    style.verticalAlign = 'middle'
    if (e.rowType === 'header') {
      style.color = 'black'
      style.fontWeight = 'bold'
      style.height = '50px'
      style.backgroundColor = '#f7f7f7'
    }
  }

  const onRowClick = useCallback(({ data }) => {
    setTaskId(data.id);
    setPanelOpened(true);
  }, []);

  const getFilterData = (options) => {
    options.dataSource.postProcess = (results) => {
      let changed = results[0]?.items?.map((e) => {
        return {
          ...e,
          text: moment(new Date(e.value)).format('MMM')
        }
      })
      let data = [{
        ...results[0],
        items: changed
      }]
      return data
    };
  }

  return (
    <div>
      <DataGrid
        className='planning-grid theme-dependent'
        ref={ref}
        dataSource={data}
        columnAutoWidth
        hoverStateEnabled
        showBorders
        showRowLines
        showColumnLines={false}
        onCellPrepared={onCellPrepared}
        height={height - 150}
        noDataText='Ажил байгүй байна'
        onRowClick={onRowClick}>
        <LoadPanel enabled={false} />
        <Scrolling mode='virtual' rowRenderingMode='virtual' />
        <Paging defaultPageSize={15} />
        <Pager visible showPageSizeSelector />
        <Selection selectAllMode='allPages' showCheckBoxesMode='always' mode='multiple' />
        <HeaderFilter visible />
        <Sorting mode='multiple' />
        <ColumnChooser
          search={true}
          mode="dragAndDrop"
          title={'Багана сонгох'}
        />

        <Column dataField='task_subject' caption='Ажлын нэр' width={250} hidingPriority={7}>
          <RequiredRule />
        </Column>
        <Column dataField='task_priority' caption='Ач холбогдол' cellRender={priorityCellRender} hidingPriority={4}>
          <RequiredRule />
          <Lookup
            dataSource={PRIORITY_ITEMS}
            valueExpr="id"
            displayExpr="name"
          />
          <HeaderFilter
            search={false}
            dataSource={(options) => {
              options.dataSource.postProcess = (results) => {
                return results.filter((item) => item.value !== null && item.value !== undefined && item.value !== "");
              };
            }}
          />
        </Column>
        <Column dataField='task_start_date' caption='Эхлэх огноо' dataType='date' sortOrder='desc' format='yyyy-MM-dd' hidingPriority={2}>
          <RequiredRule />
          <HeaderFilter dataSource={getFilterData} />
        </Column>
        <Column dataField='task_end_date' caption='Дуусах огноо' dataType='date' format='yyyy-MM-dd' hidingPriority={1}>
          <RequiredRule />
          <HeaderFilter dataSource={getFilterData}/>
        </Column>
        <Column
          dataField='worker_ids'
          caption='Ажилтан'
          hidingPriority={5}
          headerFilter={{ dataSource: filteredWorkersForHeader }}
          calculateFilterExpression={(filterValue, selectedFilterOperation) => {
            if (!filterValue || !selectedFilterOperation) return null;
            return ["worker_ids", "contains", filterValue];
          }}

          cellRender={({ value }) => {
            if (value.length === 0) return '-';
            const selectedWorkers = workers.filter(el => value.includes(el.id));
            let num = value && value.length > 1 ? value.length - 1 : 0
            return (
              <div style={{ display: "flex", gap: "6px", alignItems:'center' }}>
                  <Tooltip key={selectedWorkers[0]?.id} title={selectedWorkers[0]?.name}>
                    {renderWorkerItem(selectedWorkers[0], '0')}
                  </Tooltip>
                  {num > 0 && <span>+{num}</span>}
              </div>
            );
          }}
        >
        </Column>
        <Column dataField='task_status' caption='Төлөв' minWidth={120} cellComponent={CellComponent} hidingPriority={3}>
          <RequiredRule />
          <Lookup
            dataSource={STATUS_ITEMS}
            valueExpr="id"
            displayExpr="name"
          />
          <HeaderFilter
            search={false}
            dataSource={(options) => {
              options.dataSource.postProcess = (results) => {
                return results.filter((item) => item.value !== null && item.value !== undefined && item.value !== "");
              };
            }}
          />
        </Column>
      </DataGrid>
    </div>
  );
});
