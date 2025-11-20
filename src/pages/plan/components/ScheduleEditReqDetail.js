import React, {useContext, useEffect, useState} from "react";
import DataGrid, {Column} from "devextreme-react/data-grid";
import Button from "devextreme-react/button";
import ScheduleService from "../../../services/api/scheduleService";
import moment from "moment";
import notify from "devextreme/ui/notify";
import ScrollView from "devextreme-react/scroll-view";
import {UserContext} from "../../../hooks/UserContext";
import {confirm} from "devextreme/ui/dialog";
import {numberWithCommas} from "../../../util";
import {urlServer} from "../../../shared/lib/request";

const ScheduleEditReqDetail = (props) => {

    const {user} = useContext(UserContext);
    const [addedDescription, setAddedDescription] = useState('');
    const [attachedFile, setAttachedFile] = useState('');


    // console.log("ScheduleEditReqDetail props", props)

    useEffect(() => {
        downloadFile()
    }, [props.selectedScheduleTransfer])

    const downloadFile = async () => {
        try {
            let result = await ScheduleService.getFileNameById(props.selectedScheduleTransfer.fileId)
            setAttachedFile(result.data.file_name)
        } catch (e) {
            console.log(e);
        }
    }
    const setRequestIsApprove = async (status, text) => {
        try {
            // console.log(status, text);

            if (addedDescription.length < 1) {
                notify('Тайлбар бичнэ үү!', "warning", 2000);
                return
            }

            let result = confirm(`<i>Хүсэлтийг ${text} төлөвт оруулахад итгэлтэй байна уу?</i>`, "Баталгаажуулалт");

            result.then(async (dialogResult) => {
                if (dialogResult) {
                    await ScheduleService.setIsApprove(
                        props.selectedScheduleTransfer.id,
                        {
                            status: status,
                            decision: {
                                userId: user.id,
                                userName: user.first_name ? user.first_name + ' ' : '' + user.last_name ? user.last_name : '',
                                status: status,
                                statusName: text,
                                description: addedDescription,
                                modified_date: new moment(new Date()).format("YYYY-MM-DD HH:MM:SS")
                            }
                        })
                    if (status === 6) {
                        let isChanged = await ScheduleService.doChangesOnBudged(props.selectedScheduleTransfer.id)
                        notify(isChanged.message, "success", 2000);
                        window.location.reload()
                    } else {
                        window.location.reload()
                    }
                }
            });
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }
    const handleAddedDesc = (data) => {
        setAddedDescription(data.target.value)
    }
    return (
        <ScrollView id="hereYouLoad">
            <div>
                <div className="card">
                    <div className="card-header">
                        <span>Хүсэлтийн мэдээлэл</span>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            <div className="col-6">
                                <div className="row">
                                    <div className="col-3">
                                        <label>Хүсэлтийн дугаар:</label>
                                    </div>
                                    <div className="col-9">
                                        <label> <b>{props.selectedScheduleTransfer.request_code}</b></label>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="row">
                                    <div className="col-3">
                                        <label style={{color: 'red'}}>Шилжүүлэгч: </label>
                                    </div>
                                    <div className="col-9">
                                        <label>{props.selectedScheduleTransfer?.from_org.length > 0 && props.selectedScheduleTransfer?.from_org.map((data, index) => {
                                            return (
                                                <div>
                                                    {props.selectedScheduleTransfer?.from_org.length > 1 &&
                                                    <b key={index} style={{float: 'center'}}> {index + 1}. {data.name}  </b>
                                                    }
                                                    {props.selectedScheduleTransfer?.from_org.length === 1 &&
                                                        <b key={index} style={{float: 'center'}}> {data.name}  </b>
                                                    }
                                                </div>
                                            )})}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-6">
                                <div className="row">
                                    <div className="col-3">
                                        <label style={{color: 'green'}}>Хүлээн авагч:</label>
                                    </div>
                                    <div className="col-9">
                                        <label>{props.selectedScheduleTransfer.to_org.length > 0 && props.selectedScheduleTransfer.to_org.map((data, index) => {
                                            return (<div>
                                                {props.selectedScheduleTransfer.to_org.length > 1 &&
                                                    <b key={index} style={{float: 'center'}}> {index + 1}. {data.name}  </b>
                                                }
                                                {props.selectedScheduleTransfer.to_org.length === 1 &&
                                                    <b key={index} style={{float: 'center'}}> {data.name}  </b>
                                                }
                                            </div>)})}
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="row">
                                    <div className="col-3">
                                        <label>Хүсэлтийн тайлбар: </label>
                                    </div>
                                    <div className="col-9">
                                        <label>
                                            {props.selectedScheduleTransfer.request_note &&
                                                <div><b style={{float: 'center'}}> {props.selectedScheduleTransfer.request_note}  </b></div>
                                            }
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <br/>
                            <DataGrid dataSource={props.scheduleTransferDetailData} rowAlternationEnabled={true} showBorders={true} wordWrapEnabled={true} allowColumnResizing={true} allowColumnReordering={true}>
                                {/*<Column dataField="aimag_name"          caption="Төсөв"/>*/}
                                <Column dataField="cross"            alignment="left" caption="Гүйлгээний дугаар"/>
                                <Column dataField="org_name"         alignment="left" caption="Байгууллага"/>
                                <Column dataField="agenda_name"      alignment="left" caption="Хөтөлбөр"/>
                                <Column dataField="event_name"       alignment="left" caption="Зориулалт"/>
                                <Column dataField="econ_name"        alignment="left" caption="Эдийн засгийн ангилал"/>
                                <Column dataField="budget_year"      alignment="left" caption="Төсвийн жил"/>
                                <Column dataField="month"            alignment="left" caption="Сар"/>
                                <Column dataField="credit"           alignment="left" caption="cr" cellRender={(e) => {return numberWithCommas(e.text)}}/>
                                <Column dataField="debit"            alignment="left" caption="db" cellRender={(e) => {return numberWithCommas(e.text)}}/>
                                <Column dataField="type_name"        alignment="left" caption="Төрөл"/>
                                <Column dataField="transfer_comment" alignment="left" caption="Шилжүүлгийн тайлбар"/>
                            </DataGrid>
                            <br/>
                            <div className="card-header">
                                <span>Хавсаргасан маягт</span>
                            </div>
                            <div className="col-12" style={{display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center'}}>
                                {attachedFile &&
                                    <iframe width="80%" style={{height: '80vh'}} src={urlServer + `/api/file/documents/${attachedFile}`}/>
                                }
                            </div>
                        </div>


                    </div>

                </div>

                <div className="card">
                    <div className="card-header">
                        <span>Шийдвэрлэлтийн түүх</span>
                    </div>
                    <div className="card-body">
                        <DataGrid dataSource={props.selectedScheduleTransfer.decisions}
                                  rowAlternationEnabled={true} showBorders={true}
                                  wordWrapEnabled={true} allowColumnResizing={true}
                                  allowColumnReordering={true}>
                            <Column dataField="modified_date" caption="Шийдвэрлэлтийн огноо"/>
                            <Column dataField="statusName" caption="Төлөв"/>
                            <Column dataField="userName" caption="Хэрэглэгч"/>
                            <Column dataField="description" caption="Тайлбар"/>
                        </DataGrid>
                    </div>
                </div>
                {props.isHistory === false &&
                    <div className="card">
                        <div className="card-header">
                            <span>Шийдвэрлэлт</span>
                        </div>
                        <div className="card-body">

                                {/*<div className="col-6" style={{padding: '10px'}}>*/}
                                     <textarea className="form-control" style={{width: '100%', height: '150px', padding: '12px 20px', boxSizing: 'border-box', borderRadius: '4px', backgroundColor: '#f8f8f8', fontSize: '16px', resize: 'none',}}
                                                value={addedDescription} onChange={handleAddedDesc} rows="3"/>
                                    {user.organization.obt_id === 1 &&
                                        <div className="row">
                                            <div className="col-auto mr-auto">
                                            <Button className={`send`}
                                                    style={{ 'backgroundColor': '#f96f6f', 'color': 'white'}}
                                                    text="Татгалзах"
                                                    onClick={() => setRequestIsApprove(4, "ТЕЗ-Татгалзсан")}/>
                                            <Button className={`send`} style={{}}
                                                    text="Нэгтгэх" type="success"
                                                    onClick={() => setRequestIsApprove(6, "ТЕЗ-Нэгтгэсэн")}/>

                                            </div>
                                        </div>
                                    }
                                    {user.organization.obt_id === 2 &&
                                        <div className="row">
                                            <div className="col-auto mr-auto">
                                                <Button className={`send`}
                                                        style={{'backgroundColor': '#FBD6AA', 'color': 'black'}}
                                                        text="ТЕЗ-рүү хүргүүлэх" type="success"
                                                        onClick={() => setRequestIsApprove(2, "ТЕЗ-д хүргүүлсэн")}/>
                                                <Button className={`send`}
                                                        style={{ 'backgroundColor': '#f96f6f', 'color': 'white'}}
                                                        text="Татгалзах" type="default"
                                                        onClick={() => setRequestIsApprove(5, "ТТЗ-Татгалзсан")}/>
                                            </div>
                                        </div>
                                    }
                            </div>
                        {/*</div>*/}
                    </div>

                }
            </div>
        </ScrollView>
    )
}

export default ScheduleEditReqDetail
