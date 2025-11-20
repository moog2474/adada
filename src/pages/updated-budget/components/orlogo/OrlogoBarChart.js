import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {Chart, Series, CommonSeriesSettings, ValueAxis, Label, Legend, Export, Tooltip} from "devextreme-react/chart";
import {nFormatter} from "../../../../util";

const OrlogoBarChart = (props) => {
    const [chartData, setChartData] = useState([]);

    const loadChartData = async () => {
        try {
            let r = await BudgetService.getIncomeBarChartData();
            setChartData(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadChartData();
    }, []);

    const renderLabel = (e) => {
        return nFormatter(e.value)
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${nFormatter(arg.value)}`
        };
    }

    return (
        <Chart dataSource={chartData} resolveLabelOverlapping="hide">
            <Export enabled={true} />
            <CommonSeriesSettings
                argumentField="budget_year"
                type="stackedBar"
            >
                <Label visible={true} customizeText={renderLabel}/>
            </CommonSeriesSettings>
            <Series valueField="tusvuus_sanhuujuuleh" name="Төсвөөс санхүүжих"/>
            <Series valueField="uuriin_orlogo" type="spline" name="Төсвийн байгууллагын өөрийн орлого"/>
            <Series valueField="orlog_tuslah" name="Төсвийн байгууллагын өөрийн орлого /туслах/"/>
            <Legend verticalAlignment="bottom" horizontalAlignment="center"/>
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
            </Tooltip>
        </Chart>
    )
}

export default OrlogoBarChart;
