import React, {useState, useEffect} from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import {numberWithCommas} from "../../../../util";
import PieChart, {SmallValuesGrouping} from "devextreme-react/pie-chart";
import {Export, Label, Legend, Series, Tooltip} from "devextreme-react/chart";

const BudgetOfferFour = (props) => {
    const [mainData, setMainData] = useState([]);

    const loadMainData = async () => {
        try {
            //TODO HARDCODED!!!
            let r = await BudgetService.getBudgetOfferFourthData(props.year, props.chosenOrganization);
            setMainData(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        if (props.chosenOrganization){
            loadMainData();
        }
    }, [props.chosenOrganization])

    const cstmText = (e) => {
        return `<span style="color: #f7f7fa">${numberWithCommas(e.value / 1000000)}<br/>${(e.percent * 100).toFixed(2)}%</span>`
    }

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText}  ${numberWithCommas(arg.value / 1000000)}  ${(arg.percent * 100).toFixed(2)}%`
        };
    }

    const splitter = (str, index) => {
        const result = [str.slice(0, index), str.slice(index)];
        return result;
    }

    return (
        <div>
            <PieChart
                type="doughnut"
                dataSource={mainData}
                resolveLabelOverlapping={"hide"}
            >
                <Series argumentField="econ_name_4" valueField="debit">
                    <SmallValuesGrouping mode="top" topCount={8} groupName="Бусад"/>
                    <Label font={{ family: "'Montserrat', sans-serif" }} position="inside" visible={true} customizeText={cstmText} backgroundColor="none">
                    </Label>
                </Series>
                <Export enabled={true}/>
                <Legend visible={true} position="outside"  font={{ family: "'Montserrat', sans-serif", color: "#2E4765", weight: "500", size: "12px" }} 
                customizeText={(e) => {
                    if(e.pointName.length > 60){
                        let textData = splitter(e.pointName, 28);
                        return textData.join("<br>")
                    }
                    return e.pointName;
                }}
                />
                <Tooltip zIndex={10000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }}>
                </Tooltip>
            </PieChart>
        </div>
    )
}

export default BudgetOfferFour
