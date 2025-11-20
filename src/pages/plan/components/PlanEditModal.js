import React, {useState, useEffect} from "react";
import Form, { SimpleItem, ButtonItem, RequiredRule, Label, GroupItem } from "devextreme-react/form"
import notify from "devextreme/ui/notify";
import RefService from "../../../services/api/refs";
import PlanService from "../../../services/api/plan";
import LoadPanelComponent from "../../budget/components/loadPanel";

const PlanEditModal = (props) => {
    const [months, setMonths] = useState(Array.from(Array(12), (v, index) => index + 1));
    const [formData, setFormData] = useState({});
    const [refAgenda, setRefAgenda] = useState([]);
    const [refEvent, setRefEvent] = useState([]);
    const [refEconCat, setRefEconCat] = useState([]);
    const [initialDescription, setInitialDescription] = useState(null);
    const [loader, setLoader] = useState(false);

    const loadMainData = async (e) => {
        try {
            setLoader(true);
            let a = await RefService.getAgendas();
            setRefAgenda(a.data);
            let b = await RefService.getEvents();
            setRefEvent(b.data);
            let c = await RefService.getRefEconomicCategory();
            setRefEconCat(c.data);

            let z = await PlanService.getPlanOfferByDetailedParams(props.selectedBudgetPlan.id, props.chosenRow.agenda_id, props.chosenRow.event_id, props.chosenRow.econ_category_id);
            setInitialDescription(z && z.description)
            setLoader(false);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            await PlanService.uploadPlanOffer(formData);
            notify("Санал орууллаа", "success", 2000);
            if (typeof props.editModalCallBack === 'function') {
                props.editModalCallBack();
            }
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        // console.log('props -> ', props);
        if (props.callAction) {
            loadMainData();
            setFormData({
                eId: props.chosenRow.event_id,
                aId: props.chosenRow.agenda_id,
                ecId: props.chosenRow.econ_category_id,
                bpId: props.selectedBudgetPlan.id,
            });
        }
    },[props.callAction])

    return (
        <div>
            <LoadPanelComponent visible={loader} />

            <table style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                <tr>
                    <th>Хөтөлбөр</th>
                    <th>Зориулалт</th>
                    <th>Эдийн засгийн ангилал</th>
                </tr>
                </thead>
                <tbody>
                <tr>
                    <td>{refAgenda && refAgenda.length != 0 && refAgenda.find(item => item.id === props.chosenRow.agenda_id).name}</td>
                    <td>{refEvent && refEvent.length != 0 && refEvent.find(item => item.id === props.chosenRow.event_id).name}</td>
                    <td>{refEconCat && refEconCat.length != 0 && refEconCat.find(item => item.id === props.chosenRow.econ_category_id).name}</td>
                </tr>
                </tbody>
            </table>
            <div style={{ padding: '10px 0 0 50px' }}>
                <Form
                    formData={props.chosenRow}
                >
                    <GroupItem colCount={3}>
                        {months.map((item, index) => (
                            <SimpleItem key={index} dataField={`month${item}`} editorOptions={{ disabled: true }}>
                                <Label text={`${item}-р сар`}/>
                            </SimpleItem>
                        ))}
                    </GroupItem>
                </Form>
            </div>
            <div style={{ padding: '10px 0 0 45px' }}>
                <form onSubmit={handleSubmit}>
                    <Form
                        formData={formData}
                    >
                        <SimpleItem dataField="description" editorType="dxTextArea" editorOptions={{ value: initialDescription, height: '100' }}>
                            <Label text="Санал"/>
                            <RequiredRule/>
                        </SimpleItem>
                        <ButtonItem
                            buttonOptions={{ text: 'Санал илгээх', type: 'default', useSubmitBehavior: true, width: '27%' }}
                        />
                    </Form>
                </form>
            </div>
        </div>
    )
}

export default PlanEditModal
