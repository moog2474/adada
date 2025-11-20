import React, {useState, useEffect} from "react";
import {
    Chart,
    Series,
    CommonSeriesSettings,
    Legend,
    ValueAxis,
    ArgumentAxis,
    Label,
    Border,
    Tooltip,
    Export,
} from 'devextreme-react/chart';

import {bubbleSource} from "../dummydata";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
const palette = ['#00ced1', '#008000', '#ffd700', '#ff7f50'];

const EhUusverBubbleChart = (props) => {
    const [bubbleData, setBubbleData] = useState([]);

    const loadIncMdSdata = async () => {
        try {
            let r = await BudgetService.getSourceBubbleChartData(props.year);
            setBubbleData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadIncMdSdata()
    }, [props.year])

    const customizeTooltip = (pointInfo) => {
        return {
            text: `${pointInfo.point.tag}<br/>Орлого: ${pointInfo.valueText} (${pointInfo.size}%)`,
        };
    }

    const seriesClick = (e) => {
        const series = e.target;
        if (series.isVisible()) {
            series.hide();
        } else {
            series.show();
        }
    }

    const customizeText = (e) => {
        return `${e.value}M`;
    }

    return (
        <Chart
            id="chart"
            palette={palette}
            onSeriesClick={seriesClick}
            dataSource={bubbleData}>
            <Tooltip enabled={true} location="edge" customizeTooltip={customizeTooltip} />
            <CommonSeriesSettings type="bubble" />
            <ValueAxis title="Орлого">
                <Label customizeText={customizeText} />
            </ValueAxis>
            <ArgumentAxis title="Орлого">
                <Label customizeText={customizeText} />
            </ArgumentAxis>
            <Series
                name="Тодотгол"
                argumentField="todotgoson"
                valueField="todotgoson"
                sizeField="tod_percent"
                tagField="org_name"
            />
            <Series
                name="Гүйцэтгэл"
                argumentField="guitsetgel"
                valueField="guitsetgel"
                sizeField="gui_percent"
                tagField="org_name"
            />
            <Legend
                position="inside"
                horizontalAlignment="left"
            >
                <Border visible={true} />
            </Legend>
            <Export enabled={true} />
        </Chart>
    )
}

export default EhUusverBubbleChart;
