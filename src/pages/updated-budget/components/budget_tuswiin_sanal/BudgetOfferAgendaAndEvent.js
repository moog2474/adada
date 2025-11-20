import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import PivotGrid, { Scrolling } from "devextreme-react/pivot-grid";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import {numberWithCommas} from "../../../../util";

const BudgetOfferAgendaAndEvent = (props) => {
    //const [mainData, setMainData] = useState([]);
    const [dataSource, setDataSource] = useState([]);
    const [dsData, setDsData] = useState([]);

    const loadMainData = async () => {
        try {
            let result = await BudgetService.getBudgetOfferAgendaAndEvent(props.year, props.chosenOrganization);
            let ds = new PivotGridDataSource({
                fields: [
                    {caption: "Байгууллага", width: 450, dataField: props.chosenOrganization === 'ALL' ?  "parent_org_name" :"org_name_1" , area: "row",},
                    {caption: "Хөтөлбөр", width: 500, dataField: "agenda_name", area: "row",},
                    {caption: "Зориулалт", dataField: "event_name", area: "row",width: 500},
                    {caption: "ЭЗА", dataField: "econ_name", area: "row",width: 500},
                    {caption: "2021он", dataField: "data2021", dataType:           "number", summaryType: "sum", format: "#,##0.00", area: "data",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    {caption: "2022он", dataField: "data2022", dataType: "number", summaryType: "sum", format: "#,##0.00", area: "data",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    // {caption: "2022оны өсөлт /%/", dataField: "diff2022p", area: "data", dataType: "number", summaryType: "sum", customizeText: function (e) {return e.value.toFixed(2)}},
                    {caption: "Нэмэх төсөв", dataField: "diff2023", area: "data", dataType: "number", summaryType: "sum", customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`}},
                    // {caption: "2023оны өсөлт /%/", dataField: "diff2023p", area: "data", dataType: "number", summaryType: "sum", customizeText: function (e) {return e.value.toFixed(2)}},
                    {caption: "Хязгаар", dataField: "hyaz_amt", dataType: "number", summaryType: "sum", format: "#,##0.00", area: "data",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},
                    {caption: "2023 оны төсвийн төсөл", dataField: "data2023", dataType: "number", summaryType: "sum", format: "#,##0.00", area: "data",customizeText: function (e) {return `${numberWithCommas(e.value / 1000000)}`},},

                ],
                store: result,
            });

            const customizedOne = (e) => {
                return numberWithCommas((e.data.budget_project_amt - e.data.prev_year_amt) / 1000000);
            }
            setDataSource(ds);
            if (ds._data) {
                setDsData(ds._data.rows);
            }
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        if (props.chosenOrganization){
            loadMainData();
        }
    }, [props.year,props.chosenOrganization])

    const onCellPrepared = React.useCallback(({ cell, area, cellElement }) => {
        cell.area = area;
        const appearance = getConditionalAppearance(cell);
        Object.assign(cellElement.style, getCssStyles(appearance));
    });

    function getCssStyles({ font }) {
        return {
            color: `#${font}`,
        };
    }
    function isDataCell(cell) {
        return (cell.area === 'data' && cell.rowType === 'D' && cell.columnType === 'D');
    }

    function getConditionalAppearance(cell) {
        const { value } = cell;
        if (value < 0) {
            return { font: 'ff0000' };
        }
        // if (value > 0) {
        //     return { font: '006100' };
        // }
        return { };
    }


    return (
        <div>
            <PivotGrid
                style={{fontFamily: "'Montserrat', sans-serif",fontWeight: "700", fontSize: "12px"}}
                dataSource={dataSource}
                showTotalsPrior={'both'}
                allowSortingBySummary={true}
                rowHeaderLayout={'tree'}
                allowFiltering={true}
                showBorders={true}
                showColumnGrandTotals={true}
                showRowGrandTotals={true}
                showRowTotals={true}
                showColumnTotals={true}
                height={props.innerWidth>1440? 570: "100%"}
                texts={{
                    grandTotal: `Нийт дүн`,
                    total: '{0} нийт дүн'
                }}

            >
                            <Scrolling mode="virtual" />
            </PivotGrid>

        </div>
    )
}

export default BudgetOfferAgendaAndEvent;
