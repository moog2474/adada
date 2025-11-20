import React, {useState, useEffect} from "react";
import PlanService from "../../../services/api/plan";
import notify from "devextreme/ui/notify";
import PieChart, {
    Series,
    Label,Tooltip, Legend,
} from 'devextreme-react/pie-chart';
import {numberWithCommas} from "../../../util";

const StatusPieChart = (props) => {

    const [chartData, setChartData] = useState([]);

    const loadChartData = async () => {
        try {
            let r = await PlanService.retrievePieChartData(props.selectedYear);
            setChartData(r);
        } catch (e) {
            setChartData([]);
            return notify(e.message, "warning", 3000);
        }
    }

    const customizePoint = (point) => {
        switch(point.data['budget_project_status_id']) {
            case 1: return {color: '#A5D8DD'}
            case 2: return {color: '#F1A448FF'}
            case 3: return {color: '#EA8105FF'}
            case 4: return {color: '#EA6A47'}
            case 5: return {color: '#f96f6f'}
            case 6: return {color: '#1C4E80'}
            case 7: return {color: '#2ab71b'}
        }
    }

    const customizeTooltip = (pointInfo) => {
        return {
            text: `${pointInfo.argumentText} (${numberWithCommas(pointInfo.originalValue)} - ${pointInfo.percentText} )`
        };
    }

    const cstm12 = (pointInfo) => {
        return `${pointInfo.originalValue} - ${pointInfo.percentText}`
    }

    useEffect(() => {
        loadChartData();
    }, [props.selectedYear])

    return (
        <PieChart dataSource={chartData} customizePoint={customizePoint} type="doughnut" resolveLabelOverlapping="shift">
            <Series argumentField="name" valueField="count"><Label visible={true} position="inside" customizeText={cstm12} />
            </Series>
            <Legend verticalAlignment="bottom" horizontalAlignment="center" itemTextPosition="right" rowCount={2}/>
            <Tooltip enabled={true} customizeTooltip = {customizeTooltip}/>
        </PieChart>
    )
}

export default StatusPieChart
