import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import DataGrid, {
    Column,
    Selection,
} from "devextreme-react/data-grid";
import {Template} from "devextreme-react";
import {numberWithCommas} from "../../../util";
import Button from "devextreme-react/button";

const ExpenseEditRequestDetail = (props) => {
    const [detailData, setDetailData] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const loadDetail = async () => {
        try {
            let r = await PlanService.getExpenseRequestSentOrgDetail(props.selectedData.id);
            setDetailData(r);
        } catch (e) {
            notify(e.response.message || e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadDetail()
    }, [props.selectedData])

    const rendercell = (e) => {
        return (
            <span>{ numberWithCommas((e.data.budget.debit * 1 - e.data.fixed_amount * 1)) }</span>
        )
    }

    const renderdesc = (e) => {
        return (
            <span>{ ((e.data.budget.debit * 1 - e.data.fixed_amount * 1) > 0) ? 'хасах' : 'нэмэх' }</span>
        )
    }

    const customRender = (e) => {
        return numberWithCommas(e.text);
    }

    const onClickSubmit = async () => {
        if (selectedRowKeys.length === 0) {
            return notify('Та сонголт хийгээгүй байна', 'warning', 2000);
        }
        try {
            await PlanService.updateExpenseRequestStatus(selectedRowKeys);
            notify('амжилттай орууллаа', 'success', 2000);
            if(typeof props.onModalCallBack === 'function') {
                props.onModalCallBack();
            }
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    const onSelectionChanged = (e) => {
        e.component.getSelectedRowKeys().done((keys) => {
            keys.forEach((key) => {
                e.component.byKey(key).done((item) => {
                    if (item.is_approved) {
                        e.component.deselectRows(key);
                    } else {
                        // console.log('key -> ');
                        setSelectedRowKeys(oa => [...oa, key])
                    }
                })
            })
        })
    }

    return (
        <div>
            <div style={{ textAlign: 'right' }}>
                <Button
                    icon='check'
                    text="Зөвшөөрөх"
                    type="default"
                    stylingMode="outlined"
                    onClick={onClickSubmit}/>
            </div>
            <DataGrid
                dataSource={detailData}
                keyExpr="id"
                onSelectionChanged={onSelectionChanged}
                selectedRowKeys={selectedRowKeys}
            >
                <Selection mode="multiple" deferred={true} allowSelectAll={false}/>
                <Column caption="Эдийн засгийн ангилал" dataField="budget.economic_category.name"/>
                <Column caption="Санал" dataField="budget_project_detail.amount" cellRender={customRender}/>
                <Column caption="Батлагдсан дүн" dataField="budget.debit" cellRender={customRender}/>
                <Column caption="Гүйцэтгэл өссөн дүнгээр" dataField="fixed_amount" cellRender={customRender}/>
                <Column caption="Гүйлгэн зохицуулах санал" cellTemplate="calcAction"/>
                <Template name="calcAction" render={rendercell}/>
                <Column caption="Тайлбар" cellTemplate="descAction"/>
                <Template name="descAction" render={renderdesc}/>
                <Column caption="Зөвшөөрсөн эсэх" dataField="is_approved"/>
            </DataGrid>
        </div>
    )
}

export default ExpenseEditRequestDetail
