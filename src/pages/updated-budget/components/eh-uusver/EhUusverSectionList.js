import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import DataGrid, {Column, FilterRow, HeaderFilter, Summary, TotalItem} from "devextreme-react/data-grid";
import {numberWithCommas} from "../../../../util";
import _ from "lodash";

const EhUusverSectionList = (props) => {
    const [listData, setListData] = useState([]);
    const [sumTod, setSumTod] = useState(0);
    const [sumGui, setSumGui] = useState(0);

    const loadListData = async () => {
        try {
            let r = await BudgetService.getSourceMiddleSectionsData(props.year);
            let sumTod = _.sumBy(r, 'todotgoson');
            let sumGui = _.sumBy(r, 'guitsetgel');
            setSumGui(sumGui);
            setSumTod(sumTod);
            setListData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadListData();
    }, [props.year])

    const calcCellSumTod = (e) => {
        return ((e.todotgoson * 100) / sumTod).toFixed(2) + '%'
    }

    const calcCellSumGui = (e) => {
        return ((e.guitsetgel * 100) / sumGui).toFixed(2) + '%'
    }

    return (
        <DataGrid
            dataSource={listData}
            showBorders={true}
            rowAlternationEnabled={true}
        >
            <FilterRow visible={true}/>
            <HeaderFilter visible={true}/>
            <Column dataField="org_name" caption="Байгууллага"/>
            <Column dataField="todotgoson" caption="Тодотгосон" format="#,##0.00 ₮" defaultSortOrder="desc" allowFiltering={false}/>
            <Column width={100} caption="Тодотгосон %" allowSorting={false} calculateCellValue={calcCellSumTod} alignment="center"/>
            <Column dataField="guitsetgel" caption="Гүйцэтгэл" format="#,##0.00 ₮" allowFiltering={false}/>
            <Column width={100} caption="Гүйцэтгэл %" allowSorting={false} calculateCellValue={calcCellSumGui} alignment="center"/>
            <Summary>
                <TotalItem
                    column="todotgoson"
                    summaryType="sum"
                    customizeText={(data) => {return `Нийт: ${numberWithCommas(data.value)} ₮`}}
                />
                <TotalItem
                    column="guitsetgel"
                    summaryType="sum"
                    customizeText={(data) => {return `Нийт: ${numberWithCommas(data.value)} ₮`}}
                />
            </Summary>
        </DataGrid>
    )
}

export default EhUusverSectionList;
