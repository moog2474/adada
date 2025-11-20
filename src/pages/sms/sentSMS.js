import React, { useState, useEffect } from 'react';
import { Button } from 'devextreme-react/button';
import { SelectBox } from 'devextreme-react/select-box';
import { TextBox } from "devextreme-react/text-box";
import { TextArea } from 'devextreme-react/text-area';
import { Validator, RequiredRule } from 'devextreme-react/validator';
import Notify from 'devextreme/ui/notify';
import DateBox from 'devextreme-react/date-box';
import { groupBy, map } from 'lodash'
import { useHistory } from "react-router-dom"

import SMSService from '../../services/api/sms';

function SentSMS(props) {
    const history = useHistory();
    const [phone_number, setPhoneNumber] = useState('');
    const [sms_text, setSMSText] = useState('');
    const [smsTemplateList, setSMSTemplateList] = useState([]);
    const [smsTemplate, setSMSTemplate] = useState({});
    const [sendType, setSendType] = useState(4);
    const [allWorkerList, setAllWorkerList] = useState([]);
    const [orgList, setOrgList] = useState([]);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [positionList, setPositionList] = useState([]);
    const [selectedPosition, setSelectedPosition ] = useState(null);
    const [workerList, setWorkerList] = useState([]);
    const [selectedWorker, setSelectedWorker] = useState(null);
    const [frequency, setFrequency] = useState('');
    const [frequencyName, setFrequencyName] = useState('');
    const [frequencyType, setFrequencyType] = useState(null);
    const [name, setName] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);
    const now = null;
    const frequencyList = [{id: 1, name: 'Сар бүр'}, {id: 2, name: 'Өдөр бүр'}, {id: 3, name: 'Цаг бүр'}]

    useEffect(() => {
        console.log('useEffect', props);

        const fetchData = async () => {
            let smsTemplateService = SMSService.getTemplateList();
            let workerListService = SMSService.getWorkerList();
            let responses = await Promise.all([smsTemplateService, workerListService]);
            let responseTemplate = responses[0];
            let responseWorker = responses[1];

            if (responseTemplate.code === 200) {
                setSMSTemplateList(responseTemplate.data);
            } else {
                setSMSTemplateList([]);
            }

            if (responseWorker.code === 200) {
                let orgGroupedByID = groupBy(responseWorker.data, (data) => data.org_id);
                let orgMap = map(orgGroupedByID, (val, key) => ({id: key*1, name: (val[0] || {}).org_name}));

                setAllWorkerList(responseWorker.data);
                setOrgList(orgMap);
            } else {
                setAllWorkerList([]);
                setOrgList([]);
            }
        };

        fetchData().catch(console.error);
    }, []);

    const redirect = (url) => {
        history.push(url)
    }

    const onValueChangedPhone = (e) => {
        setPhoneNumber(e.value);
    }

    const onValueChangedSMS = (e) => {
        setSMSText(e.value);
    }

    const onValueChangedSMSTemplate = (e) => {
        let data = e.value || {};
        setSMSTemplate(data);
        setSMSText(data.description || '')
        // console.log('onValueCHangedSMSTemplate', e.value)
    }

    const onValueChangedDate = (e) => {
        let data = e.value;
        if (data) {
            let date = new Date(data);
            setSelectedDate(date);
        } else {
            setSelectedDate(null);
        }
        // console.log('onValueChangedDate', data)
    }

    const onValueChangedType = (e) => {
        let data = e.value;
        setSendType(data);
        setSelectedOrg(null);
        setSelectedPosition(null);
        setSelectedWorker(null);
    }

    const onValueChangedOrg = (e) => {
        let data = e.value;

        let orgFiltered = allWorkerList.filter(v => v.org_id === data?.id);
        let positionGroupedByID = groupBy(orgFiltered, (data) => data.position_id);
        let positionMap = map(positionGroupedByID, (val, key) => ({id: key*1, name: (val[0] || {}).position_name}));

        setSelectedOrg(data);
        setPositionList(positionMap);
    }

    const onValueChangedPosition = (e) => {
        let data = e.value;

        let orgAndPosFiltered = allWorkerList.filter(v => (v.org_id === selectedOrg?.id && v.position_id === data?.id));
        setSelectedPosition(data);
        setWorkerList(orgAndPosFiltered);
    }

    const onValueChangedWorker = (e) => {
        let data = e.value;
        setSelectedWorker(data);
    }

    const onValueChangedFrequencyType = (e) => {
        let data = e.value;
        let freq = '';

        switch (data) {
            case 1:
                freq = `${selectedDate.getSeconds()} ${selectedDate.getMinutes()} ${selectedDate.getHours()} ${selectedDate.getDate()} */1 *`;
                break;
            case 2:
                freq = `${selectedDate.getSeconds()} ${selectedDate.getMinutes()} ${selectedDate.getHours()} */1 * *`;
                break;
            case 3:
                freq = `${selectedDate.getSeconds()} ${selectedDate.getMinutes()} */1 * * *`;
                break;
            default: break;
        }

        let frq = frequencyList.find(v => v.id === data);
        setFrequency(freq);
        setFrequencyType(data);
        setFrequencyName(frq?.name);
    }

    // const onValueChangedFrequencyName = (e) => {
    //     let data = e.value;
    //     setFrequencyName(data);
    // }

    const onValueChangedName = (e) => {
        let data = e.value;
        setName(data);
    }

    const sentSMS = async () => {
        if (sendType === 4) {
            if (!phone_number) {
                Notify({ message: 'Утасны дугаар оруулна уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
                return;
            }
        }

        if (sendType === 1 || sendType === 2 || sendType === 3) {
            if (!selectedOrg) {
                Notify({ message: 'Байгууллага сонгоно уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
                return;
            }
        }

        if (sendType === 2 || sendType === 3) {
            if (!selectedPosition) {
                Notify({ message: 'Албан тушаал сонгоно уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
                return;
            }
        }

        if (sendType === 3) {
            if (!selectedWorker) {
                Notify({ message: 'Ажилтан сонгоно уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
                return;
            }
        }

        if (selectedDate && !frequencyType) {
            Notify({ message: 'Огноо сонгосон үед давтамж сонгоно уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
            return;
        }

        if (frequency && !name) {
            Notify({ message: 'Давтамж нэр оруулна уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
            return;
        }

        if (!sms_text) {
            Notify({ message: 'Агуулга оруулна уу', width: 300, type: 'warning' }, { position: { top: 90, left: undefined, bottom: undefined, right: 30 }, direction: 'down-push' });
            return;
        }

        let response = await SMSService.addSMS({
            phone_number,
            sms_text,
            sendType,
            selectedOrg,
            selectedPosition,
            selectedWorker,
            name,
            frequency,
            frequencyName,
            smsTemplate
        });

        if (response.code === 200) {
            // setSendType(4);
            // setSelectedOrg(null);
            // setSelectedPosition(null);
            // setSelectedWorker(null);
            // setPhoneNumber('');
            // setSMSText('');
            // setFrequency('');
            // setFrequencyName('');
            // setSMSTemplate({});
            if (frequency) {
                Notify({
                    message: 'Автомат SMS үүслээ',
                    width: 300,
                    type: 'success'
                }, {
                    position: {
                        top: 90,
                        left: undefined,
                        bottom: undefined,
                        right: 30
                    },
                    direction: 'down-push'
                });
            } else {
                Notify({
                    message: 'SMS амжилттай илгээгдлээ',
                    width: 300,
                    type: 'success'
                }, {
                    position: {
                        top: 90,
                        left: undefined,
                        bottom: undefined,
                        right: 30
                    },
                    direction: 'down-push'
                });
            }
        } else {
            Notify({
                message: 'SMS илгээхэд алдаа гарлаа',
                width: 300,
                type: 'warning'
            }, {
                position: {
                    top: 90,
                    left: undefined,
                    bottom: undefined,
                    right: 30
                },
                direction: 'down-push'
            })
        }
    }

    const itemTemplate = (data) => {
        return (
            <div style={{display: 'flex', flexDirection: 'column'}}>
                <label>{data.name}</label>
                <label style={{fontSize: 12, color: '#aaaaaa'}}>{data.description}</label>
            </div>
        )
    }

    const itemWorker = (data) => {
        let name = `${(data.last_name || '').slice(0,1)}.${data.first_name}`;
        return (
            <div>{name} - {data.mobile}</div>
        )
    }

    return (<div style={{ margin: 10}}>
        {/*<div>*/}
        {/*    <Button text={'SMS Жагсаалт'} style={{position: 'absolute'}} onClick={() => redirect('/sms')}/>*/}
        {/*</div>*/}
        <div style={{display: 'flex', flexDirection: 'column', width: 383, margin: '10px auto', gap: 10}}>
            {/*<div>*/}
            {/*    <h3>SMS илгээх</h3>*/}
            {/*</div>*/}
            <div>
                <SelectBox
                    label="Төрөл"
                    labelMode="floating"
                    placeholder={'сонгох'}
                    dataSource={[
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
                    ]}
                    value={sendType}
                    onValueChanged={onValueChangedType}
                    valueExpr="id"
                    displayExpr="name"
                />
            </div>
            <div>
                {(sendType !== 4 && sendType !== 5) && <SelectBox label={'Байгууллага жагсаалт'} labelMode={'floating'} placeholder={'сонгох'} dataSource={orgList} onValueChanged={onValueChangedOrg} value={selectedOrg} displayExpr={'name'} showClearButton={true}/>}
                {(sendType === 2 || sendType === 3) && <div>
                    <SelectBox label={'Албан тушаалын жагсаалт'} labelMode={'floating'} placeholder={'сонгох'} dataSource={positionList} onValueChanged={onValueChangedPosition} value={selectedPosition} displayExpr={'name'} showClearButton={true}/>
                </div>}
                {sendType === 3 && <SelectBox label={'Ажилтны жагсаалт'} labelMode={'floating'} placeholder={'сонгох'} dataSource={workerList} onValueChanged={onValueChangedWorker} value={selectedWorker} displayExpr={'first_name'} itemRender={itemWorker} showClearButton={true}/>}
                {sendType === 4 && <TextBox label="Утасны дугаар" labelMode="floating" value={phone_number} onValueChanged={onValueChangedPhone}/>}
            </div>
            {sendType !== 4 && <div>
                <SelectBox label={'SMS загвар'}
                           labelMode={'floating'}
                           dataSource={smsTemplateList}
                           displayExpr={'name'}
                           placeholder={'сонгох'}
                           width={383}
                           showClearButton={true}
                           value={smsTemplate}
                           onValueChanged={onValueChangedSMSTemplate}
                           itemRender={itemTemplate}/>
            </div>}
            <div>
                <DateBox
                    // defaultValue={now}
                    label={'Огноо'}
                    labelMode={'floating'}
                    value={selectedDate}
                    onValueChanged={onValueChangedDate}
                    showClearButton={true}
                    type="datetime"
                />
                {/*<TextBox label={'Автомат илгээгдэх давтамж'}*/}
                {/*           labelMode={'floating'}*/}
                {/*           value={frequency} onValueChanged={onValueChangedFrequency}/>*/}
            </div>
            <div>
                <SelectBox label={'Давтамж сонгох'}
                           labelMode={'floating'}
                           dataSource={frequencyList}
                           valueExpr={'id'}
                           displayExpr={'name'}
                           placeholder={'сонгох'}
                           value={frequencyType}
                           onValueChanged={onValueChangedFrequencyType}
                           showClearButton={true}/>
            </div>
            {frequency && <div>
                <TextBox label={'Автомат илгээгдэх давтамж нэр'} labelMode={'floating'} value={name} onValueChanged={onValueChangedName}/>
            </div>}
            <div>
                <TextArea label={'Агуулга'} labelMode={'floating'} placeholder={'сонгох'} maxLength={140} minHeight={100} width={383} value={sms_text} onValueChanged={onValueChangedSMS}/>
            </div>
            <div>
                <Button text={'SMS Илгээх'} onClick={() => sentSMS()}/>
            </div>
        </div>
    </div>)
}

export default SentSMS;
