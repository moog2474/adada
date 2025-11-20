import React, {useState, useEffect} from "react";
import {
    Chart, Series, CommonSeriesSettings, Legend, ValueAxis, Title, Export, Tooltip, Border, Label,
} from 'devextreme-react/chart';
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {nFormatter, numberWithCommas} from "../../../../util";

const ZarlagaMiddleBarChart = (props) => {
    const [nextData, setNextData] = useState([]);

    const loadNextData = async () => {
        try {
            let r = await BudgetService.getExpenseSectionBarChart();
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
        >
            <CommonSeriesSettings argumentField="budget_year" type="stackedBar">
                <Label visible={true} customizeText={(e) => { return nFormatter(e.originalValue) }}/>
            </CommonSeriesSettings>
            <Series
                valueField="ursgal_zardal"
                name="Урсгал зардал"
                stack="todotgol"
            />
            <Series
                valueField="hurungiin_zardal"
                name="Хөрөнгийн зардал"
                stack="todotgol"
            />
            <Series
                valueField="tsever_zeel"
                name="Цэвэр зээл"
                stack="todotgol"
            />
            <Series
                valueField="ursgal_zardal_guitsetgel"
                name="Урсгал зардал /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="hurungiin_zardal_guitsetgel"
                name="Хөрөнгийн зардал /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Series
                valueField="tsever_zeel_guitsetgel"
                name="Цэвэр зээл /гүйцэтгэл/"
                stack="guitsetgel"
            />
            <Legend position="inside"
                    columnCount={2}
                    horizontalAlignment="left">
                <Border visible={true} />
            </Legend>
            <Export enabled={true} />
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}/>
        </Chart>
    )
}

export default ZarlagaMiddleBarChart;
