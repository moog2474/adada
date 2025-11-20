import React, {useState, useEffect} from "react";
import DataGrid, {Column, FilterRow, HeaderFilter, Summary, TotalItem} from 'devextreme-react/data-grid';
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import {numberWithCommas} from "../../../../util";
import _ from "lodash";

const OrlogoBaiguullagaDoodBarChart = (props) => {
    const [agendaDatas, setAgendaDatas] = useState([]);
    const [sumVal, setSumVal] = useState(0);

    const loadIncMdSdata = async () => {
        try {
            let r = await BudgetService.getIncomeByAgenda(props.year);
            let sum = _.sumBy(r, 'amount');
            setSumVal(sum);
            setAgendaDatas(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadIncMdSdata()
    }, [props.year])

    const calcCellVal = (e) => {
        return ((e.amount * 100) / sumVal).toFixed(2) + '%'
    }

    return (
        <div className="card">
            <div className="card-body">
                <DataGrid
                    rowAlternationEnabled={true}
                    dataSource={agendaDatas}
                    showBorders={true}
                >
                    <FilterRow visible={true}/>
                    <HeaderFilter visible={true}/>
                    <Column dataField="agenda_name" caption="Хөтөлбөр"/>
                    <Column dataField="aimag_name" caption="Аймаг"/>
                    <Column dataField="amount" caption="Дүн" format="#,##0.00 ₮" defaultSortOrder="desc" allowFiltering={false}/>
                    <Column width={80} caption="Хувь" allowSorting={false} calculateCellValue={calcCellVal} alignment="center"/>
                    <Summary>
                        <TotalItem
                            column="amount"
                            summaryType="sum"
                            customizeText={(data) => {return `Нийт: ${numberWithCommas(data.value)} ₮`}}
                        />
                    </Summary>
                </DataGrid>
            </div>
        </div>
    )
}

export default OrlogoBaiguullagaDoodBarChart;
