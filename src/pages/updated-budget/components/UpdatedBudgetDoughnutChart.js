import React, { useState, useEffect, useRef } from "react";
import PieChart, {
    Legend,
    Series,
    Tooltip,
    Format,
    Label,
    Connector,
    Export,
} from 'devextreme-react/pie-chart';
import notify from "devextreme/ui/notify";
import BudgetService from "../../../services/api/budget";
import { budgetPalettes, nFormatter, numberWithCommas } from "../../../util";
import _ from "lodash";
import SelectBox from "devextreme-react/select-box";
import LoadPanelComponent from "../../budget/components/loadPanel";

const UpdatedBudgetDoughnutChart = (props) => {
    const mapperData = [
        { id: 1, textField: 'Эрүүл мэндийн даатгалын сангаас санхүүжих', valueField: 'e_mend_amount_bat' },
        { id: 2, textField: 'Улсын төсвөөс санхүүжих', valueField: 'tosovoos_amount_bat' },
        { id: 3, textField: 'Төсөв байгууллагын үйл ажиллагаанаас', valueField: 'tosovt_amount_bat' },
        { id: 4, textField: 'Бүгд', valueField: 'sum' },
    ]
    const [doughnutData, setDoughnutData] = useState([]);
    const [loader, setLoader] = useState(false);
    const pieRef = useRef(null);
    let palette = ["#067bc2", "#84bcda", "#ecc30b", "#f37748", "#d56062"];
    const [sumVal, setSumVal] = useState(0);
    const [currentSelector, setCurrentSelector] = useState('sum');

    const loadDoughnutData = async () => {
        try {
            setLoader(true)
            let r = await BudgetService.getDoughnutCharData(props.currentYear, props.currentType,props.orgId);
            let sum = _.sumBy(r, 'amount');
            setSumVal(sum);
            setDoughnutData(r);
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadDoughnutData();
    }, [props.currentYear, props.currentType,props.orgId])

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText}  ${numberWithCommas(arg.value / 1000000)}  ${(arg.percent * 100).toFixed(2)}%`
        };
    }

    const cstmText = (e) => {
        return `<span style="color: #f7f7fa">${numberWithCommas(e.value / 1000000)}<br/>${(e.percent * 100).toFixed(2)}%</span>`
    }

    const pointClickHandler = (e) => {
        // e.target.hide();
        props.callFunc(e.target.argument);
    }

    const customizedLegendRenders = (e) => {
        for (let i = 0; i < e.length; i++) {
            while (i < 2) {
                e[i].visible = true;
                i++
            }
            e[i].visible = false;
        }
    }

    const calcCellVal = (e) => {
        return ((e.amount * 100) / sumVal).toFixed(2) + '%'
    }

    const cellFractionColumn = (e) => {
        return `${numberWithCommas(e.value / 1000000)}₮`
    }

    const selectionChangeHandler = (e) => {
        setCurrentSelector(e.value);
    }

    const calculateTotal = (pieChart) => {
        let totalValue = pieChart.getAllSeries()[0].getAllPoints().reduce((s, p) => s + p.originalValue, 0);
        return `${numberWithCommas(totalValue / 1000000)}`;
    }

    const centerRender = (pieChart) => {
        return (
            <text textAnchor="middle" style={{ fontWeight: 600 }}>
                <tspan x="0" dy="-1em">Төсөв:</tspan>
                <tspan x="0" dy="1em">{calculateTotal(pieChart)}</tspan>
            </text>
        );
    }

    return (
        <div id="load3">
            <LoadPanelComponent position={{ of: '#load3' }} visible={loader} />
            {(props.currentType === 4) &&
                <SelectBox
                    defaultValue={currentSelector}
                    valueExpr="valueField"
                    placeholder="Сонгох"
                    items={mapperData}
                    width={'30rem'}
                    displayExpr="textField"
                    onValueChanged={selectionChangeHandler}
                    style={{ marginBottom: '1rem' }}
                />}
            <PieChart
                id="pie"
                ref={pieRef}
                type="doughnut"
                dataSource={doughnutData}
                resolveLabelOverlapping="hide"
                palette="Soft Blue"
                paletteExtensionMode="alternate"
                onPointClick={pointClickHandler}
                onLegendClick={({ points }) => points[0].isVisible() ? points[0].hide() : points[0].show()}
                centerRender={centerRender}
            >
                <Series argumentField="org_name" valueField={props.currentType === 4 ? currentSelector : 'amount'} border={{ dashStyle: 'solid', width: 2, visible: true }}>
                    <Label position="inside" visible={true} format="millions" customizeText={cstmText} backgroundColor="none" font={{ family: "'Montserrat', sans-serif" }}>
                        <Connector visible={true} />
                    </Label>
                </Series>
                <Legend
                    visible={props.visibleLegend}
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
        // props.currentType === 1 || props.currentType === 2 ?
        //     <React.Fragment>
        //         {props.currentType === 2 && <SelectBox
        //             defaultValue={currentSelector}
        //             valueExpr="valueField"
        //             placeholder="Сонгох"
        //             items={mapperData}
        //             displayExpr="textField"
        //             onValueChanged={selectionChangeHandler}
        //         />}
        //         <PieChart
        //             id="pie"
        //             ref={pieRef}
        //             type="doughnut"
        //             dataSource={doughnutData}
        //             resolveLabelOverlapping="hide"
        //             palette={_.find(budgetPalettes, { 'id': props.currentType }).color} paletteExtensionMode="alternate"
        //             onPointClick={pointClickHandler}
        //             onLegendClick={legendClickHandler}
        //         >
        //             <Series argumentField="org_name" valueField={props.currentType === 2 ? currentSelector : 'amount'}>
        //                 {/*<SmallValuesGrouping mode="topN" topCount={5} groupName="Бусад"/>*/}
        //                 <Label position="inside" visible={true} format="millions" customizeText={cstmText} backgroundColor="none" font={{ family: "'Montserrat', sans-serif" }}>
        //                     <Connector visible={true} />
        //                 </Label>
        //             </Series>
        //             <Export enabled={true} />
        //             <Legend
        //                 visible={props.visibleLegend}
        //                 font={{ family: "'Montserrat', sans-serif" }}
        //                 horizontalAlignment="right"
        //                 verticalAlignment="top"
        //                 itemTextPosition="right"
        //             />
        //             <Tooltip zIndex={10000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }}>
        //                 <Format type="millions" />
        //             </Tooltip>
        //         </PieChart>
        //     </React.Fragment>
        //     :
        //     <DataGrid
        //         wordWrapEnabled={true}
        //         dataSource={doughnutData}
        //         style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}
        //     >
        //         <Paging defaultPageSize={9}/>
        //         <FilterRow visible={true}/>
        //         <HeaderFilter visible={true}/>
        //         <Column dataField="budget_year" caption="Он" alignment="center" width={70} allowSorting={false}/>
        //         <Column dataField="org_name" caption="Байгууллага" alignment="center" allowSorting={false}/>
        //         <Column dataField="event_name" caption="Хөтөлбөр" alignment="center" allowSorting={false}/>
        //         <Column cellRender={cellFractionColumn} dataField="amount" allowSorting={true} format="#,##0.00 ₮" defaultSortOrder="desc" alignment="center" caption="Дүн тэрбум ₮"/>
        //         <Column caption="Хувь" allowSorting={false} calculateCellValue={calcCellVal} alignment="center" width={60}/>
        //         <Summary>
        //             <TotalItem
        //                 column="amount"
        //                 summaryType="sum"
        //                 customizeText={(data) => {return `Нийт: ${numberWithCommas(data.value / 1000000)} ₮`}}
        //             />
        //             <TotalItem
        //                 showInColumn="Хувь"
        //                 displayFormat="100%"
        //             />
        //         </Summary>
        //     </DataGrid>
    )
}

export default UpdatedBudgetDoughnutChart;
