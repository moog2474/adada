import React, { useState, useEffect } from 'react';
import {Button as B} from 'devextreme-react/button';
import { TextBox } from "devextreme-react/text-box";
import { DataGrid, Column, Button, Paging, Pager, ColumnFixing } from 'devextreme-react/data-grid';
import { Popup, Position, ToolbarItem } from 'devextreme-react/popup'
import SMSService from '../../services/api/sms';
import { useHistory } from "react-router-dom"
import OGPopup from "../../components/OGPopup/OGPopup";

function AutoSMS() {
    const history = useHistory();
    const [scheduleSmsList, setScheduleSmsList] = useState([]);
    const [popupEdit, setPopupEdit] = useState(false);
    const [editRowData, setEditRowData] = useState({});
    const [frequency, setFrequency] = useState('');
    const [deletePopup, setDeletePopup] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [name, setName] = useState('');
    const [noDataText, setNoDataText] = useState('Түр хүлээнэ үү...');

    useEffect(() => {
        console.log('useEffect');

        const fetchData = async () => {
            await getAutoSMSList();
        };

        fetchData().catch(console.error);
    }, []);

    const getAutoSMSList = async () => {
        try {
            setNoDataText('Түр хүлээнэ үү...');
            const response = await SMSService.getAutoList();
            let data = response.data || [];
            setScheduleSmsList(data);
            if (data.length === 0) {
                setNoDataText('Мэдээлэл байхгүй байна')
            }
        } catch (e) {
            console.log('getAutoSMSList error', e);
            setNoDataText('Алдаа гарлаа дахин оролдоно уу');
        }
    }

    const redirect = (url) => {
        history.push(url)
    }

    const scheduleStatus = (dataCell) => {
        let data = dataCell.data;
        let schedule_status = data.schedule_status;
        switch (schedule_status) {
            case 'stopped': return <div style={{display: 'flex', alignItems: 'center', gap: 5, color: 'red'}}><div style={{width: 10, height: 10, borderRadius: 5, background: 'red'}}/> зогссон</div>
            case 'running': return <div style={{display: 'flex', alignItems: 'center', gap: 5, color: 'green'}}><div style={{width: 10, height: 10, borderRadius: 5, background: 'green'}}/> ажиллаж байна</div>
            default: <div>төлөв байхгүй</div>
        }
    }

    const scheduleFrequency = (dataCell) => {
        let data = dataCell.data;
        return <div>{data.frequency}</div>
    }

    const cellSendType = (dataCell) => {
        let data = dataCell.data;
        let sendTypeList = [
            {
                id: 5,
                name: 'Бүгд'
            },
            {
                id: 1,
                name: 'Байгууллага'
            },
            {
                id: 2,
                name: 'Албан тушаал'
            },
            {
                id: 3,
                name: 'Ажилтан'
            },
            {
                id: 4,
                name: 'Утасны дугаар'
            }
        ];

        let f = sendTypeList.find(v => v.id === data.send_type) || {};
        return f['name'] || '';
    }

    const cellOrgName = (dataCell) => {
        let data = dataCell.data;
        return data['Organization.name'] || ''
    }

    const cellPositionName = (dataCell) => {
        let data = dataCell.data;
        return data['org_position.name'] || ''
    }

    const cellWorkerName = (dataCell) => {
        let data = dataCell.data;
        let name = '';
        if (data['org_worker.last_name'] && data['org_worker.first_name']) {
            name = `${(data['org_worker.last_name'] || '').slice(0,1)}.${data['org_worker.first_name']}`
        }
        return name
    }

    const cellTemplateName = (dataCell) => {
        let data = dataCell.data;
        return data['sms_template_data.name'] || '';
    }

    const visibleBtnStop = (e) => {
        let data = e.row.data;
        return data.schedule_status === 'running';
    }

    const visibleBtnStart = (e) => {
        let data = e.row.data;
        return data.schedule_status === 'stopped';
    }

    const visibleBtnEdit = (e) => {
        let data = e.row.data;
        return data.schedule_status === 'stopped';
    }

    const stopScheduleSMS = async (e) => {
        let data = e.row.data;
        await SMSService.stopAuto(data.id);
        await getAutoSMSList();
    }

    const startScheduleSMS = async (e) => {
        let data = e.row.data;
        await SMSService.startAuto(data.id, data.frequency);
        await getAutoSMSList();
    }

    const removePopup = async (e) => {
        let data = e.row.data;
        setName(data.name);
        setDeleteId(data.id)
        setDeletePopup(true)
    }

    const removeScheduleSMS = async () => {
        setDeleteLoading(true);
        await SMSService.deleteAuto(deleteId);
        setScheduleSmsList(scheduleSmsList.filter(v => v.id !== deleteId));
        // console.log('data', deleteId);
        setDeleteLoading(false);
        setDeletePopup(false);
    }

    const hidePopup = () => {
        setDeletePopup(false)
    }

    const editScheduleSMS = async (e) => {
        let data = e.row.data;
        setEditRowData(data);
        setFrequency(data.frequency);
        setPopupEdit(true);
    }

    const onValueChangedFrequency = (e) => {
        let data = e.value;
        setFrequency(data);
    }

    return (<div style={{display: 'flex', flexDirection: 'column', margin: 10, gap: 10}}>
        {/*<div style={{display: 'flex', gap: 10}}>*/}
        {/*    <Button text={'SMS илгээх'} onClick={() => console.log('create schedule sms')}/>*/}
        {/*</div>*/}
        <div>
            <DataGrid
                showBorders={true}
                noDataText={noDataText}
                columnAutoWidth={true}
                dataSource={scheduleSmsList}
                wordWrapEnabled={true}
                rowAlternationEnabled={true}
            >
                <ColumnFixing enabled={true}/>
                <Column caption={'Д/д'} dataField={'id'} width={50} />
                <Column caption={'Нэр'} dataField={'name'} width={200}/>
                <Column caption={'Төрөл'} cellRender={cellSendType} width={100}/>
                <Column caption={'Байгууллагын нэр'} cellRender={cellOrgName} width={200}/>
                <Column caption={'Албан тушаал'} cellRender={cellPositionName} width={200}/>
                <Column caption={'Ажилтны нэр'} cellRender={cellWorkerName}/>
                <Column caption={'Утасны дугаар'} dataField={'phone_number'} width={120}/>
                <Column caption={'Загвар нэр'} cellRender={cellTemplateName}/>
                <Column caption={'Загвар'} dataField={'sms_template'} width={300}/>
                <Column caption={'Давтамж нэр'} fixed={true} fixedPosition={'right'} dataField={'frequency_name'}/>
                <Column caption={'Давтамж'} fixed={true} fixedPosition={'right'} cellRender={scheduleFrequency} width={100}/>
                <Column caption={'Төлөв'} fixed={true} fixedPosition={'right'} cellRender={scheduleStatus} width={120} />
                <Column caption={'Үйлдэл'} fixed={true} fixedPosition={'right'} width={120} type={'buttons'}>
                    <Button text={'Эхлүүлэх'} visible={visibleBtnStart} onClick={startScheduleSMS}/>
                    <Button text={'Зогсоох'} visible={visibleBtnStop} onClick={stopScheduleSMS}/>
                    <Button render={({data}) => {
                        return <a id={`deleteRow${data.id}`} className={'dx-link'}>Устгах</a>
                    }} disabled={deleteLoading} visible={visibleBtnStart} onClick={removePopup} />
                </Column>
            </DataGrid>

            <Popup visible={deletePopup}
                   onHiding={hidePopup}
                   dragEnabled={false}
                   hideOnOutsideClick={true}
                   showCloseButton={false}
                   showTitle={true}
                   title="Устгах"
                   container=".dx-viewport"
                   width={300}
                   height={200}
            >
                <Position at={'bottom'} my={'center'} of={`#deleteRow${deleteId}`} collision={'fit'}/>
                <ToolbarItem
                    widget="dxButton"
                    toolbar="bottom"
                    location="before"
                    options={{text: 'Устгах', onClick: removeScheduleSMS}}
                />
                <ToolbarItem
                    widget="dxButton"
                    toolbar="bottom"
                    location="after"
                    options={{text: 'Үгүй', onClick: hidePopup}}
                />
                <p>"{name}" нэртэй автомат SMS устгах уу ?</p>
            </Popup>

            <OGPopup
                title={'Давтамж засах'}
                // titleBackground={'#ffffff'}
                // titleColor={'#000000'}
                icon={''}
                isOpen={popupEdit}
                width={270}
                height={230}
                noFooter={true}
                closeModal={() => setPopupEdit(false)}>
                <div style={{ display: 'flex', flexDirection: 'row', gap: 10, padding: 10 }}>
                    <TextBox label={'Автомат илгээгдэх давтамж'}
                             labelMode={'floating'}
                             value={frequency} onValueChanged={onValueChangedFrequency}/>
                    <B  text={'хадгалах'} onClick={() => console.log('save')}/>
                </div>
            </OGPopup>
        </div>
    </div>)
}

export default AutoSMS;
