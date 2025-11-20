import React, {useState, useEffect} from "react";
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
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import {nFormatter} from "../../../../util";

const OrlogoBaiguullagaBooronhiiChart = (props) => {
    const [chartSource, setChartSource] = useState([]);

    const loadIncMdSdata = async () => {
        try {
            let r = await BudgetService.getIncomeMiddleSectionsData(props.year);
            setChartSource(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadIncMdSdata()
    }, [props.year])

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
            type="doughnut"
            dataSource={chartSource}
            resolveLabelOverlapping="hide"
        >
            <Series argumentField="org_name" valueField="amount">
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

export default OrlogoBaiguullagaBooronhiiChart;
