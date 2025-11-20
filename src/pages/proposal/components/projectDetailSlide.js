import React, {useContext, useRef, useEffect, useState} from "react";
import RefService from '../../../services/api/refs';
import {budgetProjectStatus, budgetProjectStatusEnum, tabs1 as dataTabs, tabs2 as loanTabs} from '../static/data';
import notify from "devextreme/ui/notify";
import {useHistory} from "react-router-dom";
import ScrollView from 'devextreme-react/scroll-view';
import {UserContext} from "../../../hooks/UserContext";
import ProposalService from "../../../services/api/proposal";
import _ from "lodash";
import {numberWithCommas} from "../../../util";
import { confirm } from 'devextreme/ui/dialog';
import moment from "moment";
import * as c from "../../../shared/constants";

export default function ProjectDetailSlide(props) {

    const [currentProposal, setCurrentProposal] = useState(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [agendaListAll, setAgendaListAll] = useState(null);
    const [eventListAll, setEventListAll] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [budgetYear, setBudgetYear] = useState(null);

    const [loader, setLoader] = useState(false);
    const [loader1, setLoader1] = useState(false);
    const [accept, setAccept] = useState('*');
    const [title, setTitle] = useState(null);
    const [isMinistry, setIsMinistry] = useState(null);
    const [tabs, setTabs] = useState([]);
    const [desc, setDesc] = useState("");
    const {user} = useContext(UserContext);

    const [docFile, setDocFile] = useState([]);
    const [fileList, setFileList] = useState([]);
    const [economicCategoryArray, setEconomicCategoryArray] = useState([]);

    const [budgetCalculation, setBudgetCalculation] = useState({})
    const [budgetStatus, setBudgetStatus] = useState("")
    const [budgetStatusId, setBudgetStatusId] = useState()

    const agendaId = useRef(null);
    const eventId = useRef(null);

    const history = useHistory();
    const [canSend, setCanSend] = useState(false);
    const [canAdd, setCanAdd] = useState(true);
    const [statusText, setStatusText] = useState(false);
    const [budgetHistory, setBudgetHistory] = useState([]);
    let statusButtonColor = useRef('orange');

    const dataGridPositionId = {of: '#dataGrid'}
    const budgetCard = {of: '#budgetCard'}
    const historyz = {of: '#historyz'}

    const [checkerLoan, setCheckerLoan] = useState(false);
    const [organization, setOrganization] = useState(null);

    useEffect(() => {
        // initVars();
        loadData();
        // getFileList();
        getData();
    }, []);

    // const getFileList = async () => {
    //     const res = await ProposalService.getFileList(props.location.state.proposalId);
    //     setFileList(res.data);
    // }

    useEffect(() => {

        if (!currentProposal) return;
        let statusText = null;
        if (currentProposal.budget_project_status_id === budgetProjectStatusEnum.ACCEPTED_TEZ) {
            setCanAdd(false);
        }
        if (currentProposal.budget_project_status_id === budgetProjectStatusEnum.CREATED
            || currentProposal.budget_project_status_id === budgetProjectStatusEnum.DENIED_TEZ
            || currentProposal.budget_project_status_id === budgetProjectStatusEnum.DENIED_TTZ) {
            setCanSend(true);
        } else {
            setCanSend(false);
        }
        if (currentProposal.budget_project_status_id !== 1) {
            statusText = budgetProjectStatus.find(el => el.value === currentProposal.budget_project_status_id)?.name;
            if (currentProposal.budget_project_status_id === 2 || currentProposal.budget_project_status_id === 3) {
                statusButtonColor.current = 'orange';
            } else if (currentProposal.budget_project_status_id === 4 || currentProposal.budget_project_status_id === 5) {
                statusButtonColor.current = 'red';
                statusText = null;
            } else if (currentProposal.budget_project_status_id === 6 || currentProposal.budget_project_status_id === 7) {
                statusButtonColor.current = 'green';
            }


            setStatusText(statusText);
        }
        // TODO:
        getData();
        // console.log(statusText);
        // console.log(statusButtonColor.current);

    }, [currentProposal]);

    // only called when 'props' variable does not have 'proposal' object
    const setupDefault = async () => {
        const result = await ProposalService.getDefaultProposal();
        // console.log('wwwwwwwwwwwwwwwwww', result.data);
        setCurrentProposal(result.data);
        // loadData(result.data);
    }

    const loadData = async (data = null) => {
        // setLoader(true);
        const r = await RefService.getRefEconomicCategory();
        setEconomicCategoryArray(r.data);
        const agenda = await RefService.getAgendas();
        setAgendaListAll(agenda.data);
        const event = await RefService.getEvents();
        setEventListAll(event.data);
        // setLoader(false);
    };
    const onClickCreate = (e) => {
        // console.log("checkerLoan setShowAddDialog");
        agendaId.current = null;
        eventId.current = null;
        setShowAddDialog(true); // show the create dialog

        // notify(`The button was clicked`);
    };
    const onClickSubmit = async (e) => {
        // console.log('CURRENT PROPOSAL -> ', currentProposal, user);

        let result = confirm("<i>Төсвийн төслийн санал илгээхдээ итгэлтэй байна үү?</i>", "Баталгаажуулалт");

        result.then(async (dialogResult) => {
            // console.log(dialogResult);
            if (dialogResult) {
                try {
                    setLoader(true);
                    // console.log('CURRENT PROPOSAL -> ', currentProposal);
                    const res = await ProposalService.submitProposal(currentProposal.id);
                    if (res.success) {
                        notify(`${res.message}`, 'success',);
                        res.data && res.data.length > 1 && setCurrentProposal(res.data[1][0]) // ATTENTION
                        // console.log('ON SUBMITTED', res.data)

                        // // TODO: Add notification Service here
                        // await notificationFunctions.postNotification(user.org_id, user, 0);

                    } else {
                        notify(`${res.message}`, 'warning', 5000);
                    }
                    setLoader(false);
                    // notify(`Амжилттай`);
                } catch (e) {
                    console.log(e);
                    notify(`Алдаа гарлаа`, 'error');
                }
            }
        });
    };

    const onTabsSelectionChanged = (arg) => {
        if (arg && arg.name === 'selectedIndex') {
            setSelectedIndex(arg.value);
        }
    };
    // this fucntion is being called from child component: 'Proposal'
    const onEditHandler = (arg) => {

        agendaId.current = arg.agendaId;
        eventId.current = arg.eventId;

        setShowAddDialog(true); // show the create dialog
    };
    const onDialogHidden = (e) => {
        setShowAddDialog(false);
        // console.log('on hidden')
        const temp = currentProposal;
        setCurrentProposal(null);
        setTimeout(() => {
            setCurrentProposal(temp)
        }, 0);
        // gets stat data
        getData()
    }

    const onSelectedFilesChanged = async (e) => {
        setDocFile(e.value);
    };

    const submitFile = async () => {
        if (!desc) {
            return notify("Файлын тайлбар оруулна уу!", "warning", 3000);
        }
        if (docFile.length === 0) {
            return notify("Файл оруулна уу!", "warning", 3000);
        }
        setLoader(true);
        let fd = new FormData();
        fd.append('additional_doc', docFile[0]);
        fd.append('budget_project_id', currentProposal.id);
        fd.append('description', desc);

        let res = await ProposalService.uploadFiles(fd);
        if (res.code === 200) {
            setDocFile([]);
            setDesc("");
            setLoader(false);
            // getFileList();
            notify(res.message, "success", 500);
        } else {
            setLoader(false);
            notify(res.message, "warning", 500);
        }
    };

    const textChange = (e) => {
        setDesc(e.component._changedValue)
    };

    const getData = async () => {
        setLoader1(true);
        let object = {
            type: false,
        };

        if (currentProposal) {
            object['org_id'] = currentProposal.org_id
        }

        // console.log('UUUUUUUUUSSSSSSSSEEEEEEEEEEERRRRRRRRRR', object);
        const res = await ProposalService.getProjectProgress(object, props.year);
        if (res.data.length > 0) {
            setBudgetStatus(res.data[0].budget_project_status_name);
            setBudgetStatusId(res.data[0].budget_project_status_id);
        }
        setLoader1(false);

        let bc = _.groupBy(res.data || [], 'econ_category_code_1 ')
        setBudgetCalculation(bc);
    }
    const onClickBack = (e) => {
        if (isMinistry) {
            history.goBack();
        }
    }

    const deleteFile = async (id) => {
        try {
            let result = confirm("<i>Энэхүү файлыг устгахдаа итгэлтэй байна уу?</i>", "Баталгаажуулалт");

            result.then(async (dialogResult) => {
                if (dialogResult) {
                    const res = await ProposalService.deleteFile(id)
                    // console.log("res-----", res);
                    // await getFileList();
                    return notify(`Файл устгалт амжилттай`, 'success', 3300);
                }
            });
        } catch (e) {
            console.error(e);
            return notify(`Файл устгахад алдаа гарлаа `, 'error', 4400);
        }
    }

    const colorPalettes = ['#60A69F', '#CFBA63', '#BC897A', '#78B6D9'];


    return (

            <div className='row'>
                <div className='col-6'>
                    <div className='card' id="budgetCard" style={{ height: budgetStatus === "" || budgetStatus === null ? '248px' : '' }}>
                        <div className='card-header'>
                            <span>Төсөл боловсруулалтын явц</span>
                            <span> {props.year} </span>
                        </div>

                        <div className='card-body'>
                            {budgetStatus === "" || budgetStatus === null ?
                                <div style={{
                                    display: "flex",
                                    justifyContent: "center",
                                    fontSize: "1.1rem",
                                    color: "green",
                                    padding: "20px"
                                }}> Шинэ </div> :
                                <div style={{textAlign: "left"}} className="dx-fieldset">
                                    <div style={{display: 'flex', flexDirection: 'row'}}>
                                        <div style={{
                                            fontSize: "1rem",
                                            marginTop: "5px",
                                            color: "#0F044C",
                                            flex: 6
                                        }}>ТӨЛӨВ:
                                        </div>
                                        <div className={`proposal-status status-${budgetStatusId}`}
                                             style={{marginTop: "5px", flex: 3}}>{budgetStatus}</div>
                                    </div>
                                    {!_.isEmpty(budgetCalculation) &&
                                    Object.keys(budgetCalculation).map((o, index) => {
                                        // console.log("data check", o, budgetCalculation[o]);
                                        let sumAmount = 0;
                                        return <div style={{display: 'flex', flexDirection: 'column'}}>
                                            <div style={{
                                                fontSize: "1.2rem",
                                                marginTop: "25px",
                                                color: `${colorPalettes[index]}`, flex: 6, fontWeight: "500"
                                            }}>{budgetCalculation[o][0].econ_category_name_1}:
                                            </div>
                                            <div style={{display: 'flex', flexDirection: 'column'}}>
                                                {
                                                    budgetCalculation[o].map(a => {
                                                        sumAmount += a.amount * 1;
                                                        return <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'row',
                                                            marginTop: "20px"
                                                        }}>
                                <span style={{
                                    paddingLeft: 40,
                                    fontSize: "14px",
                                    flex: 6,
                                    color: "#423F3E"
                                }}>{a.econ_category_name_2}:</span>
                                                            <span style={{
                                                                fontSize: "14px",
                                                                flex: 3,
                                                                color: `${colorPalettes[index]}`
                                                            }}>{numberWithCommas(a.amount) || 0}</span>
                                                        </div>
                                                    })
                                                }
                                                <div style={{display: "flex", flexDirection: "row"}}>
                            <span style={{
                                paddingLeft: 40,
                                marginTop: "20px",
                                fontWeight: "bold",
                                color: "#8c8c8c",
                                flex: 6
                            }}>НИЙТ:</span>
                                                    <span style={{
                                                        marginTop: "20px",
                                                        fontWeight: "bold",
                                                        color: "#334257",
                                                        flex: 3
                                                    }}>{numberWithCommas(sumAmount)}</span>
                                                </div>
                                            </div>
                                        </div>;
                                    })
                                    }
                                </div>
                            }
                        </div>
                    </div>
                </div>
                  <div className='col-6'>

                    <div className='card' id="historyz">
                        <div className='card-header'>
                            <span>Түүх</span>
                        </div>
                        <ScrollView
                            id="scrollview"
                            scrollByContent={true}
                            showScrollbar='onHover'
                            height={200}
                        >
                            <div className='card-body'>
                                {
                                    Object.keys(budgetHistory && budgetHistory).map(e => {
                                        let b = budgetHistory[e];
                                        return (
                                            <div style={{display: "flex", flexDirection: "row", margin: '5px'}}>
                                                <div style={{
                                                    display: "flex",
                                                    flexDirection: "row",
                                                    alignItems: "center",
                                                    flex: 1,
                                                    padding: "10px"
                                                }} className="col-12">
                                                    <div className="col-1" style={{
                                                        marginRight: "7px",
                                                        backgroundColor: "white",
                                                        border: "2px solid",
                                                        borderColor: (_.find(c.actionColor, {id: budgetHistory[e].action_updated_type}) || {}).color,
                                                        width: 16,
                                                        height: 16,
                                                        borderRadius: "100%"
                                                    }}></div>
                                                    <span className="col-2"
                                                          style={{padding: '0 0 0 7px'}}> {moment(b.ognoo).format("YYYY-MM-DD HH:mm:ss")} </span>
                                                    <span className="col-4" style={{
                                                        marginLeft: "7px",
                                                        padding: "7px",
                                                        borderRadius: "5px",
                                                        border: "1px solid",
                                                        borderColor: (_.find(c.actionColor, {id: budgetHistory[e].action_updated_type}) || {}).borcolor,
                                                        backgroundColor: (_.find(c.actionColor, {id: budgetHistory[e].action_updated_type}) || {}).bgcolor,
                                                        color: (_.find(c.actionColor, {id: budgetHistory[e].action_updated_type}) || {}).color
                                                    }}>
                                  {
                                      budgetHistory[e].action_updated_type === 1
                                          ? 'Төлөв ' + b.status + ' боллоо'
                                          : (budgetHistory[e].action_updated_type === 2 ? 'Төслийн дүн ' + b.amount + ' болж өөрчлөгдлөө'
                                          : (budgetHistory[e].action_updated_type === 3 ? 'Шинэ хэлэлцүүлэг нэмэгдсэн'
                                              : (budgetHistory[e].action_updated_type === 4 ? 'Ерөнхий мэдээлэл өөрчлөгдсөн' : '')))
                                  }
                                </span>
                                                    <div style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        padding: "10px"
                                                    }} className="col-5">
                                                        <span className="col-12"
                                                              style={{paddingLeft: "7px"}}> {budgetHistory[e].organization_name}</span>
                                                        <span className="col-12" style={{
                                                            paddingLeft: "7px",
                                                            color: (_.find(c.actionColor, {id: budgetHistory[e].action_updated_type}) || {}).color
                                                        }}> {budgetHistory[e].position_name} </span>
                                                        <span className="col-12"
                                                              style={{paddingLeft: "7px"}}>{budgetHistory[e].last_name && budgetHistory[e].last_name.substring(0, 1)}.{budgetHistory[e].first_name}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                        </ScrollView>
                    </div>
                  </div>
            </div>
            )
        }




