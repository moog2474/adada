import React, {useEffect, useState} from "react";
import PieChart, {
    Legend,
    Series,
    Tooltip,
    Format,
    Label,
    Connector,
    Export,
} from 'devextreme-react/pie-chart';
import {populationByRegions} from "../dummydata";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {nFormatter} from "../../../../util";

const OrlogoBooronhiiChart = (props) => {
    const [pieData, setPieData] = useState([]);

    const loadPieData = async () => {
        try {
            let r = await BudgetService.getIncomePieChartData(props.year);
            setPieData(r)
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadPieData();
    }, [props.year]);

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText} : ${arg.valueText} - ${(arg.percent * 100).toFixed(2)}%`,
        };
    }

    const cstmText = (e) => {
        return `${nFormatter(e.value)} - ${(e.percent * 100).toFixed(2)}%`;
    }

    return (
        <PieChart
            id="pie"
            type="doughnut"
            dataSource={pieData}
            resolveLabelOverlapping="shift"
        >
            <Series argumentField="econ_category_name_4" valueField="amount">
                <Label visible={true} customizeText={cstmText}>
                    <Connector visible={true} />
                </Label>
            </Series>
            <Export enabled={true} />
            <Legend
                horizontalAlignment="center"
                verticalAlignment="bottom"
            />
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
                <Format/>
            </Tooltip>
        </PieChart>
    )
}

export default OrlogoBooronhiiChart;
