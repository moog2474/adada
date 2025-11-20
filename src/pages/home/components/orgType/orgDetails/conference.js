/*
import React, {useEffect, useState, useContext} from 'react';
import OrganizationService from "../../../../../services/api/organization";
import DataGrid, {
    Column,
    Grouping,
    GroupPanel,
    Pager,
    Paging,
    SearchPanel,
} from 'devextreme-react/data-grid';

export default function Conference(props) {

    const [listData, setListData] = useState([]);

    useEffect(() => {
        getData();
    }, [props.nodeId]);

    const getData = async () => {
        const agenda = await OrganizationService.orgWorkerDetail(props.nodeId);
        setListData(agenda.data);
        // console.log("Show agenda result: ", agenda);
    }

    return (
        <div>
            {listData.length > 0 ?
                <DataGrid
                    dataSource={listData}
                    allowColumnReordering={true}
                    rowAlternationEnabled={true}
                    showBorders={true}
                    noDataText = 'Дата байхгүй байна.'
                >
                    <GroupPanel visible={true} />
                    <Column dataField="agenda_name" caption="Хөтөлбөр" groupIndex={0} />
                    <Column dataField="event_name" caption="Зориулалт" dataType="string" />
                </DataGrid>
                    :
                <span>Хоосон байна</span>
            }
        </div>
    )
}
*/
