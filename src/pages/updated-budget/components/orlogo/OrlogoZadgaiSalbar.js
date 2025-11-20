import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import PieChart from "devextreme-react/pie-chart";
import {Export, Label, Legend, Series, Tooltip} from "devextreme-react/chart";
import {budgetPalettes, numberWithCommas} from "../../../../util";
import _ from "lodash";
import LoadPanelComponent from "../../../budget/components/loadPanel";

const OrlogoZadgaiSalbar = (props) => {
    const [doughnutData, setDoughnutData] = useState([]);
    const [loader, setLoader] = useState(false);

    const loadData = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.getOrlogoZadgaiChilds(props.year, props.filterMonthObject.monthField, props.filterOrgText)
            setDoughnutData(r);
            setLoader(false);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    const cstmText = (e) => {
        return `<span style="color: #f7f7fa">${numberWithCommas(e.value / 1000000)}<br/>${(e.percent * 100).toFixed(2)}%</span>`
    }

    useEffect(() => {
        loadData();
    }, [props.year, props.filterMonthObject, props.filterOrgText])

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText}  ${numberWithCommas(arg.value / 1000000)}  ${(arg.percent * 100).toFixed(2)}%`
        };
    }

    return (
        <div id="load3">
            <LoadPanelComponent position={{of: '#load3'}} visible={loader} />
            <PieChart
                height={432}
                type="doughnut"
                dataSource={doughnutData}
                resolveLabelOverlapping="hide"
                palette={_.find(budgetPalettes, { 'id': 2 }).color}
            >
                <Series argumentField="name" valueField="batlagdsan">
                    <Label position="inside" visible={true} customizeText={cstmText}>
                    </Label>
                </Series>
                <Export enabled={true}/>
                <Legend visible={false}/>
                <Tooltip zIndex={10000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }}>
                </Tooltip>
            </PieChart>
        </div>
    )
}

export default OrlogoZadgaiSalbar;
