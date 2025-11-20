import React, { useState, useEffect } from 'react';
import { Button } from 'devextreme-react/button';
import { DataGrid, Column, Paging, Pager } from 'devextreme-react/data-grid';
import SMSService from '../../services/api/sms';

function TemplateSMS() {
    const [templateList, setTemplateList] = useState([]);
    const [noDataText, setNoDataText] = useState('Түр хүлээнэ үү...')

    useEffect(() => {
        console.log('useEffect');

        const fetchData = async () => {
            try {
                setNoDataText('Түр хүлээнэ үү...')
                const response = await SMSService.getTemplateList();
                let data = response.data || [];
                setTemplateList(data);
                if (data.length === 0) {
                    setNoDataText('Мэдээлэл байхгүй байна')
                }
            } catch (e) {
                setNoDataText('Алдаа гарлаа дахин оролдоно уу')
            }
        };

        fetchData().catch(console.error);
    }, []);

    return (<div style={{display: 'flex', flexDirection: 'column', margin: 10, gap: 10}}>
        {/*<div>*/}
        {/*    <h3>SMS жагсаалт</h3>*/}
        {/*</div>*/}
        <div>
            <DataGrid
                showBorders={true}
                noDataText={noDataText}
                columnAutoWidth={true}
                dataSource={templateList}
                rowAlternationEnabled={true}
            >
                <Column caption={'Д/д'} dataField={'id'} width={50} />
                <Column caption={'Загварын нэр'} dataField={'name'} />
                <Column caption={'Агуулга'} dataField={'description'} />
                {/*<Column caption={'Байгууллага'} dataField={'org_name'} />*/}
                {/*<Column caption={'Албан тушаал'} dataField={'position_name'} />*/}
                {/*<Column caption={'Ажилтан'} dataField={'worker_name'} />*/}
                <Column caption={'Огноо'} dataField={'createdAt'} dataType={'datetime'} format={'yyyy-MM-dd HH:mm'} width={120} />
                {/*<Pager showPageSizeSelector={true} allowedPageSizes={allowedPageSizes} showNavigationButtons={true} />*/}
                {/*<Paging defaultPageSize={10} />*/}
                {/*<Pager*/}
                {/*    visible={true}*/}
                {/*    allowedPageSizes={[5, 10, 'all']}*/}
                {/*    displayMode={'full'}*/}
                {/*    showPageSizeSelector={true}*/}
                {/*    showInfo={true}*/}
                {/*    showNavigationButtons={true}*/}
                {/*/>*/}
            </DataGrid>
        </div>
    </div>)
}

export default TemplateSMS;
