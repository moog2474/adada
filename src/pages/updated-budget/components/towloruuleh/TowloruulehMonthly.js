import React, { useState, useEffect, forwardRef, useContext, useRef, useImperativeHandle } from "react";
import _ from "lodash";
import { budgetPalettes, numberWithCommas } from "../../../../util";
import Chart, { CommonSeriesSettings, Crosshair, HorizontalLine, Label, Legend, Point, Series, Tooltip, ValueAxis } from "devextreme-react/chart";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import LoadPanelComponent from "../../../../components/LoadPanelComponent";
import EmptyData from "../../../budget/components/empty";
import { DataGrid } from "devextreme-react";
import { Column, Summary, TotalItem } from "devextreme-react/data-grid";
import { UserContext } from "../../../../hooks/UserContext";
import { exportDataGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";
import { getMarkup, exportFromMarkup } from 'devextreme/viz/export';
import SelectBox from "devextreme-react/select-box";
const which_income_date = [{
    id: 0,name:"Өөрийн орлого",
},{
    id: 1,name: "Төвлөрүүлэх орлого"
},{
    id: 2,name: "Нийт орлого"
}];
const TowloruulehMonthly = forwardRef((props, ref) => {

    const [chartData, setChartData] = useState([]);
    const [loader, setLoader] = useState(true);
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)
    const chartRef = useRef(null)
    const [selectedIncome, setSelectedIncome] = useState(0);
    const ExportChart = () => {
        const chartMarkup = getMarkup([chartRef.current.instance])
        exportFromMarkup(chartMarkup, {
            height: 600,
            width: 700,
            fileName: 'OG-Орлого_гүйцэтгэл',
            format: 'PNG'
        }, [])
    }

    const ExportGrid = () => {
        const workbook = new Workbook()
        const worksheet = workbook.addWorksheet("Main sheet")
        worksheet.columns = [
            { width: 10 }, { width: 30 }, { width: 30 }, { width: 30 }
        ];
        exportDataGrid({
            component: dataGridRef?.current?.instance,
            worksheet,
            autoFilterEnabled: true,
            keepColumnWidths: false,
            topLeftCell: { row: 6, column: 2 },
            customizeCell: ({ gridCell, excelCell }) => {
                if (gridCell.rowType === 'header') {
                    excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF0F4' } };
                    excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8 };
                }
                if (gridCell.rowType === 'data') {
                    excelCell.alignment = { wrapText: false };
                    excelCell.font = { name: 'Segoe UI', size: 8 };
                    excelCell.numFmt = '#,##0.00';
                    if (![1, 2, 3].includes(excelCell._column._number)) excelCell.alignment = { horizontal: 'right' };
                }
                if (gridCell.rowType === 'totalFooter') {
                    excelCell.font = { name: 'Segoe UI', size: 8, bold: true };
                    excelCell.numFmt = '#,##0.00';
                    excelCell.alignment = { horizontal: 'right' };
                    excelCell.value = gridCell.value;
                }
            },
        }).then(() => {
            Object.assign(worksheet.getRow(1).getCell(1), {
                value: 'Гарчиг:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(1).getCell(2), {
                value: `${props.year} оны төсвийн орлого /сараар/`,
                font: { name: 'Arial', size: 8, 'bold': true, color: { argb: '0070c0' } },
            })
            Object.assign(worksheet.getRow(2).getCell(1), {
                value: 'Байгууллага:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(2).getCell(2), {
                value: user.organization.name,
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(1), {
                value: 'Хэрэглэгч:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(2), {
                value: `${user.last_name.slice(0, 1)}. ${user.first_name}, ${user.position_name}`,
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(1), {
                value: 'Огноо:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(2), {
                value: new moment().locale('mn').format('lll'),
                font: { name: 'Arial', size: 8 },
            })
        }).then(() => {
            workbook.xlsx.writeBuffer().then((buffer) => {
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-Төсөв_гүйцэтгэл_сараар.xlsx");
            });
        });
        dataGridRef.current.instance.cancel = true;
    }
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid,
        exportChart: ExportChart
    }))
    const loadFunc = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.getTowloruulehMonthlyData(props.year, props.filterOrgText, props.ministry, props.orgId,selectedIncome)
            setChartData(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        } finally {
            setLoader(false)
        }
    }

    useEffect(() => {
        loadFunc();
    }, [props.year, props.filterOrgText, props.ministry, props.orgId,selectedIncome])


    const customizeValueAxisLabel = (e) => {
    let formatter = new Intl.NumberFormat('en-US')
        return `${formatter.format(e.value / 1000000)}М`
    }

    const customizeTooltip = (arg) => {
        if (arg.seriesName === 'Төсвийн өөрчлөлт' || arg.seriesName === 'Төсөв') {
            let r = chartData[(arg.argument * 1 - 1) - 1];
            let q = ((arg.value - (r && r.todotgoson) > 0 ? arg.value / (r && r.todotgoson) : (r && r.todotgoson) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.todotgoson)) - 100).toFixed(2);
            let d = (arg.value - (r && r.todotgoson));
            let f = d < 0 ? 'бага' : 'их';

            if (isFinite(q) && !isNaN(q)) {
                return {
                    html: `<div class="tooltip-header">
                    <span>Төсөв ${arg.argumentText}-р сар:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>
                    <hr/>
                    <b><i>Өмнөх сараас</i></b><br/>
                    <span class="tooltip-series-name">Зөрүү: </span> ${numberWithCommas(d / 1000000)}<br/>
                    <span class="tooltip-series-name">Хувь: </span> ${p}%<br/>
                    <span class="tooltip-series-name">Өөрчлөлт: </span> ${q} дахин ${f}<br/>
                    `
                }
            } else {
                return {
                    html: `<div class="tooltip-header">
                    <span>Төсөв ${arg.argumentText}-р сар:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>`
                }
            }
        } else if (arg.seriesName === 'Гүйцэтгэлийн өөрчлөлт') {
            let r = chartData[(arg.argument * 1 - 1) - 1];
            let q = ((arg.value - (r && r.guitsetgel) > 0 ? arg.value / (r && r.guitsetgel) : (r && r.guitsetgel) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.guitsetgel)) - 100).toFixed(2);
            let d = (arg.value - (r && r.guitsetgel));
            let f = d < 0 ? 'бага' : 'их';
            let r1 = chartData[(arg.argument * 1) - 1];
            let u = ((r1 && r1.todotgoson) - arg.value);
            let u1 = ((arg.value * 100 / (r1 && r1.todotgoson))).toFixed(2);
            if (isFinite(q) && !isNaN(q)) {
                return {
                    html: `<div class="tooltip-header">
                    <span>Гүйцэтгэл ${arg.argumentText}-р сар:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>
                    <hr/>
                    <b><i>Төсвөөс</i></b><br/>
                    <span class="tooltip-series-name">Зөрүү: </span>${numberWithCommas(u / 1000000)} <br/>
                    <span class="tooltip-series-name" style={{marginBottom: 10}}>Xувь: </span>${u1}% <br/>
                    <hr/>
                    <b><i>Өмнөх сараас </b></i><br/>
                    <span class="tooltip-series-name">Зөрүү: </span>${numberWithCommas(d / 1000000)} <br/>
                    <span class="tooltip-series-name">Хувь: </span>${p}% <br/>
                    <span class="tooltip-series-name">Өөрчлөлт: </span>${q} дахин ${f}<br/>`
                }
            } else {
                return {
                    html: `<div class="tooltip-header">
                    <span>Гүйцэтгэл ${arg.argumentText}-р сар:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>
                    <hr/>
                    <b><i>Төсвөөс</i></b><br/>
                    <span class="tooltip-series-name">Зөрүү: </span>${numberWithCommas(u / 1000000)} <br/>
                    <span class="tooltip-series-name" style={{marginBottom: 10}}>Xувь: </span>${u1}% <br/>`
                }
            }
        } else {
            return {
                html: `<div class="tooltip-header">
                    <span>${arg.seriesName} ${arg.argumentText}-р сар:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>
                    <hr/>
                    <b><i>Төсвөөс</i></b><br/>
                    <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas((arg.point.data.todotgoson - arg.value) / 1000000)}<br/>
                    <span class="tooltip-series-name">Хувь: </span> ${((arg.value / 1000000) / (arg.point.data.todotgoson / 1000000) * 100).toFixed(2)}%
                `
            };
        }
    }

    if (chartData?.length === 0 && !loader) {
        return <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                family: "Segoe UI",
            }}
        >
            <EmptyData />
        </div>
    }

    const handleLegend = (e) => {
        if (e.target.isVisible()) {
            e.target.hide();
        } else {
            e.target.show();
        }
    }

    function markerTemplate(item) {
        const color = item.series.isVisible() ? item.marker.fill : '#888';
        return (
            <svg>
                <rect x={0} y={0} width={12} height={12} fill={color}
                    rx={item.text.includes('өөрчлөлт') ? 6 : 0}
                    ry={item.text.includes('өөрчлөлт') ? 6 : 0}></rect>
            </svg>
        );
    }

    return (
        <div id="load5">
            <LoadPanelComponent
                position={{of: '#load5'}}
                visible={loader}
            />
            <div style={{display: 'flex', justifyContent: 'flex-end', height: '3.5em', padding: 0}}>
                <SelectBox items={which_income_date}
                           defaultValue={0}
                           valueExpr={"id"}
                           displayExpr={"name"}
                           onValueChanged={(e) => {
                               setSelectedIncome(e.value)
                           }}
                           placeholder="сонгох"
                           style={{
                               height: "2.5em",
                           }}/>
            </div>
            <Chart
                ref={chartRef}
                dataSource={chartData}
                palette={_.find(budgetPalettes, {'id': 2}).color}
                paletteExtensionMode="alternate"
                onLegendClick={handleLegend}
                onExporting={ExportChart}
            >
                <CommonSeriesSettings
                    argumentField="budget_month"
                    type="bar"
                    barOverlapGroup="orlogoStack"
                    cornerRadius={6}
                >
                    <Label visible={false}/>
                    <Point size={10}/>
                </CommonSeriesSettings>
                <Crosshair enabled={true} label={true}/>
                <ValueAxis>
                    <Label customizeText={customizeValueAxisLabel}/>
                </ValueAxis>
                <Series barPadding={0.2} stack="orlogoStack" valueField="todotgoson" name="Төсөв"/>
                <Series barPadding={0.6} stack="orlogoStack" valueField="guitsetgel" name="Гүйцэтгэл"/>
                <Series valueField="todotgoson" name="Төсвийн өөрчлөлт" visible={false} color="#4F957D" type="spline"
                        dashStyle="solid"/>
                <Series valueField="guitsetgel" name="Гүйцэтгэлийн өөрчлөлт" color="#264B96" type="spline"
                        dashStyle="solid"/>
                <Legend visible={true} verticalAlignment="bottom" horizontalAlignment="center"
                        font={{family: "Segoe UI"}} markerRender={markerTemplate}/>
                <Tooltip zIndex={100000} enabled={true} cornerRadius={6} border={{visible: false}}
                         customizeTooltip={customizeTooltip} font={{color: '#fff'}} color="#555" location="edge">
                </Tooltip>
            </Chart>
            <DataGrid
                ref={dataGridRef}
                visible={false}
                dataSource={chartData}
                onExporting={ExportGrid}
            >
                <Column dataField="budget_month" caption="Сар"/>
                <Column dataField="todotgoson" caption="Төсөв"/>
                <Column dataField="guitsetgel" caption="Гүйцэтгэл"/>
                <Summary>
                    <TotalItem column="todotgoson" summaryType="sum"/>
                    <TotalItem column="guitsetgel" summaryType="sum"/>
                </Summary>
            </DataGrid>
        </div>
    )
})

export default TowloruulehMonthly;
