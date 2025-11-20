import React, {useState, useEffect} from "react"
import notify from "devextreme/ui/notify";
import PlanService from "../../../services/api/plan";
import {Chart, CommonSeriesSettings, Format, Label, Series, Title, Tooltip, ValueAxis, Font, Legend} from "devextreme-react/chart";
import {nFormatter, numberWithCommas} from "../../../util";

const SpecifiAmountBarChart = (props) => {

    const [barChartData, setBarChartData] = useState([]);
    const [totalAmount, setTotalAmount] = useState(0);

    const loadBarChartData = async () => {
        try {
            let r = await PlanService.retrieveBarChartSpecific(props.bpi);
            let susu = await r.reduce((a,b) => a+(b.total_amount || 0), 0);
            setTotalAmount(susu);
            setBarChartData(r);
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const calculatePercentage = (item) => {
        return item / totalAmount * 100;
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${numberWithCommas(arg.value)}₮ <br> ${arg.argumentText}-сар <br> Хувь: ${calculatePercentage(arg.value).toFixed(2)}%`,
        };
    }

    const labelTemplate = (e) => {
        return (
            <svg overflow="visible">
                <text className="custom-bar-chart-text">{ nFormatter(e.value) }</text>
            </svg>
        )
    }

    const cstmTxt = (e) => {
        return `${numberWithCommas(e.value)}₮ <br> ${e.argumentText}-сар <br> Хувь: ${calculatePercentage(e.value).toFixed(2)}%`
    }

    useEffect(() => {
        loadBarChartData();
    }, [])

    return (
        barChartData && barChartData.length > 0 &&
        <div>
            <Chart id="mySimpleBarChart" dataSource={barChartData}>
                <Title text={'Төсвийн хуваарь 12 сараар'} horizontalAlignment='left'>
                    <Font size={15}/>
                </Title>
                <CommonSeriesSettings
                    argumentField="budget_month"
                    type="bar"
                >
                    <Label visible={true}>
                        <Format type="fixedPoint" precision={0} />
                    </Label>
                </CommonSeriesSettings>
                <Series
                    valueField="total_amount"
                    argumentField="budget_month"
                    name="Илгээсэн"
                    type="bar"
                    color="#cf5e3f"
                >
                    <Label
                        visible={true}
                        customizeText={cstmTxt}
                    />
                </Series>
                <Series
                    valueField="total_debit"
                    argumentField="budget_month"
                    name="Баталсан"
                    type="bar"
                    color="#1C4E80"
                >
                    <Label
                        visible={true}
                        customizeText={cstmTxt}
                    />
                </Series>
                <ValueAxis axisDivisionFactor={30}>
                    {/*<Title text="Тэрбум" />*/}
                    <Label render={labelTemplate}></Label>
                </ValueAxis>
                <Tooltip
                    enabled={true}
                    location="edge"
                    customizeTooltip={customizeTooltip}
                />
                <Legend verticalAlignment="bottom" horizontalAlignment="center" visible={true}/>
            </Chart>
        </div>
    )
}

export default SpecifiAmountBarChart;
