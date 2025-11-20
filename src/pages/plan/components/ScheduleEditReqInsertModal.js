import React, {useEffect, useState} from "react";
import notify from "devextreme/ui/notify";
import SelectBox from "devextreme-react/select-box";
import BudgetService from "../../../services/api/budget";
import PlanService from "../../../services/api/plan";
import {CURRENT_YEAR} from "../../../shared/constants";
import DataGrid, {Column, Editing,Paging} from "devextreme-react/data-grid";
import {numberWithCommas} from "../../../util";
import ScrollView from "devextreme-react/scroll-view";
import Button from "devextreme-react/button";
import TextBox from "devextreme-react/text-box";
import ScheduleService from "../../../services/api/scheduleService";
import {confirm} from "devextreme/ui/dialog";
import {useHistory} from "react-router-dom";
import {NumberBox} from "devextreme-react/number-box";

const ScheduleEditReqInsertModal = (props) => {
    const [months] = useState(Array.from(Array(12), (v, index) => index + 1));
    let history = useHistory();

    const [selectedOrg, setSelectedOrg] = useState(null);
    const current_year = CURRENT_YEAR;
    const [agenda, setDataByAgenda] = useState([]);
    const [selectedAgenda, setSelectedAgenda] = useState([]);
    const [selectedEconCat, setSelectedEconCat] = useState([]);
    const [eventData, setDataEvent] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [data, setData] = useState([]);
    const [toMonth, setToMonth] = useState([]);
    const [transferAmt, setTransferAmt] = useState(null);
    const [tranComment, setTranComment] = useState(null);
    const [econCat, setEconCat] = useState(null);
    const [sendRequest, setSendRequest] = useState([])
    const [sendRequestDtl,setSendRequestDtl] = useState([]);
    const loadOrgAgenda = async (data) => {
        try {

            setSelectedOrg(data.value)
            let result = []

            if(props.user.organization.obt_id === 3){
                result.push(props.chosenAgenda)
            }else
                result = await PlanService.retrieveByAgendaDetail(current_year, data.value.id)
            setDataByAgenda(result);

            await loadBudgetData("empty", "empty")

        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const setEventOnChange = async (e) => {
        setSelectedEvent(e.value)
        await loadBudgetData(selectedAgenda.id, e.value.id)

        const econResult = await PlanService.retrieveEconCategoryByAgendaEvent(current_year, selectedOrg.id, selectedAgenda.id, e.value.id)
        setEconCat(econResult);

    }


    const setAgendaOnChange = async (e) => {
        setSelectedAgenda(e.value)
        await getEventDataByAgenda(e.value.id)
        await loadBudgetData(e.value.id, "empty")
    }

    const loadBudgetData = async (agId, evid) => {
        try {
            let r = await BudgetService.getBudgetScheduleInfo(current_year, selectedOrg.id, agId, evid);
            setData(r);
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const getEventDataByAgenda = async (agId) => {
        let result = []

        if(props.user.organization.obt_id === 3){
            result.push(props.chosenEvent)
        }else
            result = await PlanService.retrieveByEventDetailByAgenda(current_year, selectedOrg.id, agId)

        setDataEvent(result);
    }

    useEffect(() => {
        console.log(props.fromOrg);
    }, [props.pageType])

    const customRender = (e) => {
        return numberWithCommas(e.text);
    }

    const saveRequest = async () => {
        const date = new Date();//new e.changes[0].data.docdate;
        const curr_month = (date.getMonth() + 1);

        if (curr_month >= toMonth){
            notify('Өнгөрсөн саруудад шилжүүлэг хийх боломжгүй', 'warning', 2000)
            return;
        }

        let data = {
            fromOrgName: props.fromOrg.organization_name,
            fromOrg: props.fromOrg.id,
            fromAgenda: props.chosenAgenda.id,
            fromAgendaName: props.chosenAgenda.name,
            fromEvent: props.chosenEvent.id,
            fromEventName: props.chosenEvent.name,
            fromEcon: props.chosenEcon.id,
            fromEconName: props.chosenEcon.name,
            fromMonth: props.chosenMonth,
            toOrg: selectedOrg.id,
            toOrgName: selectedOrg.aimag_name +' - '+ selectedOrg.organization_name,
            toAgenda: selectedAgenda.id,
            toAgendaName: selectedAgenda.name,
            toEvent: selectedEvent.id,
            toEventName: selectedEvent.name,
            toEcon: selectedEconCat.id,
            toEconName: selectedEconCat.name,
            toMonth: toMonth,
            transferAmt: transferAmt,
            tranComment: tranComment,
            year: current_year
        }

        await setSendRequestDtl(prevState => [...prevState, data])
        setSendRequest(sendRequestDtl)

    }
    const sendRequestAPI = async () => {
        let request = []
        let childList = []
        let parent = []
        let totalAmt = 0;
        let to_orgs = []
        sendRequestDtl.forEach(function (value) {
            let child = {
                from_org_id: value.fromOrg,
                from_agenda_id: value.fromAgenda,
                from_event_id: value.fromEvent,
                from_econ_id: value.fromEcon,
                from_month: value.fromMonth,
                to_org_id: value.toOrg,
                to_agenda_id: value.toAgenda,
                to_event_id: value.toEvent,
                to_econ_id: value.toEcon,
                to_month: value.toMonth,
                transfer_amt: value.transferAmt,
                transfer_comment: value.tranComment,
                budget_year: value.year
            }
            to_orgs.push({id: value.toOrg, orgname: value.toOrgName})
            totalAmt = parseInt(totalAmt) + parseInt(value.transferAmt)
            childList.push(child)
        })

        if(props.requestedAmt < totalAmt){
            return notify("Оруулсан дүнгийн нийлбэр илүү байна", "error", 3000);
        }

        parent= {
            request_type: props.reqType,
            from_org_id: props.user.organization.id,
            to_org: to_orgs,
            transfer_amt: totalAmt,
            budget_year: current_year,
            decision: {},
            request_note: props.tranNote
        }
        let result = confirm("<i>Хуваарь өөрчлөх хүсэлт илгээх үү?</i>", "Баталгаажуулалт");

        result.then( async (dialogResult) => {
            if ( dialogResult) {
                try {
                    let send = await ScheduleService.addRequests({
                        "parent": parent,
                        "child": childList
                    })
                    // console.log(send.success);
                    if(send.success){
                        history.push('/plan');
                    }

                } catch (e) {
                    notify(`Алдаа гарлаа`, 'error');
                }
            }
        });


    }
    const toMonthChange = (e) => {
            setToMonth(e.value);
    }

    return (
        <ScrollView id="hereYouLoad">

            <div className="row">
                <div className="col-6" style={{padding: '10px'}}>
                    <div className="card">
                        <div className="card-header">
                            <span>Шилжүүлэгч</span>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-4">
                                    <label>Байгууллага:</label>
                                </div>
                                <div className="col-8">
                                    {/*<label>{props.user.organization}</label>*/}
                                    <label>{props.user.organization.aimag_name} - {props.user.organization.name}</label>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Хөтөлбөр:</label>
                                </div>
                                <div className="col-8">
                                    {props.chosenAgenda &&
                                    <label>{props.chosenAgenda.name}</label>
                                    }
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Зориулалт:</label>
                                </div>
                                <div className="col-8">
                                    {props.chosenEvent &&
                                    <label>{props.chosenEvent.name}</label>
                                    }
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Эдийн засгийн ангилал:</label>
                                </div>
                                <div className="col-8">
                                    {props.chosenEcon &&
                                    <label>{props.chosenEcon.name}</label>
                                    }
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Шилжүүлэх дүн:</label>
                                </div>
                                <div className="col-8">
                                    {props.requestedAmt &&
                                    <label>{numberWithCommas(props.requestedAmt)} </label>
                                    }
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-4">
                                    <label>Сар сонгох:</label>
                                </div>
                                <div className="col-8">
                                    {props.chosenMonth &&
                                        <label>{props.chosenMonth} </label>
                                    }
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-4">
                                    <label>Шилжүүлгийн тайлбар:</label>
                                </div>
                                <div className="col-8">
                                    {props.tranNote &&
                                        <label>{props.tranNote} </label>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-6" style={{padding: '10px'}}>
                    <div className="card">
                        <div className="card-header">
                            <span>Хүлээн авагч</span>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-4">
                                    <label>Байгууллага:</label>
                                </div>
                                <div className="col-8">
                                    <SelectBox width={'100%'} style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                               dataSource={props.organizationList}
                                               searchEnabled={true}
                                               onValueChanged={(e) => loadOrgAgenda(e)}
                                               placeholder="Байгууллага сонгох"
                                               displayExpr={(item) => {
                                                   return item && `${item.aimag_name} - ${item.organization_name}`
                                               }}/>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Хөтөлбөр:</label>
                                </div>
                                <div className="col-8">
                                    <SelectBox width={'100%'}
                                               style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                               searchEnabled={true}
                                               dataSource={agenda} onValueChanged={(e) => setAgendaOnChange(e)}
                                               defaultValue={agenda[0]}
                                               placeholder="Хөтөлбөр сонгоно уу" displayExpr="name"/>
                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Зориулалт:</label>
                                </div>
                                <div className="col-8">
                                    {eventData &&
                                    <SelectBox width={'100%'} style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                               searchEnabled={true}
                                               dataSource={eventData}
                                               onValueChanged={(e) => setEventOnChange(e)}
                                               placeholder="Зориулалт сонгоно уу" displayExpr="name"/>}

                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Эдийн засгийн ангилал:</label>
                                </div>
                                <div className="col-8">
                                    {econCat &&
                                    <SelectBox width={'100%'} style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                               searchEnabled={true}
                                               dataSource={econCat}
                                               onValueChanged={(e) => setSelectedEconCat(e.value)}
                                               placeholder="Зориулалт сонгоно уу" displayExpr="name"/>}

                                </div>
                            </div>
                            <div className="row">
                            <div className="col-4">
                                <label>Сар сонгох:</label>
                            </div>
                            <div className="col-8">
                                <SelectBox dataSource={props.selectMonth}
                                           width={'100%'}
                                           style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                           value={toMonth} displayExpr="data"
                                           valueExpr="value"
                                           onValueChanged={toMonthChange} />
                            </div>
                        </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Хүлээн авах дүн:</label>
                                </div>
                                <div className="col-8">
                                    <NumberBox
                                        value={transferAmt}
                                        type='number'
                                        format="#,##0.00"
                                        width={'100%'}
                                        placeholder='Хүлээн авах дүн...'
                                        style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                        onValueChanged={e => setTransferAmt(e.value)}
                                        maxLength={4000}
                                        valueChangeEvent="keyup"
                                    />

                                </div>
                            </div>
                            <div className="row">
                                <div className="col-4">
                                    <label>Тайлбар:</label>
                                </div>
                                <div className="col-8">
                                    <TextBox
                                        value={tranComment}
                                        type='number'
                                        width={'100%'}
                                        placeholder='Тайлбар...'
                                        style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                        onValueChanged={e => setTranComment(e.value)}
                                        maxLength={4000}
                                        valueChangeEvent="keyup"
                                    />
                                </div>
                            </div>

                        </div>
                        <div className='card-footer'>
                            <Button className='assist-button' icon='rename' text={'хүсэлт хадгалах'} onClick={() => saveRequest()}/>
                        </div>
                    </div>
                </div>

                {sendRequestDtl.length > 0 &&
                    <div className="card">
                        <div className="card-body" style={{width: '100%'}}>
                            <DataGrid dataSource={sendRequestDtl}
                                      rowAlternationEnabled={true}
                                      showBorders={true}
                                      wordWrapEnabled={true}
                                      allowColumnResizing={true}
                                      allowColumnReordering={true}>
                                <Editing
                                    allowUpdating={true}
                                    allowDeleting={true}
                                    mode="row"
                                    useIcons={true}
                                    texts={{
                                        addRow: 'Нэмэх',
                                        cancelAllChanges: 'Болих',
                                        cancelRowChanges: 'Болих',
                                        confirmDeleteMessage: 'Энэ мэдээллийг устгах уу?',
                                        confirmDeleteTitle: 'Баталгаажуулах',
                                        deleteRow: 'Устгах',
                                        editRow: 'Өөрчлөх',
                                        saveAllChanges: 'Хадгалах',
                                        saveRowChanges: 'Хадгалах',
                                        undeleteRow: 'Буцаах',
                                        validationCancelChanges: 'Баталгаажуулах болих',
                                    }}
                                />
                                <Column dataField="fromOrgName" caption="Шилжүүлэгч"/>
                                <Column dataField="fromAgendaName" caption="Ш\Хөтөлбөр"/>
                                <Column dataField="fromEventName" caption="Ш\Зориулалт"/>
                                <Column dataField="fromEconName" caption="Ш\Эдийн засгийн ангилал"/>
                                <Column dataField="fromMonth" caption="Ш\Сар"/>
                                <Column dataField="toOrgName" caption="Хүлээн авагч"/>
                                <Column dataField="toAgendaName" caption="Хүлээн авагч\ хөтөлбөр"/>
                                <Column dataField="toEventName" caption="Хүлээн авагч\ Зориулалт"/>
                                <Column dataField="toEconName" caption="Хүлээн авагч\ эза"/>
                                <Column dataField="toMonth" caption="Хүлээн авагч\ сар"/>
                                <Column dataField="tranComment" caption="Тайлбар"/>
                                <Column dataField="transferAmt" caption="Шилжүүлэх дүн" allowEditing={true}/>

                            </DataGrid>

                            <Button className='assist-button' icon='rename' text={'Илгээх'} onClick={() => sendRequestAPI()}/>
                        </div>

                    </div>
                }

                <div className="card">
                    <div className="card-body" style={{width: '100%'}}>
                        <DataGrid dataSource={data} rowAlternationEnabled={true} showBorders={true} wordWrapEnabled={true} allowColumnResizing={true}>
                            <Paging defaultPageSize={100}/>
                            <Column dataField="name" caption="Эдийн засгийн ангилал"/>
                            {
                                months.map((item, index) => (
                                    <Column key={index} dataField={`${item}`} caption={item + '-р сар'}
                                            cellRender={customRender}/>))
                            }
                        </DataGrid>
                    </div>
                </div>
            </div>
        </ScrollView>
    )
}

export default ScheduleEditReqInsertModal
