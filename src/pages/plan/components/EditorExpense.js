import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import _ from "lodash";
import {Template, NumberBox} from "devextreme-react";
import {numberWithCommas} from "../../../util";
import DataGrid, {
    Column, Editing
} from 'devextreme-react/data-grid';
import LoadPanelComponent from "../../budget/components/loadPanel";

const EditorExpense = (props) => {
    const [mainData, setMainData] = useState([]);
   // let _hyfen = Array.from(Array(12), (v, index) => index + 1).splice(new Date().getMonth());
    const [insertLoader, setInsertLoader] = useState(false);

    const loadMainData = async () => {
        try {
            let r = await PlanService.retrieveExpenseRequestEditData(props.lastEditData);
            setMainData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        if (!_.isEmpty(props.lastEditData)) {
            loadMainData();
        }
    }, [props.lastEditData])

    const onValueChanged = (cell, e) => {
        cell.setValue(e.value)
    }

    const editorRender = (cell) => {
        const onv = onValueChanged.bind(this, cell)
        return <NumberBox disabled={cell.rowIndex <= new Date().getMonth() ? true : false} defaultValue={cell.rowIndex === new Date().getMonth() ? props.lastEditData.fixed_amount || 0 : cell.value} onValueChanged={onv}/>
    }

    const cellRender = (cell) => {
        return <span>{cell.rowIndex === new Date().getMonth() ? props.lastEditData.fixed_amount || 0 : cell.value}</span>
    }

    const savedData = async (e) => {
        if (e.changes.length === 0) {
            return notify("Заавал өөрчлөлт хийнэ үү.", "warning", 2000);
        }

        try {
            setInsertLoader(true);
            let res = await PlanService.updateBudgetByExpense({rtz: mainData, fixedAmount: props.lastEditData.fixed_amount, statusChangerId: props.lastEditData.id});
            notify(res.message, "success", 2000);
            setInsertLoader(false);
            if (typeof props.onModalCallBack === 'function') {
                props.onModalCallBack();
            }
        } catch (e) {
            setInsertLoader(false);
            notify(e.response.data.message, "error", 3000);
        }
    }

    return (
        <div id="mustLoad">
            <LoadPanelComponent position={{of: '#mustLoad'}} visible={insertLoader} />
            <table style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                <tr>
                    <th>Эдийн засгийн ангилал</th>
                    <th>{new Date().getMonth() + 1} сар дээрх төлөвлөсөн дүн</th>
                    <th>{new Date().getMonth() + 1} сар дээрх гүйцэтгэл</th>
                    <th>Гүйлгэн зохицуулах дүн</th>
                </tr>
                </thead>
                <tbody>
                {!_.isEmpty(props.lastEditData) && <tr>
                    <td>{props.lastEditData.budget.economic_category.name}</td>
                    <td>{numberWithCommas(props.lastEditData.budget.debit, "fixedPoint")}</td>
                    <td>{numberWithCommas(props.lastEditData.fixed_amount, "fixedPoint")}</td>
                    <td>{numberWithCommas(props.lastEditData.budget.debit - props.lastEditData.fixed_amount, "fixedPoint")}</td>
                </tr> }
                </tbody>
            </table>
            <div>
                <DataGrid
                    dataSource={mainData}
                    onSaved={savedData}
                >
                    <Editing
                        mode="batch"
                        allowUpdating={true}
                    />
                    <Column
                        caption="Сар"
                        cellTemplate="colMo"
                    />
                    <Template name="colMo" render={(e) => (
                        <span>{e.rowIndex + 1}</span>
                    )}/>
                    <Column
                        caption="Хуваарь"
                        dataField="debit"
                        editCellRender={editorRender}
                        cellRender={cellRender}
                    />
                    {/*<Summary>*/}
                    {/*    <TotalItem*/}
                    {/*        column="debit"*/}
                    {/*        summaryType="sum"*/}
                    {/*    />*/}
                    {/*</Summary>*/}
                </DataGrid>
            </div>
            {/*<input value={formObj[`month${index+1}`]} onChange={event => { formObj[`month${index+1}`] = event.target.value }} defaultValue={index === new Date().getMonth() ? props.lastEditData.fixed_amount || 0 : item.debit } disabled={index < new Date().getMonth() ? true : false}/>*/}
        </div>
    )
}

export default EditorExpense
