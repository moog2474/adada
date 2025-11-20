import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {Chart, CommonSeriesSettings, Export, Label, Legend, Series, Tooltip} from "devextreme-react/chart";
import {nFormatter} from "../../../../util";

const EhUusverMiniBarChart = (props) => {
    const [horizontalData, setHorizontalData] = useState([]);

    const loadHorizontalData = async () => {
        try {
            let r = await BudgetService.getSourceHeaderData(props.year);
            setHorizontalData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadHorizontalData();
    }, [props.year]);

    const renderLabel = (e) => {
        return nFormatter(e.value)
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${nFormatter(arg.value)}`
        };
    }

    return (
        <Chart dataSource={horizontalData} resolveLabelOverlapping="hide" rotated={true}>
            <Export enabled={true} />
            <CommonSeriesSettings
                argumentField="budget_year"
                type="bar"
            >
                <Label visible={true} customizeText={renderLabel}/>
            </CommonSeriesSettings>
            <Series valueField="batlagdsan" name="Батлагдсан" color="#7ab8eb"/>
            <Series valueField="todotgoson" name="Тодотгосон" color="#97da97"/>
            <Series valueField="todotgoson2" name="Тодотгосон 2" color="#facb86"/>
            <Series valueField="guitsetgel" name="Гүйцэтгэл" color="#e78683"/>
            <Legend verticalAlignment="bottom" horizontalAlignment="center"/>
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
            </Tooltip>
        </Chart>
    )
}

export default EhUusverMiniBarChart;
