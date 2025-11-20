import React, {useState, useEffect} from "react";
import moment from "moment";
import PlanService from "../../../services/api/plan";
import notify from "devextreme/ui/notify";
import {numberWithCommas} from "../../../util";
import DataGrid, {Column, Editing, RequiredRule, PatternRule, CustomRule, Summary, TotalItem} from "devextreme-react/data-grid";
import ScrollView from "devextreme-react/scroll-view";
import {confirm} from "devextreme/ui/dialog";
import {Template} from "devextreme-react";
import LoadPanelComponent from "../../budget/components/loadPanel";

const PlanEditRequest = (props) => {
    const [currentMonth, setCurrentMonth] = useState(new moment().month() + 1);
    const [formData, setFormData] = useState([]);
    const [dummyObject, setDummyObject] = useState({});
    const [insertionLoader, setInsertionLoader] = useState(false);

    const loadFormData = async () => {
        try {
            let r = await PlanService.getCurrentMonthEditRequest(props.selectedBudgetPlan.id, currentMonth);
            setFormData(r);
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const customRender = (e) => {
        return numberWithCommas(e.text);
    }

    const renderEditTemplate = (e) => {
        e.data.myCustomSubstractValue = dummyObject[`val${e.rowIndex}`]
        return (
            <span>{e.data.myCustomSubstractValue ? numberWithCommas(e.data.myCustomSubstractValue) : 0}</span>
            // <span>{dummyObject[`val${e.rowIndex}`]}</span>
        )
    }

    const savedData = async (e) => {
        if (e.changes.length != 0) {
            let {changes} = e;
            let res = confirm('<i>Та ганцхан удаа илгээх боломжтой итгэлтэй байна уу?</i>', 'Баталгаажуулалт');

            res.then( async(rp) => {
                if (rp) {
                    setInsertionLoader(true);
                    try {
                        let r = await PlanService.uploadExpenseRequest(changes);
                        notify(r.message, "success", 2000);
                        setInsertionLoader(false);
                        if (typeof props.editRequestCallback === 'function') {
                            props.editRequestCallback();
                        }
                    } catch (e) {
                        setInsertionLoader(false);
                        notify(e.response.data || e.message, "error", 2000);
                    }
                }
            });
        }
    }

    const onEditorPreparing = (e) => {
        let onValueChangedHandler = e.editorOptions.onValueChanged;
        let {rowIndex} = e.row;
        let budgetDebit = e.row.data.budget.debit;
        let {data} = e.row
        e.editorOptions.onValueChanged = (e) => {
            // data.myCustomSubstractValue = budgetDebit * 1 - e.value * 1
            setDummyObject(prevState => ({ ...prevState, [`val${rowIndex}`]: budgetDebit * 1 - e.value * 1 }))
            onValueChangedHandler(e);
        }
    }

    const customValidationCallback = (e) => {
        return e.value * 1 !== 0;
    }

    const customizedSummary = (data) => {
        return `Нийт: ${numberWithCommas(data.value)}`
    }

    useEffect(() => {
        if (props.deps) {
            loadFormData();
            setDummyObject({});
        }
    }, [props.deps])

    return (
        <ScrollView id="hereYouLoad">
            <LoadPanelComponent position={{of: '#hereYouLoad'}} visible={insertionLoader} />

            <DataGrid
                dataSource={formData}
                onSaved={savedData}
                onEditorPreparing={onEditorPreparing}
            >
                <Editing
                    mode="batch"
                    allowUpdating={true}
                />
                <Column dataField="economic_category.name" caption="Эдийн засгийн ангилал" allowEditing={false}/>
                <Column dataField="amount" caption="Төлөвлөсөн дүн" cellRender={customRender} allowEditing={false}/>
                <Column dataField="budget.debit" caption="Батлагдсан дүн" cellRender={customRender} allowEditing={false}/>
                <Column dataField="executionAmount" caption={'Гүйцэтгэл өссөн дүнгээр ' + currentMonth + ' сар'} cellRender={customRender}>
                    <RequiredRule message="Дүн хоосон байж болохгүй"/>
                    <PatternRule pattern="^\d+$" message="Утга сөрөг байж болохгүй"/>
                    <CustomRule message="Утга 0 байж болохгүй" validationCallback={customValidationCallback}/>
                </Column>
                <Column caption={'Бүлэг дотор гүйлгэн зохицуулах санал'} cellTemplate="editTemplate" allowEditing={false}/>
                <Template name="editTemplate" render={renderEditTemplate}/>
                <Summary>
                    <TotalItem column="amount" summaryType="sum" customizeText={customizedSummary}/>
                    <TotalItem column="budget.debit" summaryType="sum" customizeText={customizedSummary}/>
                </Summary>
            </DataGrid>
        </ScrollView>
    )
}

export default PlanEditRequest
