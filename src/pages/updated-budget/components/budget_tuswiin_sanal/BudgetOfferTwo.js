import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import PivotGrid from "devextreme-react/pivot-grid";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import {numberWithCommas} from "../../../../util";
import _ from "lodash";

const BudgetOfferTwo = (props) => {
    const [mainData, setMainData] = useState([]);

    const loadMainData = async () => {
        try {
            let r = await BudgetService.getBudgetOfferSecondData(props.year, props.chosenOrganization);
            let filteredTwentyTwentyThree = _.filter(r, {budget_year: props.year});
            for (let i=0; i<filteredTwentyTwentyThree.length; i++) {
                let a = filteredTwentyTwentyThree[i].debit;
                let b = _.find(r, { 'budget_year': filteredTwentyTwentyThree[i].budget_year - 1, 'econ_name_2': filteredTwentyTwentyThree[i].econ_name_2, 'econ_name_3': filteredTwentyTwentyThree[i].econ_name_3});
                let calcValue = a - (b ? b.debit : 0);
                for (let lastLooper = 0; lastLooper<r.length; lastLooper++) {
                    if (r[lastLooper].budget_year === filteredTwentyTwentyThree[i].budget_year && r[lastLooper].econ_name_2 === filteredTwentyTwentyThree[i].econ_name_2 && r[lastLooper].econ_name_3 === filteredTwentyTwentyThree[i].econ_name_3) {
                        r[lastLooper].calcDdebit = calcValue
                    }
                }
            }

            let filteredTwoYearsBefore = _.filter(r, {budget_year: props.year - 1});
            for (let i=0; i<filteredTwoYearsBefore.length; i++) {
                let a = filteredTwoYearsBefore[i].debit;
                let b = _.find(r, { 'budget_year': filteredTwoYearsBefore[i].budget_year - 1, 'econ_name_2': filteredTwoYearsBefore[i].econ_name_2, 'econ_name_3': filteredTwoYearsBefore[i].econ_name_3 });
                let calcValue = a - (b ? b.debit : 0);
                for (let lastLooper = 0; lastLooper<r.length; lastLooper++) {
                    if (r[lastLooper].budget_year === filteredTwoYearsBefore[i].budget_year && r[lastLooper].econ_name_2 === filteredTwoYearsBefore[i].econ_name_2 && r[lastLooper].econ_name_3 === filteredTwoYearsBefore[i].econ_name_3) {
                        r[lastLooper].calcDdebit = calcValue
                    }
                }
            }
            const dataSource = new PivotGridDataSource({
                fields: [{
                    caption: 'budget_year',
                    dataField: 'budget_year',
                    area: 'row',
                },{
                    caption: 'econ_name_2',
                    dataField: 'econ_name_2',
                    area: 'column',
                    expanded: true
                }, {
                    caption: 'econ_name_3',
                    dataField: 'econ_name_3',
                    area: 'column',
                    expanded: true
                }, {
                    caption: 'Дүн',
                    dataField: 'debit',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                }, {
                    caption: 'Зөрүү',
                    dataField: 'calcDdebit',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                    customizeText: function (e) {
                        return `${numberWithCommas((e.value || 0) / 1000000)}`
                    },
                }],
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
    }, [props.year, props.chosenOrganization])


    return (
        <div>
            <PivotGrid
                style={{fontFamily: "'Montserrat', sans-serif", fontSize: "12px", fontWeight: "700"}}
                showRowGrandTotals={false}
                showColumnGrandTotals={true}
                showColumnTotals={false}
                dataSource={mainData}
                texts={{
                    grandTotal: `Нийт`,
                }}
            />
        </div>
    )
}

export default BudgetOfferTwo
