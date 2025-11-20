import React, {useState, useEffect, useContext} from "react";
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import DataGrid, {Column, Lookup, FilterRow, Export, Paging} from "devextreme-react/data-grid";
import {budgetProjectStatus} from "../../proposal/static/data";
import {Template} from "devextreme-react";
import { Button } from 'devextreme-react/button';
import RefService from "../../../services/api/refs";
import {useHistory} from "react-router-dom";
import { custom } from "devextreme/ui/dialog";
import _ from 'lodash'
import moment from 'moment';
import LoadPanelComponent from "../../budget/components/loadPanel";
import {UserContext} from "../../../hooks/UserContext";
import * as Excel from "exceljs";
import {saveAs} from "file-saver-es";

const UnitedPlans = (props) => {
    let l = 0;
    const [mainData, setMainData] = useState([]);
    const [orgs, setOrgs] = useState([]);
    const [loader, setLoader] = useState(false);
    const [economicCategoryArray, setEconomicCategoryArray] = useState([]);
    const {user} = useContext(UserContext);

    const history = useHistory();

    const loadAllBudgetPlans = async () => {
        try {
            setLoader(true);
            let r = await PlanService.retrieveAllBudgetPlans(props.selectedYear);
            let o = await PlanService.refOrgs();
            setOrgs(o);
            setMainData(r);
            setLoader(false);
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const loadRefEconomicCategory = async () => {
        const result = await RefService.getRefEconomicCategory();
        setEconomicCategoryArray(result.data);
    }

    useEffect(() => {
        loadAllBudgetPlans();
        loadRefEconomicCategory();
    }, [l, props.selectedYear]);

    const renderStatusCell = (data) => {
        return <span className={`plan-status status-${data.data.budget_project_status_id}`}>{data.displayValue}</span>
    }

    const goDetail = (e) => {
        const location = {
            pathname: '/plan/offer',
            state: {selectedBudgetPlan: e.data, econCategory: economicCategoryArray}
        }
        history.push(location);
    }

    const decideBudgetPlan = async (e, isApprove) => {
        let selectedOrg = _.find(orgs, {id: e.data.org_id}) || {};
        try {
            let text;
            let decision;
            let message;
            if (isApprove) {
                text = 'төсвийн хуваарийг зөвшөөрөх уу?';
                decision = e.data.budget_project_status_id === 3 ? 2 : 6;
                message = 'Төсвийн хуваарийг зөвшөөрлөө';
            } else {
                text = 'төсвийн хуваарийг цуцлах уу?';
                decision = e.data.budget_project_status_id === 3 ? 5 :4;
                message = 'Төсвийн хуваарийг цуцаллаа';
            }

            let result = custom({
                title: "Баталгаажуулалт",
                messageHtml: `<i>${selectedOrg['aimag.name']} </br><b>${selectedOrg.name}</b>-н </br> ${text}</i>`,
                buttons: [
                    {
                        text: 'Тийм',
                        onClick: (e) => {
                            return { buttonText: e.component.option('text') }
                        }
                    },
                    {
                        text: 'Үгүй',
                        onClick: (e) => {
                            return { buttonText: e.component.option('text') }
                        }
                    }
                ]
            });
            result.show().then(async (dialogResult) => {
                setLoader(true);
                if (dialogResult.buttonText === 'Тийм') {
                    let r = await PlanService.decideBudgetPlan(e.data.id, decision, e.data);
                    setLoader(false);
                    notify(message, "success", 3000);
                    loadAllBudgetPlans();
                    loadRefEconomicCategory();
                }
                setLoader(false)
            })
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const renderCustomTmp = (options) => {
        return (
            <React.Fragment>
                <Button stylingMode="outlined" style={{margin: 2}} icon="menu" onClick={() => goDetail(options)} hint="Дэлгэрэнгүй"/>

                {options.data.budget_project_status_id === 2 && user.organization.obt_id === 1 &&
                <React.Fragment>
                    <Button stylingMode="outlined" style={{margin: 2}} type="success" icon="check" onClick={() => decideBudgetPlan(options, true)} hint="Зөвшөөрөх"/>
                    <Button stylingMode="outlined" style={{margin: 2}} type="danger" icon="remove" onClick={() => decideBudgetPlan(options, false)} hint="Татгалзах"/>
                </React.Fragment>
                }

                {options.data.budget_project_status_id === 3 && user.organization.obt_id === 2 &&
                <React.Fragment>
                    <Button stylingMode="outlined" style={{margin: 2}} type="success" icon="check" onClick={() => decideBudgetPlan(options, true)} hint="Зөвшөөрөх"/>
                    <Button stylingMode="outlined" style={{margin: 2}} type="danger" icon="remove" onClick={() => decideBudgetPlan(options, false)} hint="Татгалзах"/>
                </React.Fragment>
                }
            </React.Fragment>
        )
    }

    const org_name = (org) => {
        return `${org.name}`
    }

    const calculateCellValue = (data) => {
        if (data.updatedAt) {
            return moment(data.updatedAt).format('YYYY-MM-DD');
        } else {
            return moment(data.createdAt).format('YYYY-MM-DD');
        }
    }

    const getTextVal = (item) => {
        let text = '';
        if (item.econ_category_code === 0) {
            if (item.econ_category_code_4 === 0) {
                if (item.econ_category_code_3 === 0) {
                    if (item.econ_category_code_2 === 0) {
                        if (item.econ_category_code_1 === 0) {
                            if (item.event_code === 0) {
                                if (item.agenda_code === 0) {
                                    text = item.org_code * 1
                                } else {
                                    text = item.agenda_code.toString().substr(0,6) * 1
                                }
                            } else {
                                text = item.event_code
                            }
                        } else {
                            text = item.econ_category_code_1
                        }
                    } else {
                        text = item.econ_category_code_2
                    }
                } else {
                    text = item.econ_category_code_3
                }

            } else {
                text = item.econ_category_code_4
            }

        } else {
            text = item.econ_category_code
        }
        return text;
    }
    const exportManualXlsGrids = async () => {
        setLoader(true);
        try{
            let data = await PlanService.generatePlanExelData(props.selectedYear)
            const workbook = new Excel.Workbook();
            const worksheet = workbook.addWorksheet('Хуваарийн задаргаа');
            worksheet.getRows()
            worksheet.columns = [
                {header: 'Нэр',         key: 'name',    width: 20},
                {header: 'Код',         key: 'code2',    width: 20},
                {header: 'Жилээр',      key: 'byYear',  width: 20},
                {header: '1-р сар',     key: 'month1',  width: 20},
                {header: '2-р сар',     key: 'month2',  width: 20},
                {header: '3-р сар',     key: 'month3',  width: 20},
                {header: '4-р сар',     key: 'month4',  width: 20},
                {header: '5-р сар',     key: 'month5',  width: 20},
                {header: '6-р сар',     key: 'month6',  width: 20},
                {header: '7-р сар',     key: 'month7',  width: 20},
                {header: '8-р сар',     key: 'month8',  width: 20},
                {header: '9-р сар',     key: 'month9',  width: 20},
                {header: '10-р сар',    key: 'month10', width: 20},
                {header: '11-р сар',    key: 'month11', width: 20},
                {header: '12-р сар',    key: 'month12', width: 20},
                {header: 'Код',         key: 'code',    width: 20},
                {header: 'Хөтөлбөр',    key: 'agenda_code', width: 20},
                {header: 'Зориулалт',   key: 'event_code',  width: 20},
                {header: 'ЭЗА',         key: 'econ_category_code',    width: 20},
                {header: 'ЭЗА 1',       key: 'econ_category_code_1',  width: 20},
                {header: 'ЭЗА 2',       key: 'econ_category_code_2',  width: 20},
                {header: 'ЭЗА 3',       key: 'econ_category_code_3',  width: 20},
                {header: 'ЭЗА 4',       key: 'econ_category_code_4',  width: 20},

            ];
            data.forEach(function (item) {
                let rwTmp = {
                    name: item.name,
                    code2:getTextVal(item),
                    byYear: item.byYear * 1,
                    month1: item.month1 * 1,
                    month2: item.month2 * 1,
                    month3: item.month3 * 1,
                    month4: item.month4 * 1,
                    month5: item.month5 * 1,
                    month6: item.month6 * 1,
                    month7: item.month7 * 1,
                    month8: item.month8 * 1,
                    month9: item.month9 * 1,
                    month10: item.month10 * 1,
                    month11: item.month11 * 1,
                    month12: item.month12 * 1,
                    code: item.code,
                    agenda_code: item.agenda_code.toString().substr(0,6) * 1,
                    event_code: item.event_code,
                    econ_category_code: item.econ_category_code,
                    econ_category_code_1: item.econ_category_code_1,
                    econ_category_code_2: item.econ_category_code_2,
                    econ_category_code_3: item.econ_category_code_3,
                    econ_category_code_4: item.econ_category_code_4
                }

                worksheet.addRow(rwTmp)
            })
            const buffer = await workbook.xlsx.writeBuffer();
            const fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            const fileExtension = '.xlsx';
            const blob = new Blob([buffer], {type: fileType});
            saveAs(blob, 'Хуваарийн мэдээлэл ' + fileExtension);
            await workbook.xlsx.writeFile('export.xlsx');
            setLoader(false);
        }catch (e) {
            setLoader(false);
        }


    }


    return (
        <div id="decisionLoader">
            <LoadPanelComponent position={{of: '#decisionLoader'}} visible={loader} />

            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
                <Button text="Татах" icon="xlsxfile" type="default" stylingMode="outlined" onClick={exportManualXlsGrids} />
            </div>

            <DataGrid dataSource={mainData}>
                <Paging defaultPageSize={5}/>
                <FilterRow visible={true}/>
                <Column caption="Огноо" width={100} dataType="date" dataField="createdAt" format="yyyy-MM-dd"/>
                <Column dataField="org_id" caption="Байгууллага"><Lookup dataSource={orgs} valueExpr="id" displayExpr={org_name}/></Column>
                <Column dataField="budget_project_status_id" caption="Төлөв" cellRender={renderStatusCell} width={200}><Lookup dataSource={budgetProjectStatus} valueExpr="value" displayExpr="name"/></Column>
                <Column alignment="right" caption="Үйлдэл" cellTemplate="cmTmp" width={140}/>
                <Template name="cmTmp" render={renderCustomTmp}/>
            </DataGrid>
        </div>
    )
}

export default UnitedPlans;
