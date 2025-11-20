/*
import React, {useEffect, useState, useContext} from 'react';
import MiddleDisplayComponent from "./components/middleDisplay";
import MapComponent from "./components/mapComponent";
import BottomDisplayComponent from "./components/bottomDisplay";
import OrganizationService from "../../services/api/organization";
import {numberWithCommas11} from "../../util";
import {Tabs} from 'devextreme-react/tabs'
import { tabs3 as dataTabs, structureList, nodes } from "../proposal/static/data";
import OrgChart from "./components/orgType/orgChart/orgChart";
import {UserContext} from "../../hooks/UserContext";


function Home() {
    const {user} = useContext(UserContext);
    const [organizationNumber, setOrganizationNumber] = useState();
    const [chartData, setChartData] = useState();
    const [employerChart, setemployerChart] = useState();
    const [employerNumber, setemployerNumber] = useState();
    const [eventNumber, seteventNumber] = useState();
    const [eventChart, seteventChart] = useState();
    const [agendaNumber, setagendaNumber] = useState();
    const [agendaChart, setagendaChart] = useState();
    const [donut1Data, setdonut1Data] = useState();
    const [remainingData, setRemainingData] = useState([]);
    const [refOrgTypes, setRefOrgTypes] = useState([]);
    const [orgTypeId, setOrgTypeId ] = useState([]);
    const [orgTypeId2, setOrgTypeId2] = useState([]);
    const [orgTypeId3, setOrgTypeId3] = useState([]);
    const [loadingGrid, setLoadingGrid] = useState(false);
    const [selectedAimagCode, setACode] = useState('0');
    const [nodesList, setNodesList] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [tabs, setTabs] = useState([]);
    const [agendaDetail, setAgendaDetail] = useState([]);
    const [counterDetail, setCounterDetail] = useState(0);
    const [worker, setWorker] = useState([]);
    const [cntAgenda, setCntAgenda] = useState(0);
    const [cntEvent, setCntEvent] = useState(0);

    useEffect(() => {
        setTabs(dataTabs);
        setLoadingGrid(true);
        OrganizationService.getRefOrganization().then(data1 => {
            let arr = [];
            for (let i = 0; i < data1.data.length; i++) {
                if (!data1.data[i].is_org) {
                    OrganizationService.getRefOrganization1(data1.data[i].id).then(data2 => {
                        arr.push({
                            name: data1.data[i].name,
                            val: data2.data
                        })
                    })
                }
            }
            setRemainingData(arr);
            setRefOrgTypes(data1.data || []);
        })

        OrganizationService.organizationStat().then(data => {
            setOrganizationNumber(data.data.stat.cnt_organization);
            if(data.data.stat.cnt_employer){
                setemployerNumber(numberWithCommas11(data.data.stat.cnt_employer));
            }else{
                setemployerNumber(data.data.stat.cnt_employer);
            }
            setemployerNumber(data.data.stat.cnt_employer);
            setChartData(data.data.chart.organization);
            setemployerChart(data.data.chart.employer);
            seteventChart(data.data.chart.event)
            seteventNumber(data.data.stat.cnt_event);
            setagendaNumber(data.data.stat.cnt_agenda);
            setagendaChart(data.data.chart.agenda);
            setOrgTypeId(data.data.stat.org_type_id_1);
            setOrgTypeId2(data.data.stat.org_type_id_2);
            setOrgTypeId3(data.data.stat.org_type_id_3);
            setLoadingGrid(false);

        });
        getData();
    }, [])

    const getData = async () => {
        if (user.roles[0].role_id === 13 || user.roles[0].role_id === 12) {
            // console.log("Show me user: ", user.organization.name);
            const data = await OrganizationService.getStateStructure();
            data.data.forEach(element => {
                console.log('element:',element)
                element['pid'] = element.parent
                element['photo1'] = 'https://icons-for-free.com/iconfiles/png/512/user+icon-1320184287928049364.png'
                element['photo2'] = HomeIcon
                element['photo3'] = BalanceIcon
                element['photo4'] = CommunIcon
                element['photo5'] = StructureIcon
                element['photo6'] = ConferenceIcon
            });
            setNodesList(data.data);
        } else {
            const data = await OrganizationService.getStateStructureDetail(user.org_id);
            console.log('data:',data);
            data.data.forEach(element => {
                console.log('element:',element)
                element['pid'] = element.parent
                element['photo1'] = 'https://icons-for-free.com/iconfiles/png/512/user+icon-1320184287928049364.png'
                element['photo2'] = HomeIcon
                element['photo3'] = BalanceIcon
                element['photo4'] = CommunIcon
                element['photo5'] = StructureIcon
                element['photo6'] = ConferenceIcon
            });
            setNodesList(data.data);
        }

    }

    const LinkGo = (id) => {
        let url = '/dashboard/orgtype';
        if (id) {
            url += ('?type=' + id);

            return url;
        }
    }

    const onMapClick = ({target, code}) =>{
        setLoadingGrid(true);
        // selected map region
        target.selected(true);

        OrganizationService.organizationStatWithExtension(code).then(data => {
            setOrganizationNumber(data.data.stat.cnt_agenda);
            if (data.data.stat.cnt_employer){
                setemployerNumber(numberWithCommas11(data.data.stat.cnt_employer));
            }else {
                setemployerNumber(data.data.stat.cnt_employer);
            }
            setChartData(data.data.chart.organization);
            setemployerChart(data.data.chart.employer);
            seteventChart(data.data.chart.event)
            seteventNumber(data.data.stat.cnt_event);
            setagendaNumber(data.data.stat.cnt_agenda)
            setagendaChart(data.data.chart.agenda);
            setLoadingGrid(false);

            // selected map region
            target.selected(true);
        })
    }



    // const mapService = OrganizationService.organizationStatWithExtension(id).then(data => {
    //
    // })

    const position1 = {of: '#graphLoad1'}
    const position2 = {of: '#graphLoad2'}
    const position3 = {of: '#graphLoad3'}
    const position4 = {of: '#graphLoad4'}
    const position5 = {of: '#graphLoad5'}
    const position6 = {of: '#graphLoad6'}
    const position7 = {of: '#graphLoad7'}
    const position8 = {of: '#graphLoad8'}
    const position9 = {of: '#graphLoad9'}
    const position10 = {of: '#graphLoad10'}
    const position11 = {of: '#graphLoad11'}

    const handleChange = async (newValue) => {
        nodesList.forEach(data => {
            if (data.id === newValue) {
                setSelectedItem(data);
            }
        });
        const agenda = await OrganizationService.orgAgendaDetail(newValue);
        let counter = 0;

        const workerData = await OrganizationService.orgWorkerDetail(newValue);
        if (workerData.data.length > 0) {
            setWorker(workerData.data);
            setCntAgenda(workerData.data[0].cnt_agenda);
            setCntEvent(workerData.data[0].cnt_event);
        }

        agenda.data.forEach(data => {
            counter = counter + parseInt(data.cnt_employee);
        });

        // const detailData = await OrganizationService.getStateStructureDetail(newValue);
        // detailData.data.forEach(element => {
        //     element['pid'] = element.parent
        //     element['img'] = 'https://icons-for-free.com/iconfiles/png/512/user+icon-1320184287928049364.png'
        //     element['tags'] = ["company"]
        // });
        //
        // const array3 = await nodesList.concat(detailData.data);
        // setNodesList(array3);
        setCounterDetail(counter);
        setAgendaDetail(agenda.data);
    }

    const onTabsSelectionChanged = (arg) => {
        if (arg && arg.name === 'selectedIndex') {
            setSelectedIndex(arg.value);
        }
    };

    return (
        <div>
            {/!*<OgLoader isLoading={loadingGrid} position={{of: '#gridLoad'}} message='Түр хүлээнэ үү...'/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position1}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}

            {/!*<LoadPanel*!/}
            {/!*    position={position2}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}

            {/!*<LoadPanel*!/}
            {/!*    position={position3}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}

            {/!*<LoadPanel*!/}
            {/!*    position={position4}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position5}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position6}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position7}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position8}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position9}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position10}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}
            {/!*<LoadPanel*!/}
            {/!*    position={position11}*!/}
            {/!*    visible={loadingGrid}*!/}
            {/!*    shading={true}*!/}
            {/!*    message = 'Түр хүлээнэ үү...'*!/}
            {/!*    shadingColor="rgba(0,0,0, 0.2)"*!/}
            {/!*!/>*!/}

            <div className={'row'}>
                <div className={'col-12'}>
                    <div className='card'>
                        <Tabs
                            dataSource={tabs}
                            selectedIndex={selectedIndex}
                            style={{border: 0, borderBottom: '1px solid #e8e8e8'}}
                            onOptionChanged={onTabsSelectionChanged}
                        />
                        {selectedIndex === 1 &&
                            <div className="card-body">
                                {/!*<div className='card-header'>*!/}
                                {/!*    <span>Газрын зураг</span>*!/}
                                {/!*</div>*!/}
                                <MapComponent onClick = {onMapClick} selectedCode={selectedAimagCode} />
                                {/!*{nodesList.length &&*!/}
                                {/!*<div>*!/}
                                {/!*    <OrganizationChart nodes={nodesList} onChange={handleChange}/>*!/}
                                {/!*</div>*!/}
                                {/!*}*!/}
                            </div>
                        }
                        {selectedIndex === 0 &&
                        <div className="card-body">
                            {/!*<div className='card-header'>*!/}
                            {/!*    <span>Байгууллагын бүтэц</span>*!/}
                            {/!*</div>*!/}
                            {/!*<MapComponent onClick = {onMapClick} selectedCode={selectedAimagCode} />*!/}
                            {nodesList.length &&
                            <div style={{height: '100%'}}>
                                {/!*<OrganizationChart nodes={nodesList} onChange={handleChange}/>*!/}
                                {/!*<OrgChartTest nodes={nodesList} />*!/}
                                <OrgChart nodes={nodesList} onChange={(e)=>handleChange(e)}/>
                            </div>
                            }
                        </div>
                        }
                    </div>
                </div>
                {selectedItem && selectedIndex === 0 &&
                <div className='col-12'>
                    <div className='card' style={{paddingBottom: 10 }}>
                        <div className='card-header' style={{ paddingLeft: 50 }}>
                            <span style={{color: '#1353B5'}}>{selectedItem.name}</span>
                        </div>
                        <div className='row'>
                            <div className='col-6' style={{ display: 'flex', justifyContent: 'center', alignContent: 'center' }}>
                                <div style={{ width: '70%', borderRadius: 5, borderRight: "1px solid #F5E089", borderTop: "1px solid #F5E089",
                                    borderLeft: "1px solid #F5E089", borderBottom: "1px solid #F5E089", display: 'flex' }}>
                                    <div style={{ paddingLeft: 30, width: '100%' }}>
                                        <span style={{ color: '#1353B5', fontSize: 20 }}>Ажиллагсдын тоо</span>
                                        <br/>
                                        <div className='row'>
                                            <div style={{ width: '50%', justifyContent: 'flex-end', alignContent: 'center', display: 'flex', paddingRight: 50, paddingTop: 30 }}>
                                                <img style={{ width: 60, height: 60 }} src={GroupWorker} />
                                            </div>
                                            <div style={{ width: '50%', alignSelf: 'center', display: 'flex', paddingTop: 30 }}>
                                                <span style={{ color: '#1353B5', fontSize: 32, fontWeight: 'bold' }}>{counterDetail}</span>
                                            </div>
                                        </div>
                                        <br/>
                                        <div style={{ width: '100%', justifyContent: 'center', alignContent: 'center', display: 'flex' }}>
                                            <div style={{ backgroundColor: '#F5E089', width: '90%', height: 1 }} />
                                        </div>
                                        <br/>
                                        <div className='row'>
                                            {
                                                agendaDetail.length > 0 &&
                                                agendaDetail.map(data => {
                                                    return (
                                                        <div style={{ width: '25%' }}>
                                                            <span style={{color: '#000', paddingLeft: 20, fontSize: 12, fontWeight: 'bold'}}>{data.econ_category_name}</span>
                                                            <br/>
                                                            <span style={{color: '#1353B5', paddingLeft: 20, fontSize: 25, fontWeight: 'bold'}}>{data.cnt_employee.replace(/.00000/g, "")}</span>
                                                            <br/>
                                                            <span style={{color: '#000', paddingLeft: 20, fontSize: 12, fontWeight: 'bold'}}>{data.budget_status_name}</span>
                                                        </div>
                                                    )
                                                })
                                            }
                                            {/!*<div style={{ width: '25%' }}>*!/}
                                            {/!*    <span style={{color: '#000', paddingLeft: 30}}>Удирдах</span>*!/}
                                            {/!*    <br/>*!/}
                                            {/!*    <span style={{color: '#1353B5', paddingLeft: 30, fontSize: 25, fontWeight: 'bold'}}>1000</span>*!/}
                                            {/!*    <br/>*!/}
                                            {/!*    <span style={{color: '#000', paddingLeft: 30}}>Тодотгосон</span>*!/}
                                            {/!*</div>*!/}
                                            {/!*<div style={{ width: '25%' }}>*!/}
                                            {/!*    <span style={{color: '#1353B5', paddingLeft: 30, fontSize: 25, fontWeight: 'bold'}}>250</span>*!/}
                                            {/!*    <br/>*!/}
                                            {/!*    <span style={{color: '#000', paddingLeft: 30}}>Гүйцэтгэх</span>*!/}
                                            {/!*</div>*!/}
                                            {/!*<div style={{ width: '25%' }}>*!/}
                                            {/!*    <span style={{color: '#1353B5', paddingLeft: 30, fontSize: 25, fontWeight: 'bold'}}>250</span>*!/}
                                            {/!*    <br/>*!/}
                                            {/!*    <span style={{color: '#000', paddingLeft: 30}}>Үйлчлэх</span>*!/}
                                            {/!*</div>*!/}
                                            {/!*<div style={{ width: '25%' }}>*!/}
                                            {/!*    <span style={{color: '#1353B5', paddingLeft: 30, fontSize: 25, fontWeight: 'bold'}}>250</span>*!/}
                                            {/!*    <br/>*!/}
                                            {/!*    <span style={{color: '#000', paddingLeft: 30}}>Гэрээт</span>*!/}
                                            {/!*</div>*!/}
                                        </div>
                                        <br />
                                        <div style={{ paddingTop: 10 }} />
                                    </div>
                                </div>
                            </div>

                            <div className='col-6' style={{ display: 'flex', justifyContent: 'flex-start', alignContent: 'center' }}>
                                <div style={{ width: '70%', borderRadius: 5, borderRight: "1px solid #89DACD", borderTop: "1px solid #89DACD",
                                    borderLeft: "1px solid #89DACD", borderBottom: "1px solid #89DACD", display: 'flex' }}>
                                    <div style={{ paddingLeft: 30, width: '100%' }}>
                                        <span style={{ color: '#1353B5', fontSize: 20 }}>Төсөл, Зориулалт</span>
                                        <br/>
                                        <div className='row'>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <img style={{ width: 60, height: 60 }} src={Document} />
                                            </div>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <span style={{ color: '#1353B5', fontSize: 32, fontWeight: 'bold' }}>{cntAgenda}</span>
                                            </div>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <span style={{ color: '#000', fontSize: 15 }}>Төсөл, хөтөлбөр</span>
                                            </div>
                                        </div>
                                        <br/>
                                        <div style={{ width: '100%', justifyContent: 'center', alignContent: 'center', display: 'flex' }}>
                                            <div style={{ backgroundColor: '#89DACD', width: '90%', height: 1 }} />
                                        </div>
                                        <br/>
                                        <div className='row'>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <img style={{ width: 60, height: 60 }} src={Calendar} />
                                            </div>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <span style={{ color: '#1353B5', fontSize: 32, fontWeight: 'bold' }}>{cntEvent}</span>
                                            </div>
                                            <div className='col-4' style={{ paddingTop: 30, paddingLeft: 30 }}>
                                                <span style={{ color: '#000', fontSize: 15 }}>Зориулалт</span>
                                            </div>
                                        </div>
                                        <br />
                                        <div style={{ paddingTop: 10 }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                }
                {/!*<div className='col-3' style={{display: 'flex', flexDirection:'column'}}>*!/}

                {/!*    <div className='card' style={{height:'100%'}} id='graphLoad9'>*!/}
                {/!*        <RightDisplayComponent*!/}
                {/!*            orgTypeId={1}*!/}
                {/!*            textColor ='dark-blue-text'*!/}
                {/!*            buttonProps = 'card-header-button blue-purple-text'*!/}
                {/!*            title = ' Төсөвт байгууллага'*!/}
                {/!*            colorType = 'card-header blue-purple-background'*!/}
                {/!*            mainContent={orgTypeId}*!/}
                {/!*        />*!/}
                {/!*    </div>*!/}
                {/!*    <div className='card'  style={{height:'100%'}} id='graphLoad10'>*!/}
                {/!*        <RightDisplayComponent*!/}
                {/!*            orgTypeId={2}*!/}
                {/!*            textColor = '#337AB7'*!/}
                {/!*            buttonProps = 'card-header-button blue-purple-text'*!/}
                {/!*            title = ' Гадаадын зээл, тусламж'*!/}
                {/!*            colorType = 'card-header blue-purple-background'*!/}
                {/!*            mainContent ={orgTypeId2}*!/}
                {/!*        />*!/}
                {/!*    </div>*!/}
                {/!*    <div className='card'  style={{height:'100%'}} id='graphLoad11'>*!/}
                {/!*        <RightDisplayComponent*!/}
                {/!*            orgTypeId={3}*!/}
                {/!*            textColor = 'blue-purple-text'*!/}
                {/!*            buttonProps = 'card-header-button blue-purple-text'*!/}
                {/!*            title = 'Төрийн өмчит '*!/}
                {/!*            colorType = 'card-header blue-purple-background'*!/}
                {/!*            mainContent ={orgTypeId3}*!/}
                {/!*        />*!/}
                {/!*    </div>*!/}
                {/!*</div>*!/}

            </div>
            {selectedIndex === 1 &&
            <div>
                <div className='row'>
                    <div className='col-3' >
                        <div className='card' id='graphLoad1'>
                            <MiddleDisplayComponent
                                orgTypeId={1}
                                textColor='dark-blue-text'
                                buttonProps='card-header-button dark-blue-text'
                                title='Байгууллага'
                                colorType='card-header dark-blue-background'
                                mainContent={organizationNumber}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad2'>
                            <MiddleDisplayComponent
                                orgTypeId={1}
                                textColor='dark-green-text'
                                buttonProps='card-header-button dark-green-text'
                                title='Нийт албан хаагч'
                                colorType='card-header dark-green-background'
                                mainContent={employerNumber}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad3'>
                            <MiddleDisplayComponent
                                orgTypeId={1}
                                textColor='purple-text'
                                buttonProps='card-header-button purple-text'
                                title='Нийт төсөл, хөтөлбөр'
                                colorType='card-header purple-background'
                                mainContent={eventNumber}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad4'>
                            <MiddleDisplayComponent
                                orgTypeId={1}
                                textColor='blue-text'
                                buttonProps='card-header-button blue-text'
                                title='Нийт арга  хэмжээ'
                                colorType='card-header blue-background'
                                mainContent={agendaNumber}
                            />
                        </div>
                    </div>
                </div>
                <div className='row'>
                    <div className='col-3'>
                        <div className='card' id='graphLoad5'>
                            <BottomDisplayComponent
                                orgTypeId={1}
                                buttonProps='card-header-button dark-blue-text'
                                chartProps='dark-blue-text'
                                title='Нийт арга  хэмжээ'
                                barProps='#586980'
                                data={chartData}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad6'>
                            <BottomDisplayComponent
                                orgTypeId={1}
                                buttonProps='card-header-button dark-green-text'
                                chartProps='dark-green-text'
                                title='Албан хаагчид'
                                barProps='#456C68'
                                data={employerChart}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad7'>
                            <BottomDisplayComponent
                                orgTypeId={1}
                                buttonProps='card-header-button purple-text'
                                chartProps='purple-text'
                                title='Төсөл, хөтөлбөр'
                                barProps='#6B6698'
                                data={eventChart}
                            />
                        </div>
                    </div>
                    <div className='col-3'>
                        <div className='card' id='graphLoad8'>
                            <BottomDisplayComponent
                                orgTypeId={1}
                                buttonProps='card-header-button blue-text'
                                chartProps='blue-text'
                                title='Арга  хэмжээ'
                                barProps='#78B6D9'
                                data={agendaChart}
                            />
                        </div>
                    </div>
                    {/!*<div className='row'>*!/}
                    {/!*    {remainingData.map((i,index) =>*!/}
                    {/!*        <div className='col-12' key={index}>*!/}
                    {/!*            <div className='card' id='firstdonut'>*!/}
                    {/!*                <Donut1Component*!/}
                    {/!*                    textColor='white'*!/}
                    {/!*                    title={`${i.name}`}*!/}
                    {/!*                    buttonProps='card-header-button green-text'*!/}
                    {/!*                    palette="Soft Pastel"*!/}
                    {/!*                    data={{data: i.val}}*!/}
                    {/!*                    link={LinkGo}*!/}
                    {/!*                    id={index + 4}*!/}
                    {/!*                />*!/}
                    {/!*            </div>*!/}
                    {/!*        </div>*!/}
                    {/!*    )}*!/}
                    {/!*</div>*!/}
                </div>
            </div>
            }
        </div>

    )
}



export default Home;
*/
