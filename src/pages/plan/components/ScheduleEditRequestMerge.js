import React, {useContext, useEffect, useState} from "react";
import DataGrid, {Column, Lookup} from "devextreme-react/data-grid";
import Button from "devextreme-react/button";
import ScheduleService from "../../../services/api/scheduleService";
import moment from "moment";
import notify from "devextreme/ui/notify";
import ScrollView from "devextreme-react/scroll-view";
import {UserContext} from "../../../hooks/UserContext";
import {confirm} from "devextreme/ui/dialog";
import {numberWithCommas} from "../../../util";
import {urlServer} from "../../../shared/lib/request";
import {Template, Popup} from "devextreme-react";
import TabPanel from "devextreme-react/tab-panel";
import RequestInformation from "./RequestInformation"
import {Item} from "devextreme-react/box";
import LoadPanelComponent from "../../budget/components/loadPanel";
import ScheduleChanges from "./ScheduleEditRequestMerge/ScheduleChanges";

const ScheduleEditRequestMerge = (props) => {

    const {user} = useContext(UserContext);
    const [requests, setRequests] = useState(null);
    const [popupState, setPopupState] = useState(false);
    const [currentRequest, setCurrentRequest] = useState(null)
    const [loader, setLoader] = useState(false)

    useEffect(() => {
        downloadFile()
        // console.log("schedule merge props:", props)
    }, [props.deps])

    const downloadFile = async () => {
        setLoader(true)
            ScheduleService.getMergeRequest()
                .then((res)=>{
                    setRequests(res)
                    // console.log("requests", res)
                })
                .catch((e)=>{
                    console.log(e)
                })
                .finally(()=>{
                    setLoader(false)
                })
    }
    const renderCustomTmp = (options) => {
        return (

            <div>
                <Button text="decline" type="default"/>
            </div>

        )
    }

    const requestClickHandler = (options)  =>{
        setPopupState(true)
        // setCurrentRequest(options)
        const req = requests.filter(request => request.request_code === options.value)
        setCurrentRequest(req)
        // console.log("filtered options", req)
    }

    const requestRender = (options) => {
        return <div onClick={()=>{requestClickHandler(options)}} style={{color:"blue", fontWeight:"bold"}}>{options.value}</div>
    }

    return (
        <div>
        <LoadPanelComponent visible={loader} />
        <ScrollView id="hereYouLoad">
            <div>
                <div className="card">
                    <div className="card-header">
                        <span>Хүсэлтийн мэдээлэл</span>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            <DataGrid dataSource={requests} rowAlternationEnabled={true} showBorders={true} wordWrapEnabled={true} allowColumnResizing={true} allowColumnReordering={true}>
                                <Column dataField="request_code"            alignment="left" caption="request_code" cellRender={requestRender}/>
                                <Column dataField="org_name"                alignment="left" caption="Байгууллага"/>
                                <Column dataField="agenda_name"             alignment="left" caption="Хөтөлбөр"/>
                                <Column dataField="event_name"              alignment="left" caption="Зориулалт"/>
                                <Column dataField="econ_name"               alignment="left" caption="Эдийн засгийн ангилал"/>
                                <Column dataField="budget_year"             alignment="left" caption="Төсвийн жил"/>
                                <Column dataField="month"                   alignment="left" caption="Сар"/>
                                <Column dataField="budget_month_amount"     alignment="left" caption="Батлагдсан төсөв" cellRender={(e) => {return numberWithCommas(e.text)}}/>
                                <Column dataField="credit"                  alignment="left" caption="Кредит" cellRender={(e) => {return numberWithCommas(e.text)}}/>
                                <Column dataField="debit"                   alignment="left" caption="Дэбт" cellRender={(e) => {return numberWithCommas(e.text)}}/>
                                <Column dataField="type_name"               alignment="left" caption="Төрөл"/>
                                <Column dataField="transfer_comment"        alignment="left" caption="Шилжүүлгийн тайлбар"/>
                                <Column alignment="right" caption="Үйлдэл" cellTemplate="customizedTmp"/>
                                <Template name="customizedTmp" render={renderCustomTmp}/>
                            </DataGrid>
                        </div>
                    </div>
                </div>
            </div>
        </ScrollView>
        <Popup
            visible={popupState}
            title={currentRequest?currentRequest?.[0]?.request_code:""}
            showTitle={true}
            height={"95%"}
            position={"top"}
            onHiding={()=>setPopupState(false)}>
                <ScrollView>
                <TabPanel>
                        <Item title="Хүсэлтийн мэдээлэл">
                            <RequestInformation request={currentRequest} tab={false}/>
                        </Item>
                        <Item title="Хуваарийн өөрчлөлт">
                            <ScheduleChanges/>
                        </Item>
                    </TabPanel>
                </ScrollView>
        </Popup>
        </div>
    )
}

export default ScheduleEditRequestMerge
