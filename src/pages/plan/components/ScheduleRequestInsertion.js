import React, {useContext, useEffect, useState, useRef} from "react";
import DataGrid, {Column, Paging} from "devextreme-react/data-grid";
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import {getYears, numberWithCommas} from "../../../util";
import ScrollView from "devextreme-react/scroll-view";
import {UserContext} from "../../../hooks/UserContext";
import SelectBox from "devextreme-react/select-box";
import BudgetService from "../../../services/api/budget";
import Button from "devextreme-react/button";
import {CURRENT_YEAR} from "../../../shared/constants";
import OrganizationService from "../../../services/api/organization";
import {NumberBox} from "devextreme-react/number-box";
import {RadioGroup, TextBox} from "devextreme-react";
import TabPanel from "devextreme-react/tab-panel";
import {Item} from "devextreme-react/box";
import ScheduleService from "../../../services/api/scheduleService";
import FileUploader from "devextreme-react/file-uploader";
import FileServices from "../../../services/api/file";
import {Template} from "devextreme-react/core/template";
import {confirm} from "devextreme/ui/dialog";
import TextArea from "devextreme-react/text-area";

const ScheduleEditReqInsertion = (props) => {
    const [insertionLoader] = useState(false);
    const [organizationListFrom, setOrganizationListFrom] = useState([]);
    const [organizationListTo, setOrganizationListTo] = useState([]);
    const [selectMonth, setSelectMonth] = useState([]);
    const [fromAgendaData, setFromAgendaData] = useState([]);
    const [toAgendaData, setToAgendaData] = useState([]);
    const [fromEventData, setFromEventData] = useState([]);
    const [toEventData, setToEventData] = useState([]);
    const [fromEconData, setFromEconData] = useState([]);
    const [toEconData, setToEconData] = useState([]);
    const [fromOrg, setFromOrg] = useState(null)
    const [fromAgenda, setFromAgenda] = useState(null)
    const [fromEvent, setFromEvent] = useState(null)
    const [fromEconCat, setFromEconCat] = useState(null)
    const [fromMonth, setFromMonth] = useState(null)
    const [credit, setCredit] = useState(null)
    const [fromDesc, setFromDesc] = useState(null)
    const [toOrg, setToOrg] = useState(null)
    const [toAgenda, setToAgenda] = useState(null)
    const [toEvent, setToEvent] = useState(null)
    const [toEconCat, setToEconCat] = useState(null)
    const [toMonth, setToMonth] = useState(null)
    const [debit, setDebit] = useState(null)
    const [toDesc, setToDesc] = useState(null)
    const [fromData, setFromData] = useState(null)
    const [toData, setToData] = useState(null)
    const [transferData, setTransferData] = useState([])
    const [totalCredit, setTotalCredit] = useState(0)
    const [totalDebit, setTotalDebit] = useState(0)
    const [requestNote, setRequestNote] = useState('')
    const [requestType, setRequestType] = useState(0)
    const [defaultOrg, setDefaultOrg] = useState()
    const [defaultOrgTo, setDefaultOrgTo] = useState(null)
    const [months] = useState(Array.from(Array(12), (v, index) => index + 1));
    const {user} = useContext(UserContext);
    const current_year = CURRENT_YEAR;
    const fileRef = useRef();

    const [requestTypeOption, setRequestTypeOption] = useState([
        {id: 1 , name: 'Сар хооронд'},
        {id: 2 , name: 'Хөтөлбөр хооронд'},
        {id: 3 , name: 'Бүлэг хооронд'}])
    const transferDataRef = React.createRef();

    const loadFormData = async () => {
        try {
            const resultOrg = await OrganizationService.orgSettingsListForScheduleEdit();
            setOrganizationListFrom(resultOrg.data);
            let a = await resultOrg.data.filter(element => {return element.id === user.organization.id;})
            await setDefaultOrg(a[0])
            await setDefaultOrgTo(a[0])
            setOrganizationOnChangeFrom({value :a[0]})
            if(user.organization.obt_id === 3){
                setDefaultOrgTo(a[0])
                setOrganizationOnChangeTo({value :a[0]})
            }

            setOrganizationListTo(resultOrg.data);
            let date = new Date()
            let month = date.getMonth() + 1;
            for (let i = month; i < 13; i++) {
                await setSelectMonth(prevState => [...prevState, {value: i, data: i + '-р сар'}])
            }
        } catch (e) {
            // console.log(213123123)
            return notify(e.message, "warning", 3000);
        }
    }

    const setOrganizationOnChangeFrom = async (e) => {
        await setFromOrg(e.value)
        let result = await PlanService.retrieveByAgendaDetail(current_year, e.value.id)
        setFromAgendaData(result);
        if (result.length < 1) {
            // notify('Батлагдсан хуваарь байхгүй байна!', 'warning', 2000);
        } else {
            await loadBudgetDataFrom(e.value.id, "empty", "empty")
        }
    }
    const loadBudgetDataFrom = async (org, agId, evid) => {
        try {
            let r = await BudgetService.getBudgetScheduleInfo(current_year, org, agId, evid);
            setFromData(r);
        } catch (e) {
            // console.log('sss')
            return notify(e.message, "warning", 3000);
        }
    }

    const setAgendaOnChangeFrom = (e) => {
        setFromAgenda(e.value)
        getEventDataByAgendaFrom(e.value.id)
        loadBudgetDataFrom(fromOrg.id, e.value.id, "empty")
    }

    const getEventDataByAgendaFrom = async (agId) => {
        const result = await PlanService.retrieveByEventDetailByAgenda(current_year, fromOrg.id, agId)
        setFromEventData(result);
    }
    const setEventOnChangeFrom = async (e) => {
        setFromEvent(e.value)
        const econResult = await PlanService.retrieveEconCategoryByAgendaEvent(current_year, fromOrg.id, fromAgenda.id, e.value.id)
        setFromEconData(econResult);
        loadBudgetDataFrom(fromOrg.id,fromAgenda.id, e.value.id)
    }

    const setOrganizationOnChangeTo = async (e) => {
        setToOrg(e.value)
        let result = await PlanService.retrieveByAgendaDetail(current_year, e.value.id)
        setToAgendaData(result);
        if (result.length < 1) {
            notify('Батлагдсан хуваарь байхгүй байна!', 'warning', 2000);
        } else {
            await loadBudgetDataTo(e.value.id,"empty", "empty")
        }
    }
    const loadBudgetDataTo = async (org_id, agId, evid) => {
        try {
            let r = await BudgetService.getBudgetScheduleInfo(current_year, org_id, agId, evid);
            setToData(r);
        } catch (e) {
            // console.log(555555)
            return notify(e.message, "warning", 3000);
        }
    }
    const setAgendaOnChangeTo = (e) => {
        setToAgenda(e.value)
        getEventDataByAgendaTo(e.value.id)
        loadBudgetDataTo(fromOrg.id, e.value.id, "empty")
    }

    const getEventDataByAgendaTo = async (agId) => {
        const result = await PlanService.retrieveByEventDetailByAgenda(current_year, toOrg.id, agId)
        setToEventData(result);
    }
    const setEventOnChangeTo = async (e) => {
        // console.log(e.value);
        setToEvent(e.value)
        const econResult = await PlanService.retrieveEconCategoryByAgendaEvent(current_year, toOrg.id, toAgenda.id, e.value.id)
        setToEconData(econResult);
        loadBudgetDataTo(toOrg.id, toAgenda.id, e.value.id)
    }


    const customRender = (e) => {
        return numberWithCommas(e.text);
    }

    const addToTransferList = async (action_type) => {


        if (action_type === 1) {
            if(fromOrg == null){notify('Шилжүүлэгч талын байгуулага сонгогдоогүй байна', 'warning', 2000);return;}
            if(fromAgenda == null){notify('Шилжүүлэгч талын хөтөлбөр сонгогдоогүй байна', 'warning', 2000);return;}
            if(fromEvent == null){notify('Шилжүүлэгч талын зориулалтын мэдээлэл сонгогдоогүй байна', 'warning', 2000);return;}
            if(fromEconCat == null){notify('Шилжүүлэгч талын эдийн засгын ангилал сонгогдоогүй байна', 'warning', 2000);return;}
            if(fromMonth == null){notify('Шилжүүлэгч талын сар сонгогдоогүй байна', 'warning', 2000);return;}
            if(credit == null){notify('Шилжүүлэгч талын дүн оруулаагүй байна', 'warning', 2000);return;}
            if(fromDesc == null){notify('Шилжүүлэгч талын тайлбар оруулаагүй байна', 'warning', 2000);return;}
            let amount = 0;

            fromData.forEach(function (item) {
                if(fromEconCat.name === item.ec_name_code.slice(7))
                {if(item[fromMonth] !== undefined || item[fromMonth] !== null||fromMonth === item[fromMonth]) {amount = item[fromMonth]}}
            })

            if (amount === 0 || amount === undefined) {
                notify('Шилжүүлэгч талын сонгосон сар дээр төсөв байхгүй байна', 'warning', 2000);
                return;
            }
            let sumCredit = 0;
            let checkData = transferData.filter(element => {
                return element !== undefined && element !== null;
            });

            checkData.forEach(function (item) {
                if (item.transfer_type === 1 &&
                    item.org_id === fromOrg.id &&
                    item.agenda_id === fromAgenda.id &&
                    item.event_id === fromEvent.id &&
                    item.month === fromMonth &&
                    item.econ_id === fromEconCat.id) {
                    sumCredit += item.credit
                }
            })
            if (sumCredit >= amount) {
                notify('Сонгосон сарын үлдэгдэл хүрэлцэхгүй байна. Шилжүүлгийн мэдээллээ шалгана уу', 'warning', 2000);
                return;
            }

            if (Number(amount) < Number(credit)) {
                notify('Шилжүүлэгч талын дүн буруу байна', 'warning', 2000);
                return;
            }
        }else {
            if(toOrg == null){notify('Хүлээн авагч талын байгуулага сонгогдоогүй байна', 'warning', 2000);return;}
            if(toAgenda == null){notify('Хүлээн авагч хөтөлбөр сонгогдоогүй байна', 'warning', 2000);return;}
            if(toEvent == null){notify('Хүлээн авагч талын зориулалтын мэдээлэл сонгогдоогүй байна', 'warning', 2000);return;}
            if(toEconCat == null){notify('Хүлээн авагч талын эдийн засгын ангилал сонгогдоогүй байна', 'warning', 2000);return;}
            if(toMonth == null){notify('Хүлээн авагч талын сар сонгогдоогүй байна', 'warning', 2000);return;}
            if(debit == null){notify('Хүлээн авагч талын дүн оруулаагүй байна', 'warning', 2000);return;}
            if(toDesc == null){notify('Хүлээн авагч талын тайлбар оруулаагүй байна', 'warning', 2000);return;}
        }

        let detail = {
            'org_id': action_type === 1 ? (fromOrg.id) : (toOrg.id),
            'orgName': action_type === 1 ? (fromOrg.organization_name) : (toOrg.organization_name),
            'agenda_id': action_type === 1 ? (fromAgenda.id) : (toAgenda.id),
            'agenda_name': action_type === 1 ? (fromAgenda.code + ' - ' + fromAgenda.name) : (toAgenda.code + ' - ' + toAgenda.name),
            'event_id': action_type === 1 ? (fromEvent.id) : (toEvent.id),
            'event_name': action_type === 1 ? (fromEvent.code + ' - ' + fromEvent.name) : (toEvent.code + ' - ' + toEvent.name),
            'econ_id': action_type === 1 ? (fromEconCat.id) : (toEconCat.id),
            'econ_name': action_type === 1 ? (fromEconCat.code + ' - ' + fromEconCat.name) : (toEconCat.code + ' - ' + toEconCat.name),
            'month': action_type === 1 ? (fromMonth) : (toMonth),
            'transfer_type': action_type,
            'transfer_type_name': action_type === 1 ? 'хасах' : 'нэмэх',
            'transfer_comment': action_type === 1 ? (fromDesc) : (toDesc),
            'budget_year': current_year,
            'credit': action_type === 1 ? (credit) : 0 ,
            'debit': action_type === 1 ? 0 : (debit),
        }
        action_type === 1 ? setTotalCredit(totalCredit + credit) : setTotalDebit(totalDebit + debit)
        await setTransferData(prevState => [...prevState, detail])
        notify('Хүсэлт нэмэгдлээ ', 'success', 2000);
    }

    const saveRequest = async () => {

        if (requestType === 0) {
            return notify("Шилжүүлгийн төрөл сонгогдоогүй байна!", "error", 3000);
        }
        let result = confirm(`<i> ${requestTypeOption.find(element => element.id === requestType).name} шилжүүлэг хийх хүсэлт илгээх үү?</i>`, "Баталгаажуулалт");

        result.then( async (dialogResult) => {
            if ( dialogResult) {
                try {

                    let finalData = transferData.filter(element => {
                        return element !== undefined && element !== null;
                    });
                    let file = await fileSubmit(20000000)
                    let parent = {};
                    let fromOrgs = [];
                    let toOrgs = [];
                    let cr = 0;
                    let db = 0;

                    if (totalDebit !== totalCredit) {
                        return notify("Шилжүүлэх болон хүлээн авах дүн зөрүүтэй байна!", "error", 3000);
                    }

                    finalData.forEach(function (item) {

                        if (item.transfer_type === 1) {
                            let org = {id: item.org_id, name: item.orgName}
                            if (!fromOrgs.includes(org)) {
                                fromOrgs.push({id: item.org_id, name: item.orgName})
                            }

                        } else {
                            let org = {id: item.org_id, name: item.orgName}
                            if (!toOrgs.includes(org)) {
                                toOrgs.push({id: item.org_id, name: item.orgName})
                            }
                        }
                        cr += item.credit
                        db += item.debit
                    })

                    parent.budget_year = current_year;
                    parent.from_org = fromOrgs;
                    parent.to_org = toOrgs;
                    parent.request_note = requestNote;
                    parent.fileId = file*1;
                    parent.request_type = requestType;
                    parent.credit = cr;
                    parent.debit = db;
                    let send = await ScheduleService.addRequests({
                        "perent": parent,
                        "detail": finalData
                    })
                    if(send.code === 200){
                        notify(send.message, "success", 2000);
                        window.location.reload();
                    }else {
                        notify(send.message, "error", 2000);
                    }
                } catch (e) {
                    notify(`Алдаа гарлаа`, 'error');
                }
            }
        });
    }
    const fileChangeHandler = (e) => {
        fileRef.current = e.value;
    };
    const changeRequestType = (e) => {
        setRequestType(e.value)
    };
    const printOnclick = (e) => {
        console.log(e);
    };
    const printOnclick2 = (e) => {
        console.log('printOnclick2', e);
    };

    const fileSubmit = async (size) => {
        if (fileRef.current === undefined) {
            notify(`Файл сонгоогүй байна!`, "warning", 3000);
        }
        if (fileRef.current[0].size > size) {
            notify(`Оруулсан файл хэмжээ  ${size / 1000000}MB ээс их байна`, "warning", 3000);
            return 0;
        }
        if (fileRef.current) {
            let data = new FormData();
            data.append("file", fileRef.current[0]);
            const res = await FileServices.uploadFile(data, 27);
            return res.data.id
        }
    };

    useEffect(() => {
        loadFormData();
        if(user.organization.obt_id ===1){
            setRequestTypeOption(prevState => [...prevState, {id: 4 , name: 'Байгууллага хооронд'}])
        }
    }, [props.deps])

    const styles = {
        inputStyle: {
            display: 'inline-block', verticalAlign: 'middle', float: 'right', width: '100%'
        }
    }
    const renderCell = (options) => {
        return (
            <Button stylingMode="outlined" style={{color: 'red'}} icon="remove" onClick={() => {removeFromRegisteredData(options.data)}}/>
        )
    }
    const removeFromRegisteredData = (data) => {
        transferData.forEach(function (item, index) {
            if(item === data){
                delete transferData[index]
                transferDataRef.current.instance.refresh()
                if(item.transfer_type === 1){
                    setTotalCredit (totalCredit - item.credit)
                }else {
                    setTotalDebit(totalDebit - item.debit)
                }
            }
        })

    }

    return (
        <ScrollView id="hereYouLoad">

            <div className='card' >
                <div style={{display: 'flex', justifyContent: 'left', alignItems: 'center', paddingLeft: '20px', paddingTop:'20px'}}>
                    <span>Шилжүүлгийн төрөл : </span> <RadioGroup value={requestType} dataSource={requestTypeOption} displayExpr="name" valueExpr="id" layout="horizontal"
                                                                  onValueChanged={(e) => changeRequestType(e)}/>
                </div>
                <div className='card-body'>
                    <div className="col-sm-12">
                        <div className="row">
                            <div className="col-6">
                                <div className="card">
                                    <div className="card-header">
                                        <span style={{color: 'red'}}>Шилжүүлэгч</span>
                                    </div>
                                    <div className="card-body">
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Байгууллага:</label>
                                            </div>
                                            <div className="col-8">
                                                {defaultOrg &&
                                                    <SelectBox dataSource={organizationListFrom}
                                                               searchEnabled={true}
                                                               style={styles.inputStyle}
                                                               defaultValue={defaultOrg}
                                                               onValueChanged={(e) => setOrganizationOnChangeFrom(e)}
                                                               placeholder="Байгууллага сонгох"
                                                               displayExpr={(item) => {
                                                                   return item && `${item.organization_name}`
                                                               }}/>
                                                }
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Хөтөлбөр: </label>
                                            </div>

                                            <div className="col-8">
                                                <SelectBox
                                                    style={styles.inputStyle}
                                                    searchEnabled={true}
                                                    dataSource={fromAgendaData}
                                                    onValueChanged={(e) => setAgendaOnChangeFrom(e)}
                                                    placeholder="Хөтөлбөр сонгоно уу"
                                                    displayExpr={(item) => {
                                                        return item && `${item.code} - ${item.name}`
                                                    }}/></div>

                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Зориулалт:</label>
                                            </div>
                                            <div className="col-8">
                                                {fromEventData &&
                                                    <SelectBox style={styles.inputStyle}
                                                               searchEnabled={true}
                                                               dataSource={fromEventData}
                                                               onValueChanged={(e) => setEventOnChangeFrom(e)}
                                                               placeholder="Зориулалт сонгоно уу"
                                                               displayExpr={(item) => {
                                                                   return item && `${item.code} - ${item.name}`
                                                               }}/>}
                                            </div>

                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Эдийн засгийн ангилал:</label>
                                            </div>
                                            <div className="col-8">
                                                {fromEconData &&
                                                    <SelectBox style={styles.inputStyle}
                                                               searchEnabled={true}
                                                               dataSource={fromEconData}
                                                               onValueChanged={(e) => setFromEconCat(e.value)}
                                                               placeholder="ЭЗА сонгоно уу"
                                                               displayExpr={(item) => {
                                                                   return item && `${item.code} - ${item.name}`
                                                               }}/>}

                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Сар сонгох:</label>

                                            </div>
                                            <div className="col-8">
                                                <SelectBox dataSource={selectMonth}
                                                           style={styles.inputStyle}
                                                           value={fromMonth} displayExpr="data"
                                                           valueExpr="value"
                                                           placeholder="Шилжүүлэх сараа сонгоно уу!"
                                                           label={'Шилжүүлэх сар'}
                                                           onValueChanged={(e) => setFromMonth(e.value)}/>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Шилжүүлэх дүн:</label>
                                            </div>
                                            <div className="col-8">
                                                <NumberBox
                                                    value={credit}
                                                    type='number'
                                                    format="#,##0.00"
                                                    placeholder='Шилжүүлэх дүн...'
                                                    style={styles.inputStyle}
                                                    onValueChanged={e => setCredit(e.value)}
                                                    maxLength={4000}
                                                    valueChangeEvent="keyup"
                                                />
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Шилжүүлгийн тайлбар:</label>
                                            </div>
                                            <div className="col-8">
                                                <TextBox
                                                    value={fromDesc}
                                                    type='number'
                                                    placeholder='Шилжүүлгийн тайлбар...'
                                                    style={styles.inputStyle}
                                                    onValueChanged={e => setFromDesc(e.value)}
                                                    maxLength={4000}
                                                    valueChangeEvent="keyup"
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-12" style={{display: 'flex', flexDirection: 'row-reverse'}}>
                                                <Button  text={'Шилжүүлэх жагсаалтад нэмэх'} style={{color: 'red', margin: '10px'}} hint="Нэмэх" onClick={() => addToTransferList(1)}/>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="card">
                                    <div className="card-header">
                                        <span style={{color: 'green'}}>Хүлээн авагч</span>
                                    </div>

                                    <div className="card-body">
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Байгууллага:</label>
                                            </div>
                                            <div className="col-8">
                                                <SelectBox dataSource={organizationListTo}
                                                           searchEnabled={true}
                                                           style={styles.inputStyle}
                                                           defaultValue={defaultOrgTo}
                                                           onValueChanged={(e) => setOrganizationOnChangeTo(e)}
                                                           placeholder="Байгууллага сонгох"
                                                           displayExpr={(item) => {
                                                               return item && `${item.organization_name}`
                                                           }}/>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Хөтөлбөр: </label>
                                            </div>

                                            <div className="col-8">
                                                <SelectBox
                                                    style={styles.inputStyle}
                                                    searchEnabled={true}
                                                    dataSource={toAgendaData}
                                                    onValueChanged={(e) => setAgendaOnChangeTo(e)}
                                                    placeholder="Хөтөлбөр сонгоно уу" displayExpr={(item) => {
                                                    return item && `${item.code} - ${item.name}`
                                                }}/></div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Зориулалт:</label>
                                            </div>
                                            <div className="col-8">
                                                {fromEventData &&
                                                    <SelectBox style={styles.inputStyle}
                                                               searchEnabled={true}
                                                               dataSource={toEventData}
                                                               onValueChanged={(e) => setEventOnChangeTo(e)}
                                                               placeholder="Зориулалт сонгоно уу" displayExpr={(item) => {
                                                        return item && `${item.code} - ${item.name}`
                                                    }}/>}
                                            </div>

                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Эдийн засгийн ангилал:</label>
                                            </div>
                                            <div className="col-8">
                                                {toEconData &&
                                                    <SelectBox style={styles.inputStyle}
                                                               searchEnabled={true}
                                                               dataSource={toEconData}
                                                               onValueChanged={(e) => setToEconCat(e.value)}
                                                               placeholder="ЭЗА сонгоно уу" displayExpr={(item) => {
                                                        return item && `${item.code} - ${item.name}`
                                                    }}/>}

                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Сар сонгох:</label>

                                            </div>
                                            <div className="col-8">
                                                <SelectBox dataSource={selectMonth}
                                                           style={styles.inputStyle}
                                                           value={toMonth} displayExpr="data"
                                                           valueExpr="value"
                                                           placeholder="Хүлээн авах сараа сонгоно уу!"
                                                           label={'Хүлээн авах сар'}
                                                           onValueChanged={(e) => setToMonth(e.value)}/>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Шилжүүлэх дүн:</label>
                                            </div>
                                            <div className="col-8">
                                                <NumberBox
                                                    value={debit}
                                                    type='number'
                                                    format="#,##0.00"
                                                    placeholder='Шилжүүлэх дүн...'
                                                    style={styles.inputStyle}
                                                    onValueChanged={e => setDebit(e.value)}
                                                    maxLength={4000}
                                                    valueChangeEvent="keyup"
                                                />
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-4">
                                                <label>Шилжүүлгийн тайлбар:</label>
                                            </div>
                                            <div className="col-8">
                                                <TextBox
                                                    value={toDesc}
                                                    type='number'
                                                    placeholder='Шилжүүлгийн тайлбар...'
                                                    style={styles.inputStyle}
                                                    onValueChanged={e => setToDesc(e.value)}
                                                    maxLength={4000}
                                                    valueChangeEvent="keyup"
                                                />
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-12" style={{display: 'flex', flexDirection: 'row-reverse'}}>
                                                <Button  text={'Хүлээн авагч жагсаалтад нэмэх'} style={{color: 'green', margin: '10px'}}
                                                         hint="Нэмэх" onClick={() => addToTransferList(2)}/>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <TabPanel>
                    <Item title="Шилжүүлэгч" icon="edit">
                        <div className="card">
                            <div className="card-body">
                                <span style={{color: 'red'}}>Шилжүүлэгч</span>
                                {fromAgenda && <span> -> {fromAgenda.name}</span>}
                                {fromEvent && <span> -> {fromEvent.name}</span>}

                                <div className="card-body" style={{width: '100%'}}>
                                    <DataGrid dataSource={fromData} rowAlternationEnabled={true} showBorders={true}
                                              wordWrapEnabled={true} onCellClick={printOnclick}
                                              onCellDblClick={printOnclick2}
                                              allowColumnResizing={true}>
                                        <Paging defaultPageSize={100}/>
                                        {/*<Editing mode="cell" allowUpdating={true}  />*/}
                                        <Column dataField="ec_name_code" caption="Эдийн засгийн ангилал"/>
                                        {months.map((item, index) => (
                                            <Column key={index} dataField={`${item}`} caption={item + '-р сар'}
                                                    cellRender={customRender}/>))
                                        }
                                    </DataGrid>
                                </div>
                            </div>
                        </div>
                    </Item>
                    <Item title="Хүлээн авагч" icon="add">
                        <div className="card">
                            <span style={{color: 'green'}}>Хүлээн авагч</span>
                            <div className="card-body" style={{width: '100%'}}>
                                <DataGrid dataSource={toData} rowAlternationEnabled={true} showBorders={true}
                                          wordWrapEnabled={true}
                                          allowColumnResizing={true}>
                                    <Paging defaultPageSize={100}/>
                                    {/*<Editing mode="cell" allowUpdating={true}  />*/}
                                    <Column dataField="ec_name_code" caption="Эдийн засгийн ангилал"/>
                                    {months.map((item, index) => (
                                        <Column key={index} dataField={`${item}`} caption={item + '-р сар'}
                                                cellRender={customRender}/>))
                                    }
                                </DataGrid>
                            </div>
                        </div>
                    </Item>
                    <Item title="Шилжүүлгийн мэдээлэл" icon="copy">
                        <div className="card">
                            <div className="card-body" style={{width: '100%'}}>
                                {transferData.length > 0 &&
                                    <DataGrid dataSource={transferData} ref={transferDataRef} showBorders={true} wordWrapEnabled={true}
                                    >
                                        <Column dataField="orgName" caption="Байгууллага"/>
                                        <Column dataField="agenda_name" caption="Хөтөлбөр"/>
                                        <Column dataField="event_name" caption="Зориулалт"/>
                                        <Column dataField="econ_name" caption="Эдийн засгийн ангилал"/>
                                        <Column dataField="month" caption="Сар"/>
                                        <Column dataField="transfer_type_name" caption="Төрөл"/>
                                        {/*<Column dataField="transfer_amt" caption="Шилжүүлэх дүн" allowEditing={true}/>*/}
                                        <Column dataField="credit" caption="credit" allowEditing={true}/>
                                        <Column dataField="debit" caption="debit" allowEditing={true}/>
                                        <Column dataField="transfer_comment" caption="Шилжүүлгийн тайлбар"/>
                                        <Column dataField="budget_year" caption="Төсвийн жил"/>
                                        <Column caption="Үйлдэл" cellTemplate="customCellTemplate">
                                        </Column>
                                        <Template name="customCellTemplate" render={renderCell}/>
                                    </DataGrid>
                                }
                                <div style={{display: 'flex', justifyContent: 'right', alignItems: 'center'}}>
                                    Шилжүүлгийн баланс: <p style={{color: (totalCredit - totalDebit) === 0 ? 'green': 'red'}}><b> { totalCredit - totalDebit} </b></p>
                                </div>

                            </div>
                            <div className="card-body" style={{width: '100%'}}>
                                <div className="col-sm-12">
                                    <div className="row">
                                        <div className="col-12 " style={{"paddingTop":'10px'}}>

                                            <div className="row">
                                                <div className="col-5">
                                                    <span style={{"paddingTop":'10px', "background-color":'#ecaeae', "border-radius":'10px', padding: '10px'}}>Сангийн сайдын 73 дугаар маягтыг хавсаргана уу!</span>
                                                </div>
                                                <div className="col-7">
                                                    <FileUploader
                                                        style={{display: 'flex', justifyContent: 'flex-start'}}
                                                        onValueChanged={fileChangeHandler}
                                                        selectButtonText="Тушаал хавсаргах"
                                                        labelText="Тушаал хавсаргах"
                                                        accept='.pdf'
                                                        uploadMode="useForm"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-12" style={{"paddingTop":'10px'}}>
                                            <div className="row">
                                                <TextArea
                                                    value={requestNote}
                                                    type='text'
                                                    style={{width: '100%', height: '150px'}}
                                                    placeholder='Шилжүүлгийн тайлбар...'
                                                    onValueChanged={e => setRequestNote(e.value)}
                                                    maxLength={5000}
                                                    valueChangeEvent="keyup"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{display: 'flex', justifyContent: 'right', alignItems: 'right'}}>
                                        <Button className='assist-button' icon='rename' text={'хүсэлт илгээх'}
                                                onClick={() => saveRequest()}/>
                                    </div>

                                </div>
                            </div>
                        </div>

                    </Item>
                </TabPanel>

            </div>
        </ScrollView>

    )

}

export default ScheduleEditReqInsertion
