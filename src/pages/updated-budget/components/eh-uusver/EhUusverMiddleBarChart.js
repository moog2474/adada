import React, {useState, useEffect} from "react";
import {
    Chart, Series, CommonSeriesSettings, Legend, ValueAxis, Title, Export, Tooltip, Border, Label,
} from 'devextreme-react/chart';
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {nFormatter, numberWithCommas} from "../../../../util";

const EhUusverMiddleBarChart = (props) => {
    const [nextData, setNextData] = useState([]);

    const loadNextData = async () => {
        try {
            let r = await BudgetService.getSourceSectionBarChart();
            setNextData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadNextData();
    }, [])

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.seriesName}: ${numberWithCommas(arg.valueText)}`,
        };
    }

    return (
        <Chart
            dataSource={nextData}
            resolveLabelOverlapping="hide"
        >
            <CommonSeriesSettings argumentField="budget_year" type="stackedBar">
                <Label visible={true} customizeText={(e) => { return nFormatter(e.originalValue) }}/>
            </CommonSeriesSettings>
            <Series
                valueField="ulsiin_tusuv"
                name="Улсын төсөв"
                stack="todotgol"
            />
            <Series
                valueField="ulsiin_tusuv_guitsetgel"
                name="Улсын төсөв /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="tuslamj"
                name="Тусламж"
                stack="todotgol"
            />
            <Series
                valueField="tuslamj_guitsetgel"
                name="Тусламж /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="niigmiin_daatgal"
                name="Нийгмийн даатгал"
                stack="todotgol"
            />
            <Series
                valueField="niigmiin_daatgalguitsetgel"
                name="Нийгмийн даатгал /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="tusuvt_baiguullaga"
                name="Төсөвт байгууллага"
                stack="todotgol"
            />
            <Series
                valueField="tusuvt_baiguullaga_guitsetgel"
                name="Төсөвт байгууллага /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="busad"
                name="Бусад"
                stack="todotgol"
            />
            <Series
                valueField="busad_guitsetgel"
                name="Бусад /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Legend position="inside"
                    columnCount={3}
                    horizontalAlignment="left">
                <Border visible={true} />
            </Legend>
            <Export enabled={true} />
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}/>
        </Chart>
    )
}

export default EhUusverMiddleBarChart;
