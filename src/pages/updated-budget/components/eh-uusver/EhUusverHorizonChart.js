import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {Chart, CommonSeriesSettings, Export, Label, Legend, Series, Tooltip} from "devextreme-react/chart";
import {nFormatter} from "../../../../util";

const EhUusverHorizonChart = (props) => {
    const [horizontalData, setHorizontalData] = useState([]);

    const loadHorizontalData = async () => {
        try {
            let r = await BudgetService.getSourceHorizonData(props.year);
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
            <Series valueField="ulsiin_tusuv" name="Улсын төсөв"/>
            <Series valueField="tuslamj" name="Тусламж"/>
            <Series valueField="niigmiin_daatgal" name="Нийгмийн даатгал"/>
            <Series valueField="tusuvt_baiguullaga" name="Төсөвт байгууллага"/>
            <Series valueField="busad" name="Бусад"/>
            <Legend verticalAlignment="bottom" horizontalAlignment="center"/>
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
            </Tooltip>
        </Chart>
    )
}

export default EhUusverHorizonChart;
