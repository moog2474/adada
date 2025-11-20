import React, {useState, useEffect} from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import PieChart, {Connector, Export, Format, Label, Legend, Series, Tooltip} from "devextreme-react/pie-chart";
import {nFormatter} from "../../../../util";

const EhUusverSectionDoughnut = (props) => {
    const [listData, setListData] = useState([]);

    const loadListData = async () => {
        try {
            let r = await BudgetService.getSourceMiddleSectionsData(props.year);
            setListData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadListData();
    }, [props.year])

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText} : ${arg.valueText} - ${(arg.percent * 100).toFixed(2)}%`,
        };
    }

    const cstmText = (e) => {
        return `${nFormatter(e.value)} - ${(e.percent * 100).toFixed(2)}%`;
    }

    return (
        <PieChart
            type="doughnut"
            dataSource={listData}
            resolveLabelOverlapping="hide"
        >
            <Series argumentField="org_name" valueField="todotgoson">
                <Label visible={true} customizeText={cstmText}>
                    <Connector visible={true} />
                </Label>
            </Series>
            <Export enabled={true} />
            <Legend
                horizontalAlignment="center"
                verticalAlignment="bottom"
            />
            <Tooltip enabled={true} customizeTooltip={customizeTooltip}>
                <Format/>
            </Tooltip>
        </PieChart>
    )
}

export default EhUusverSectionDoughnut;
