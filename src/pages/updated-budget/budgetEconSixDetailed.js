import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../services/api/budget";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import {numberWithCommas} from "../../util";
import PivotGrid from "devextreme-react/pivot-grid";

const BudgetEconSixDetailed = (props) => {
    const [pivotData, setPivotData] = useState([]);

    const loadPivotData = async () => {
        try {
            let r = await BudgetService.loadDetailedPivotData(props.year, props.chosenOrganization);
            let dataSource = new PivotGridDataSource({
                fields: [
                    {caption: 'Бодлогын баримт бичиг', dataField: 'gov_agenda_name', area: "row"},
                    {caption: 'Байгууллага', dataField: 'parent_org_name', area: "row",width:"200"},
                    // {caption: 'Бодлогын баримт бичиг', dataField: 'gov_agenda_name', area: "data"},
                    {caption: 'Зориулалт', dataField: 'event_name', area: "row",width:"200"},
                    {caption: 'ЭЗА', dataField: 'econ_name', area: "row",width:"200"},
                    {caption: "2021он", dataField: "data2021", dataType: "number", summaryType: "sum", area: "data",width:"50",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    {caption: "2022он", dataField: "data2022", dataType: "number", summaryType: "sum", area: "data",width:"50",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    {caption: "Нэмэх төсөв", dataField: "diff2023", dataType: "number", summaryType: "sum", area: "data",width:"50",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    {caption: "2023 оны төсвийн төсөл", dataField: "data2023", dataType: "number", summaryType: "sum", area: "data",width:"50",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                ],
                store: r
            });
            setPivotData(dataSource);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        if (props.chosenOrganization){
            
            loadPivotData();
        }
    }, [props.chosenOrganization])

    return (
        <div>
            <PivotGrid
                height={820}
                style={{fontFamily: "'Montserrat', sans-serif",}}
                scrolling={{ mode: 'standard' }}
                dataSource={pivotData}
                showTotalsPrior={'both'}
                allowSortingBySummary={true}
                allowFiltering={true}
                showBorders={true}
                showColumnGrandTotals={true}
                showRowGrandTotals={true}
                showRowTotals={true}
                showColumnTotals={true}
                allowExpandAll={true}
                texts={{
                    grandTotal: `Нийт дүн`,
                    total: '{0} нийт дүн'
                }}
            />
        </div>
    )
}

export default BudgetEconSixDetailed
