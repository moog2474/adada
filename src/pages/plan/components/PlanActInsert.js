import React, {useState, useEffect, useRef} from "react";
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import Form, {ButtonItem, GroupItem, Label, RequiredRule, SimpleItem} from "devextreme-react/form";
import RefService from "../../../services/api/refs";
import {numberWithCommas} from "../../../util";
import ScrollView from "devextreme-react/scroll-view";
import LoadPanelComponent from "../../budget/components/loadPanel";

const PlanActInsert = (props) => {
    const [months, setMonths] = useState(Array.from(Array(12), (v, index) => index + 1));
    const [mainData, setMainData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [refAgenda, setRefAgenda] = useState([]);
    const [refEvent, setRefEvent] = useState([]);
    const [refEconCat, setRefEconCat] = useState([]);
    let myForm = useRef(null);

    const loadMainData = async () => {
        try {
            setLoader(true);
            const {budget, budgetProject} = props;
            let r = await PlanService.retrieveBudgetDetail(budgetProject.id, budget.agenda_id, budget.event_id, budget.econ_category_id, budgetProject.budget_year);
            let a = await RefService.getAgendas();
            let b = await RefService.getEvents();
            let c = await RefService.getRefEconomicCategory();
            setRefAgenda(a.data);
            setRefEvent(b.data);
            setRefEconCat(c.data);
            setMainData(r);
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        if (props.callAction) {
            loadMainData();
        }
    }, [props.callAction]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoader(true);
        let sumAmt = 0;
        let r;
        for (let i=1; i<13; i++) {
            sumAmt = sumAmt+ (mainData[`month${i}`] * 1)
        }
        let econcatData = refEconCat.find(item => item.id === props.budget.econ_category_id).code
        let doCheck =  econcatData.startsWith('4')
        if(doCheck && econcatData.startsWith('46')){
            doCheck = false
        }
        if(doCheck){
            if(sumAmt !== props.budget.debit * 12)
            {
                setLoader(false);
                return notify("Таны оруулсан нийт дүн төсвийн хуваариас хэтэрсэн байна", "error", 2000);
            }else {
                if (props.planOfferHook) {
                    r = await PlanService.uploadBudgetProjectDetailWithPlanOffer(mainData, props.planOfferHook.id)
                } else {
                    r = await PlanService.uploadBudgetProjectDetail(mainData);
                }
                setLoader(false);
                notify(r, "success", 2000)
            }
        }else {
            if (sumAmt > props.budget.debit) {
                setLoader(false);
                return notify("Таны оруулсан нийт дүн төсвийн хуваариас хэтэрсэн байна", "error", 2000);
            } else if(sumAmt < props.budget.debit) {
                setLoader(false);
                return notify("Таны оруулсан нийт дүн төсвийн хуваариас бага байна", "error", 2000);
            } else {
                if (props.planOfferHook) {
                    r = await PlanService.uploadBudgetProjectDetailWithPlanOffer(mainData, props.planOfferHook.id)
                } else {
                    r = await PlanService.uploadBudgetProjectDetail(mainData);
                }
                setLoader(false);
                notify(r, "success", 2000)
            }
        }

        if (typeof props.onEditCallBack === 'function') {
            props.onEditCallBack();
        }
    }

    const equalize = () => {
        let econcatData = refEconCat.find(item => item.id === props.budget.econ_category_id).code
            if( econcatData.startsWith('4')){
                if( econcatData.startsWith('46')){
                    for (let i=1; i<13; i++) {
                        setMainData(prevData => ({...prevData, [`month${i}`]: i === 12 ? props.budget.debit * 1 :  0}));
                    }
                }else {
                    let amt =props.budget.debit * 1
                    for (let i=1; i<13; i++) {
                        setMainData(prevData => ({...prevData, [`month${i}`]: amt}));
                    }
                }

            }else {
                let amt = (props.budget.debit / 12).toFixed(0 ) * 1
                let amt12 =((props.budget.debit * 1) - (amt * 11))

                if(amt12 < 0){
                    amt = 0
                    amt12 = props.budget.debit * 1
                }
                for (let i=1; i<13; i++) {
                    setMainData(prevData => ({...prevData, [`month${i}`]: i === 12 ? amt12 : amt}));
                }
            }

    }

    return (
        <ScrollView>
            <div>
                <LoadPanelComponent visible={loader} />

                <form onSubmit={handleSubmit}>
                    <Form
                        formData={mainData}
                        ref={myForm}
                    >
                        {props.planOfferHook &&
                            <GroupItem caption="ТЕЗ-с ирсэн санал">
                                <p><span style={{ fontWeight: 'bold' }}>Тайлбар:</span> {props.planOfferHook.description}</p>
                            </GroupItem>
                        }
                        <GroupItem colCount={3}>
                            <div className="col-sm-12">
                                <div className="row">
                                    <div className="col-6">
                                        <div className="row">
                                            <div className="col-3">
                                                <label><span>Тулах дүн:</span></label>
                                            </div>
                                            <div className="col-9">
                                                <span><b>{numberWithCommas(props.budget.debit, "fixedPoint")}</b></span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row">
                                            <div className="col-3">
                                                <label><span>Хөтөлбөр:</span></label>
                                            </div>
                                            <div className="col-9">
                                                <span><b>{refAgenda && refAgenda.length !== 0 && refAgenda.find(item => item.id === props.budget.agenda_id).name}</b></span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row">
                                            <div className="col-3">
                                                <label><span>Зориулалт:</span></label>
                                            </div>
                                            <div className="col-9">
                                                <span><b>{refEvent && refEvent.length !== 0 && refEvent.find(item => item.id === props.budget.event_id).name}</b></span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="row">
                                            <div className="col-3">
                                                <label><span>Эдийн засгийн ангилал:</span></label>
                                            </div>
                                            <div className="col-9">
                                                <span><b>{refEconCat && refEconCat.length !== 0 && refEconCat.find(item => item.id === props.budget.econ_category_id).name}</b></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <br/>
                            </div>
                        </GroupItem>
                        <GroupItem colCount={3}>
                            {months.map((item, index) => (
                                <SimpleItem key={index} dataField={`month${item}`} editorType="dxNumberBox" editorOptions={{ format: '#,##0.##' }}>
                                    <Label text={`${item}-р сар`}/>
                                    <RequiredRule message="Оруулна уу"/>
                                </SimpleItem>
                            ))}
                        </GroupItem>
                        <ButtonItem
                            buttonOptions={{ text: 'Бүх саруудад хуваарилах', useSubmitBehavior: false, onClick: equalize, width: '27%' }}
                        />
                        <ButtonItem
                            buttonOptions={{ text: 'Хадгалах', type: 'success', useSubmitBehavior: true, width: '27%' }}
                        />
                    </Form>
                </form>
            </div>
        </ScrollView>
    )
}

export default PlanActInsert
