import React, {useState, useEffect} from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import _ from "lodash";
import {budgetPalettes, numberWithCommas} from "../../../../util";
import Chart, {CommonSeriesSettings, Label, Legend, Series, Tooltip, ValueAxis} from "devextreme-react/chart";

const PopupDetailEconCatByMonth = (props) => {
    const [dataSource, setDataSource] = useState([]);
    const [spinner, setSpinner] = useState(false);

    const loadData = async () => {
        try {
            setSpinner(true);
            let r = await BudgetService.getPivotDetailedDataByMonth(props.tier, props.searchText, props.year,props.econType,props.org_id);
            let chartData = _(r).groupBy('budget_month')
                .map((row, key) => {
                    return {
                        budget_month: key,
                        amount: _.sumBy(row, 'amount'),
                        guitsetgel: _.sumBy(row, 'guitsetgel')
                    }
                }).value()
            setDataSource(chartData);
            setSpinner(false)
        } catch (e) {
            setSpinner(false)
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadData()
    }, [props.tier, props.searchText, props.year,props.econType,props.org_id])

    const customizeValueAxisLabel = (e) => {
        return `${e.value / 1000000000}`
    }

    const customizeTooltip = (arg) => {
        if (arg.seriesName === 'Төсвийн өөрчлөлт') {
            // console.log('dataSource', dataSource);
            let r = _.find(dataSource, {'budget_month': (arg.argument * 1 - 1).toString()});
            let q = ((arg.value - (r && r.amount) > 0 ? arg.value / (r && r.amount) : (r && r.amount) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.amount)) - 100).toFixed(2);
            let d = (arg.value - (r && r.amount));
            let f = d < 0 ? 'бага' : 'их';
            if (isFinite(q) && !isNaN(q)) {
                return {
                    text: `Төсөв ${arg.argumentText}-р сар\n Өмнөх сараас\n\n Зөрүү: ${numberWithCommas(d / 1000000)}\n Хувь: ${p}%\n Өөрчлөлт: ${q} дахин ${f}`
                }
            } else {
                return {
                    text: `Тооцоолох боломжгүй`
                }
            }
        }
        else if  (arg.seriesName === 'Гүйцэтгэлийн өөрчлөлт'){
            let r = _.find(dataSource, {'budget_month': (arg.argument * 1 - 1).toString()});
            let q = ((arg.value - (r && r.guitsetgel) > 0 ? arg.value / (r && r.guitsetgel) : (r && r.guitsetgel) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.guitsetgel)) - 100).toFixed(2);
            let d = (arg.value - (r && r.guitsetgel));
            let f = d < 0 ? 'бага' : 'их';
            let r1 = _.find(dataSource, {'budget_month': (arg.argument * 1).toString()});
            let u = ((r1 && r1.todotgoson) - arg.value);
            let u1 = ((arg.value * 100 / (r1 && r1.todotgoson))).toFixed(2);
            if (isFinite(q) && !isNaN(q)) {
                return {
                    text: `Гүйцэтгэл ${arg.argumentText}-р сар\n \nЗөрүү: ${numberWithCommas(u / 1000000)}\n Xувь: ${u1}%\n--------------------\n Өмнөх жилээс\n Зөрүү: ${numberWithCommas(d / 1000000)}\n Хувь: ${p}%\n Өөрчлөлт: ${q} дахин ${f}\n `
                }
            } else {
                return {
                    text: `Тооцоолох боломжгүй`
                }
            }
        }
        else {
            return {
                text: `${arg.seriesName}: ${numberWithCommas(arg.value / 1000000)}`
            };
        }
    }

    return (
        <div className="card" style={{ flex: 1 }} id="staticLoad">
            <LoadPanelComponent position={{ of: '#staticLoad' }} visible={spinner}/>
            <div className="card-header">
                <span>ТӨСӨВ, ГҮЙЦЭТГЭЛ /сараар, сая ₮/</span>
            </div>
            <div className="card-body">
                <Chart
                    palette={props.colorPalette}
                    paletteExtensionMode="alternate"
                    dataSource={dataSource}
                >
                    <CommonSeriesSettings
                        argumentField="budget_month"
                        type="bar" barOverlapGroup="perfStack" barPadding={0.5}
                    >
                        <Label visible={false}/>
                    </CommonSeriesSettings>
                    <ValueAxis>
                        <Label customizeText={customizeValueAxisLabel}/>
                    </ValueAxis>
                    <Series valueField="amount" name="Төсөв" stack="perfStack" barPadding={0.3}/>
                    <Series valueField="amount" name="Төсвийн өөрчлөлт" color="red" type="spline" dashStyle="dash"/>
                    <Series valueField="guitsetgel" name="Гүйцэтгэл" stack="perfStack"/>
                    <Series valueField="guitsetgel" name="Гүйцэтгэлийн өөрчлөлт" type="spline" color="#264b96" dashStyle="dash"/>
                    <Legend visible={true} verticalAlignment="bottom" horizontalAlignment="center" />
                    <Tooltip zIndex={100000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }} location="edge">
                    </Tooltip>
                </Chart>
            </div>
        </div>
    )
}

export default PopupDetailEconCatByMonth
