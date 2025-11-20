import React, { useState, useEffect } from 'react';
import { Button } from 'devextreme-react/button';
import { DataGrid, Column, Paging, Pager } from 'devextreme-react/data-grid';
import Tabs from 'devextreme-react/tabs';
import SMSService from '../../services/api/sms';
import SentSMS from './sentSMS';
import ListSMS from './listSMS';
import AutoSMS from './autoSMS';
import TemplateSMS from './templateSMS';
import { useHistory } from "react-router-dom"

function SMS() {
    const history = useHistory();
    const [smsList, setSMSList] = useState([]);
    const [selectedItemIndex, setSelectedItemIndex] = useState(0);

    useEffect(() => {
        console.log('useEffect');

        const fetchData = async () => {
            const response = await SMSService.getSMSList();
            setSMSList(response.data || []);
            console.log('data', response);
        };

        fetchData().catch(console.error);
    }, []);

    const redirect = (url) => {
        history.push(url)
    }

    const onSelectionChanged = (args) => {
        let { addedItems } = args;
        let ai = addedItems[0];
        if (ai) {
            switch (ai.id) {
                case 0:
                    // let workerListService = SMSService.getWorkerList();
                    break;
                case 1: break;
                case 2: break;
                case 3: break;
                case 4: break;
                default: break;
            }
            setSelectedItemIndex(ai.id || 0);
        }
    }

    return (<div style={{display: 'flex', flexDirection: 'column', margin: 10, gap: 10}}>
        <div>
            <Tabs
                dataSource={[{id: 0, text: 'SMS илгээх'}, {id: 1, text: 'SMS жагсаалт'}, {id: 2, text: 'Автомат SMS жагсаалт'}, {id: 3, text: 'Хадгалсан загвар'}]}
                selectedIndex={selectedItemIndex}
                onSelectionChanged={onSelectionChanged}
            />
            <div style={{border: '1px solid #ddd', borderTop: 0, padding: 10}}>
                {selectedItemIndex === 0 && <SentSMS/>}
                {selectedItemIndex === 1 && <ListSMS/>}
                {selectedItemIndex === 2 && <AutoSMS/>}
                {selectedItemIndex === 3 && <TemplateSMS/>}
            </div>
        </div>
    </div>)
}

export default SMS;
