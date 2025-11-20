import React, {useState, useEffect} from "react";
import BudgetService from "../../../services/api/budget";
import notify from "devextreme/ui/notify";
import DataGrid, {
    Format,
} from "devextreme-react/data-grid";
import _ from "lodash";
import {budgetPalettes, numberWithCommas} from "../../../util";
import PieChart, {Connector, Export, Label, Legend, Series, Tooltip} from "devextreme-react/pie-chart";
import LoadPanelComponent from "../../budget/components/loadPanel";

const UpdatedBudgetDoughnutList = (props) => {

    const [doughnutData, setDoughnutData] = useState([]);
    const [neverChangingData, setNeverChangingData] = useState([]);
    const [loader, setLoader] = useState(false);
    let palette = ['#F0544F', 'pink'];
    let paletteForIncome = ['#6EEB83', '#1BE7FF', '#6dc75f']

    const loadDoughnutData = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.fourthChartData(props.currentYear, props.currentType);
            if (props.currentType !== 3) {
                let ab = _.filter(r, { 'org_name': props.currentOrg });
                setDoughnutData(ab);
                setNeverChangingData(r);
            } else {
                setDoughnutData(r);
            }
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadDoughnutData();
    }, [props.currentYear, props.currentType])

    useEffect(() => {
        if (props.currentType === 3) {
            return;
        } else if (props.currentType === 2) {
            return;
        }
        let r = _.filter(neverChangingData, { 'org_name': props.currentOrg });
        setDoughnutData(r);
    }, [props.currentOrg])

    const pointClickHandler = (e) => {
        e.target.hide();
    }

    const legendClickHandler = (e) => {
        e.component.getAllSeries()[0].getPointsByArg(e.target)[0].show();
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText} ${numberWithCommas(arg.value / 1000000)}₮`
        };
    }

    const cstmText = (e) => {
        return `<span style="color: #f7f7fa">${numberWithCommas(e.value / 1000000)}<br/>${(e.percent * 100).toFixed(2)}%</span>`
    }

    const renderLabel = (e) => {
        return `${e.percentText}`
    }

    const customizeValueAxisLabel = (e) => {
        return `${e.value / 1000000000}`
    }

    return (
        <div id="load4">
            <LoadPanelComponent position={{of: '#load4'}} visible={loader} />
            <PieChart
                id="pie"
                type="doughnut"
                dataSource={doughnutData}
                resolveLabelOverlapping="hide"
                palette={props.currentType === 3 ? ['#7F41FF', '#9012FF'] : _.find(budgetPalettes, { 'id': props.currentType }).color}
                paletteExtensionMode="alternate"
                onPointClick={pointClickHandler}
                onLegendClick={legendClickHandler}
                height={props.currentType === 4 ? '436px' : '100%'}
            >
                <Series argumentField="econ_category_name_2" valueField="amount">
                    {/*<SmallValuesGrouping mode="topN" topCount={5} groupName="Бусад"/>*/}
                    <Label position="inside" visible={true} format="millions" customizeText={cstmText} backgroundColor="none" font={{ family: "'Montserrat', sans-serif" }}>
                        <Connector visible={true} />
                    </Label>
                </Series>
                <Export enabled={true} />
                <Legend
                    visible={true}
                    font={{ family: "'Montserrat', sans-serif" }}
                    horizontalAlignment="right"
                    verticalAlignment="top"
                    itemTextPosition="right"
                />
                <Tooltip zIndex={10000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }}>
                    <Format type="millions" />
                </Tooltip>
            </PieChart>
        </div>
    )
}

export default UpdatedBudgetDoughnutList;
