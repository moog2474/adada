import React, {useState, useEffect} from "react"
import BudgetService from "../../../../services/api/budget";
import _ from "lodash";
import notify from "devextreme/ui/notify";
import {budgetPalettes, numberWithCommas} from "../../../../util";
import Chart, {CommonSeriesSettings, Label, Legend, Series, Tooltip, ValueAxis} from "devextreme-react/chart";

const TowloruulehZadgaiChart = (props) => {
    const [neverChangingData, setNeverChangingData] = useState([]);
    const [chartData, setChartData] = useState([]);

    const loadFunc = async () => {
        try {
            let r = await BudgetService.getOrlogoZadgaiData(props.year, props.orlogoType);
            setNeverChangingData(r)
            let pp = _(r)
                .groupBy('budget_month')
                .map((item, key) => {
                    return {
                        budget_month: key,
                        batlagdsan: _.sumBy(item,"batlagdsan"),
                        guitsetgel: _.sumBy(item,"guitsetgel")
                    }
                })
                .value();
            setChartData(pp);
        } catch (e) {
            notify(e.message, 'error', 2000)
        }
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.seriesName}: ${numberWithCommas(arg.value / 1000000)}`
        };
    }

    const customizeValueAxisLabel = (e) => {
        return `${e.value / 1000000000}`
    }

    useEffect(() => {
        loadFunc();
    }, [props.year, props.orlogoType])

    useEffect(() => {
        if (props.chosenValue === 'ALL') {
            let pp = _(neverChangingData)
                .groupBy('budget_month')
                .map((item, key) => {
                    return {
                        budget_month: key,
                        batlagdsan: _.sumBy(item,"batlagdsan"),
                        guitsetgel: _.sumBy(item,"guitsetgel")
                    }
                })
                .value();
            setChartData(pp);
        } else {
            let filterResult = _.filter(neverChangingData, { 'name': props.chosenValue })
            let pp = _(filterResult)
                .groupBy('budget_month')
                .map((item, key) => {
                    return {
                        budget_month: key,
                        batlagdsan: _.sumBy(item,"batlagdsan"),
                        guitsetgel: _.sumBy(item,"guitsetgel")
                    }
                })
                .value();
            setChartData(pp);
        }
    }, [props.chosenValue])

    const pointClickFilterHandler = (e) => {
        if (e.target.series.name === 'Өөрчлөлт') return;
        let obj = {
            monthField: e.target.argument,
            valueField: e.target.series.name
        }
        props.callFunc(obj);
    }

    return (
        <div>
            <Chart
                dataSource={chartData}
                onPointClick={pointClickFilterHandler}
                palette={_.find(budgetPalettes, { 'id': 2 }).color}
                paletteExtensionMode="alternate"
            >
                <CommonSeriesSettings
                    argumentField="budget_month"
                    type="bar"
                >
                    <Label visible={false}/>
                </CommonSeriesSettings>
                <ValueAxis>
                    <Label customizeText={customizeValueAxisLabel}/>
                </ValueAxis>
                <Series valueField="batlagdsan" name="Батлагдсан"/>
                <Series valueField="batlagdsan" name="Өөрчлөлт" color="red" type="spline" dashStyle="dash"/>
                <Series valueField="guitsetgel" name="Гүйцэтгэл"/>
                <Legend visible={true} verticalAlignment="bottom" horizontalAlignment="center" font={{ family: "'Montserrat', sans-serif" }}/>
                <Tooltip zIndex={100000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }} location="edge">
                </Tooltip>
            </Chart>
        </div>
    )
}

export default TowloruulehZadgaiChart;
