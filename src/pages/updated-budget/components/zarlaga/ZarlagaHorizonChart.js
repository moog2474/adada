import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {Chart, CommonSeriesSettings, Export, Label, Legend, Series, Tooltip} from "devextreme-react/chart";
import {nFormatter} from "../../../../util";

const ZarlagaHorizonChart = (props) => {
    const [horizontalData, setHorizontalData] = useState([]);

    const loadHorizontalData = async () => {
        try {
            let r = await BudgetService.getExpenseHorizonData(props.year);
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
            <Series valueField="ursgal_zardal" name="Урсгал зардал"/>
            <Series valueField="hurungiin_zardal" name="Хөрөнгийн зардал"/>
            <Series valueField="zeel" name="Зээл"/>
            <Legend verticalAlignment="bottom" horizontalAlignment="center"/>
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
            </Tooltip>
        </Chart>
    )
}

export default ZarlagaHorizonChart;
