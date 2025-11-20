import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from 'devextreme-react/button';
import { DataGrid, Column, Paging, Pager } from 'devextreme-react/data-grid';
import TextBox from 'devextreme-react/text-box';
import SelectBox from 'devextreme-react/select-box';
import { LoadIndicator } from 'devextreme-react/load-indicator';
import SMSService from '../../services/api/sms';

function ListSMS() {
    const dataGrid = useRef(null);
    const [smsList, setSMSList] = useState([]);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [workerName, setWorkerName] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()+1);
    const [loadIndicatorVisible, setLoadIndicatorVisible] = useState(false);
    const [noDataText, setNoDataText] = useState('Түр хүлээнэ үү...');
    const yearList = Array.from(
        { length: (new Date().getFullYear() - 2025) / 1 + 1 },
        (value, index) => 2025 + index * 1
    );
    const monthList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

    useEffect(() => {
        const fetchData = async () => {
            try {
                setNoDataText('Түр хүлээнэ үү...');
                const response = await SMSService.getSMSList(selectedYear, selectedMonth);
                let data = response.data || [];
                setSMSList(data);
                if (data.length === 0) {
                    setNoDataText('Мэдээлэл байхгүй байна');
                }
            } catch (e) {
                setNoDataText('Алдаа гарлаа дахин оролдоно уу');
            }
        };

        fetchData().catch(console.error);
    }, []);

    const cellWorkerName = (dataCell) => {
        let data = dataCell.data;
        let name = '';
        if (data.org_worker?.last_name && data.org_worker?.first_name) {
            name = `${(data.org_worker?.last_name || '').slice(0,1)}.${data.org_worker?.first_name}`
        }
        return name
    }

    const searchSMS = async () => {
        try {
            setNoDataText('Түр хүлээнэ үү...');
            setSMSList([]);
            setLoadIndicatorVisible(true);
            const response = await SMSService.getSMSList(selectedYear, selectedMonth, phoneNumber, workerName);
            let data = response.data || [];
            setSMSList(data);
            if (data.length === 0) {
                setNoDataText('Мэдээлэл байхгүй байна');
            }
            setLoadIndicatorVisible(false);
        } catch (e) {
            setNoDataText('Алдаа гарлаа дахин оролдоно уу');
        }
    }

    const onValueChangedPhone = (e) => {
        let data = e.value;
        setPhoneNumber(data);
    }

    const onValueChangedWorker = (e) => {
        let data = e.value;
        setWorkerName(data);
    }

    const onValueChangedYear = (e) => {
        let data = e.value;
        setSelectedYear(data);
    }

    const onValueChangedMonth = (e) => {
        let data = e.value;
        setSelectedMonth(data);
    }

    return (<div style={{display: 'flex', flexDirection: 'column', margin: 10, gap: 20}}>
        <div style={{display: 'flex', gap: 10}}>
            <TextBox label={'Утасны дугаар'} labelMode={'floating'} placeholder={'бичих'} value={phoneNumber} onValueChanged={onValueChangedPhone} showClearButton={true}/>
            <TextBox label={'Ажилтны нэр'} labelMode={'floating'} placeholder={'бичих'} value={workerName} onValueChanged={onValueChangedWorker} showClearButton={true}/>
            {/*<DateRangeBox labelMode={'floating'} defaultValue={initialValue} onValueChanged={onCurrentValueChange}/>*/}
            <SelectBox label={'Он'} labelMode={'floating'} width={100} dataSource={yearList} value={selectedYear} onValueChanged={onValueChangedYear}/>
            <SelectBox label={'Сар'} labelMode={'floating'} width={100} dataSource={monthList} value={selectedMonth} onValueChanged={onValueChangedMonth}/>
            {/*<Button text={'Хайх'} style={{height: 34, marginTop: 7.5}} onClick={searchSMS}/>*/}
            <Button
                id="button"
                disabled={loadIndicatorVisible}
                style={{height: 34, marginTop: 7.5}}
                onClick={searchSMS}
            >
                <LoadIndicator
                    className="button-indicator"
                    height={20}
                    width={20}
                    visible={loadIndicatorVisible}
                />
                <span className="dx-button-text">Хайх</span>
            </Button>
        </div>
        <div>
            <DataGrid
                ref={dataGrid}
                showBorders={true}
                noDataText={noDataText}
                columnAutoWidth={true}
                dataSource={smsList}
                wordWrapEnabled={true}
                rowAlternationEnabled={true}
                loadPanel={{ text: 'Уншиж байна.' }}
            >
                <Column caption={'Д/д'} dataField={'id'} width={50} />
                <Column caption={'Утасны дугаар'} dataField={'phone_number'} width={120} />
                <Column caption={'Ажилтан'} cellRender={cellWorkerName} />
                <Column caption={'SMS'} dataField={'sms_text'} />
                <Column caption={'Байгууллага'} dataField={'Organization.name'} width={200} />
                <Column caption={'Албан тушаал'} dataField={'org_position.name'} width={200} />
                <Column caption={'Төлөв'} dataField={'sms_status'}/>
                <Column caption={'Огноо'} dataField={'createdAt'} dataType={'datetime'} format={'yyyy-MM-dd HH:mm'} width={120} />
                {/*<Pager showPageSizeSelector={true} allowedPageSizes={allowedPageSizes} showNavigationButtons={true} />*/}
                <Paging defaultPageSize={20} />
                <Pager
                    visible={true}
                    allowedPageSizes={[5, 10, 'all']}
                    displayMode={'full'}
                    showPageSizeSelector={true}
                    showInfo={true}
                    showNavigationButtons={true}
                />
            </DataGrid>
        </div>
    </div>)
}

export default ListSMS;
