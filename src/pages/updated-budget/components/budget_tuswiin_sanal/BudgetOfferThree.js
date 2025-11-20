import React, {useState, useEffect, useRef} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {numberWithCommas} from "../../../../util";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import PivotGrid from "devextreme-react/pivot-grid";

const BudgetOfferThree = (props) => {
    const [mainData, setMainData] = useState([]);

    const loadMainData = async () => {
        try {
            let r = await BudgetService.getBudgetOfferThirdData(props.year, props.chosenOrganization);
            const dataSource = new PivotGridDataSource({
                fields: [{
                    caption: 'econ_name_1',
                    dataField: 'econ_name_1',
                    area: 'row',
                    expanded: true
                },{
                    caption: 'econ_name_2',
                    dataField: 'econ_name_2',
                    area: 'row',
                },{
                    caption: 'econ_name_3',
                    dataField: 'econ_name_3',
                    area: 'row',
                }, {
                    caption: 'econ_name_4',
                    dataField: 'econ_name_4',
                    area: 'row',
                }, {
                    caption: `${props.year - 2} он`,
                    dataField: 'prev_prev_amt',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                }, {
                    caption: `${props.year - 1} он`,
                    dataField: 'prev_year_amt',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                }, {
                    caption: 'Нэмэлт төсөв',
                    dataField: 'add_budget_amt',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                }, {
                    caption: 'Хязгаар',
                    dataField: 'hyaz_amt',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                },{
                    caption: 'Төсвийн төсөл',
                    dataField: 'budget_project_amt',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                },],
                store: r
            })
            setMainData(dataSource);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        if (props.chosenOrganization){
            loadMainData();
        }

    }, [props.chosenOrganization, props.year])


    return (
        <div>
            <PivotGrid
                style={{fontFamily: "'Montserrat', sans-serif",fontWeight: "700", fontSize: "12px"}}
                dataSource={mainData}
                texts={{
                    grandTotal: `Нийт`,
                }}
            />
        </div>
    )
}

export default BudgetOfferThree;
