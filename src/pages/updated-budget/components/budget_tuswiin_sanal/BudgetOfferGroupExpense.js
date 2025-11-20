import React, {useState, useEffect} from "react";
import BudgetService from "../../../../services/api/budget";
import  {Scrolling} from "devextreme-react/data-grid";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import notify from "devextreme/ui/notify";
import PivotGrid from "devextreme-react/pivot-grid";
// let result = await BudgetService.getBudgetOfferAgendaAndEvent(props.year, props.chosenOrganization);

const BudgetOfferGroupExpense = (props) => {
    const [dataSource, setDataSource] = useState([]);
    const [dsData, setDsData] = useState([]);

    const loadMainData = async () => {
        try {
            let result = await BudgetService.getBudgetOfferExpenseGroup(props.year, props.chosenOrganization);
            let list = [68, 24, 66, 41]
            let dataArray = []
            let otherArray = []

            result.forEach(item => {
                item.budget_project_amt = item.budget_project_amt / 1000000
                list.includes(item.e4id) === true ? dataArray.push(item) :otherArray.push(item)
            })

            var tmp = [];

            otherArray.reduce(function(res, value) {
                if (!res[value.parent_org_name]) {
                    res[value.parent_org_name] = { parent_org_name: value.parent_org_name, org_name_1: value.parent_org_name, econ_name_4: 'Бусад', budget_project_amt: 0 };
                    tmp.push(res[value.parent_org_name])
                }
                res[value.parent_org_name].budget_project_amt += value.budget_project_amt;
                return res;
            }, {});

            tmp.forEach(item => {
                dataArray.push(item)
            })
            let ds = new PivotGridDataSource({
                fields: [
                    {caption: "Байгууллага", dataField: props.chosenOrganization === 'ALL'? "parent_org_name":'org_name_1' , width: 300, area: "row", sortOrder:"desc", sortBySummaryField:"budget_project_amt"},
                    {caption: "econ_name_4", dataField: "econ_name_4" , area: "column", sortOrder:"desc"},
                    {caption: "budget_project_amt",
                        dataField: "budget_project_amt",
                        dataType:  "number",
                        summaryType: "sum",
                        format: "#,##0.00",
                        area: "data",
                        sortOrder:"desc"},
                ],
                store: dataArray,
            });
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
                showTotalsPrior={'both'}
                dataSource={dataSource}
                allowSortingBySummary={true}
                rowHeaderLayout={'tree'}
                allowFiltering={true}
                style={{fontFamily: "'Montserrat', sans-serif",fontWeight: "700", fontSize: "12px"}}
                showBorders={true}
                showColumnGrandTotals={false}
                showRowGrandTotals={true}
                showRowTotals={false}
                showColumnTotals={false}
                columnAutoWidth={true}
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

export default BudgetOfferGroupExpense;
