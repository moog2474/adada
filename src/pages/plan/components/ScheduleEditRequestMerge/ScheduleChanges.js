import React, {useContext, useEffect, useState} from "react";
import DataGrid, {
    Column, Editing,
    FilterRow,Lookup,
    Grouping,
    GroupPanel,
    Summary,
    TotalItem
} from "devextreme-react/data-grid";
import {Export} from "devextreme-react/chart";
import { numberWithCommas } from "../../../../util";
import Button from "devextreme-react/button";
import {GroupItem} from "devextreme-react/form";
import { urlServer } from "../../../../shared/lib/request";

const ScheduleChanges= ({request}) => {

    const [requestStatus, setRequestStatus] = useState(null)

    useEffect(()=>{
        console.log("request info with", request)
    },[])

    const cellPrepared = (e) => {
        if (e.rowType === "data") {
            if (e.column.caption === "1-p cap" && e.data.value > 0) {
                e.cellElement.style.cssText = "color: white; backgroundColor: red";
            }
        }
    }

    const DiffCell = (cellData) => {
        let gridData = cellData.data[cellData.column.caption.toLowerCase().replace('-p cap', '')]
        if (gridData !== undefined) {
            return (
                <div className={gridData.change > 0 ? 'inc' : 'dec'}>
                    <div className="current-value">{numberWithCommas(gridData.value)}</div>
                    {gridData.change !== 0 &&
                        <div className="diff">{numberWithCommas(gridData.value + gridData.change)}</div>}
                </div>
            );
        } else {
            <div className="current-value">0</div>
        }
    }

    const customizedBold = (data) => {
        return (
            <span style={{fontWeight: 'bold'}}>{data.text}</span>
        )
    }

    return (
            <DataGrid dataSource={[]} hoverStateEnabled={true}
                                    allowColumnResizing={true}
                                    noDataText = 'Дата байхгүй байна.'
                                    columnAutoWidth={true} onCellPrepared={cellPrepared}>
                <GroupPanel visible={true}/>
                <Export enabled={true}/>
                <FilterRow visible={true}/>
                <Grouping autoExpandAll={true}/>
                <Column dataField="agenda_data" caption="Хөтөлбөр" groupIndex={0}/>
                <Column dataField="event_data" caption="Зориулалт" groupIndex={1}/>
                <Column dataField="econ_category_code" caption="ЭЗА" dataType="number"/>
                <Column dataField="econ_category_name" caption="Үзүүлэлт" dataType="text"/>
                <Column dataField="debit" format="#,##0.00" alignment="right" dataType="number" caption="Дүн" width={110} cellRender={customizedBold}/>
                {/* {months.map((item, index) => (
                    <Column key={index} alignment="right" dataField={`${item}[value]`} caption={`${item}-p cap`}
                            width={110} cellRender={DiffCell}/>
                ))} */}
                <Summary>
                    <GroupItem column="debit" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <GroupItem column="1" summaryType="sum" valueFormat="currency" displayFormat="Total: {0}"/>
                    <TotalItem column="debit" summaryType="sum" displayFormat="Нийт төсөв: {0}"
                                valueFormat="#,##0.00"/>
                    <TotalItem column="1" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="2" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="3" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="4" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="5" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="6" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="7" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="8" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="9" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="10" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="11" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                    <TotalItem column="12" summaryType="sum" displayFormat="{0}" valueFormat="#,##0.00"/>
                </Summary>
            </DataGrid>
    )
}

export default ScheduleChanges
