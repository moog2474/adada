import React, {useState, useEffect} from "react";
import DataGrid, {Column, FilterRow, HeaderFilter, Paging, Summary, TotalItem,Selection} from "devextreme-react/data-grid";
import notify from "devextreme/ui/notify";
import FinanceReportService from "../../../../services/api/financeReport";
import {numberWithCommas, palettePayrollReport} from "../../../../util";
import LoadPanelComponent from "../../../../components/LoadPanelComponent";
import EmptyData from "../../../budget/components/empty";
const PayrollSendData = (props) => {
    const [dataSrc, setDataSrc] = useState([]);
    const [loader, setLoader] = useState(false);
    const loadYamsData = async () => {
        try {
            setLoader(true);
            let r = await FinanceReportService.getPayrollSendData(props.year,props.selectedOrg,props.filterOrgText);
            setDataSrc(r);
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }

    const onCellPreparedHandler = (e) => {
        if (e.rowType === 'header') {
            e.cellElement.wordWrapEnabled =true;
            e.cellElement.style.color = "#fff"
            //e.cellElement.style.backgroundColor= "#2EAAFA"
            e.cellElement.style.backgroundImage = `linear-gradient(to right, ${palettePayrollReport[0]}, ${palettePayrollReport[1]})`
        }
        if (e.rowType === 'data') {
            e.cellElement.style.color = "#2c2c2c"
        }
    }
    useEffect(() => {
        loadYamsData();
    }, [props.year, props.filterOrgText, props.selectedOrg])

    return (
        <div id="load1">
            <LoadPanelComponent
                position={{of: '#load1'}}
                visible={loader}
            />
            {(dataSrc && !loader) ? (
            <DataGrid
                showBorders={true}
                rowAlternationEnabled={true}
                dataSource={dataSrc}
                noDataText = 'Мэдээлэл байхгүй'
                onCellPrepared={onCellPreparedHandler}
                style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}
            >
                <Paging defaultPageSize={9}/>
                <FilterRow visible={true}/>
                <HeaderFilter visible={true}/>
                <Selection mode="single"/>
                <Column dataField="budget_month" allowSorting={false} caption="Сар" alignment="center" width={100}/>
                <Column dataField="total_salary" allowSorting={true} format="#,##0.00" alignment="center" caption="Нийт цалин нэмэгдэл" allowFiltering={false}/>
                <Column dataField="createdAt" allowSorting={false} caption="Огноо" alignment="center" width={100}/>
                <Summary>
                    <TotalItem
                        column="total_salary"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(data.value)}`}}
                    />
                </Summary>
            </DataGrid>
                ):
                <div style={{display: "flex", justifyContent: "center", alignItems: "center", family: "'Montserrat', sans-serif" }}>
                    <EmptyData/>
                </div>
            }
        </div>
    )
}

export default PayrollSendData;
