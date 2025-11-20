import React, { useState, useEffect, forwardRef, useImperativeHandle, useContext, useRef } from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../services/api/budget";
import {
    Chart,
    Series,
    CommonSeriesSettings,
    ValueAxis,
    Label,
    Legend,
    Export,
    Tooltip,
    Crosshair, Point, ArgumentAxis, Strip, ScrollBar, ZoomAndPan
} from "devextreme-react/chart";
import { blueColorGradient, budgetPalettes, getStripValues, numberWithCommas, redColorGradient } from "../../../util";
import SelectBox from "devextreme-react/select-box";
import _ from "lodash";
import LoadPanelComponent from "../../../components/LoadPanelComponent";
import EmptyData from "../../budget/components/empty";
import { DataGrid } from "devextreme-react";
import { Column, Summary, TotalItem } from "devextreme-react/data-grid";
import { exportDataGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";
import { getMarkup, exportFromMarkup } from 'devextreme/viz/export';
import { UserContext } from "../../../hooks/UserContext";

const UpdatedBudgetBarChart = forwardRef((props, ref) => {
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid,
        exportChart: ExportChart
    }))
    let palette = ["red", "green", "blue", "yellow", "orange", "cyan"];
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)
    const chartRef = useRef(null)
    const mapperData = [
        { id: 1, valueField: 'e_mend_amount_bat', name: 'Батлагдсан - Эрүүл мэндийн даатгалын сангаас санхүүжих', stack: 'batlagdsan', color: 'red' },
        { id: 2, valueField: 'tosovt_amount_bat', name: 'Батлагдсан - Төсөв байгууллагын үйл ажиллагаанаас', stack: 'batlagdsan', color: 'blue' },
        { id: 3, valueField: 'tosovoos_amount_bat', name: 'Батлагдсан - Улсын төсвөөс санхүүжих', stack: 'batlagdsan', color: 'green' },
        { id: 4, valueField: 'e_mend_amount_guitsetgel', name: 'Гүйцэтгэл - Эрүүл мэндийн даатгалын сангаас санхүүжих', stack: 'guitsetgel', color: 'yellow' },
        { id: 5, valueField: 'tosovt_amount_guitsetgel', name: 'Гүйцэтгэл - Төсөв байгууллагын үйл ажиллагаанаас', stack: 'guitsetgel', color: 'orange' },
        { id: 6, valueField: 'tosovoos_amount_guitsetgel', name: 'Гүйцэтгэл - Улсын төсвөөс санхүүжих', stack: 'guitsetgel', color: 'cyan' },
    ]
    const [chartData, setChartData] = useState([]);
    const [mapper, setMapper] = useState(mapperData);
    const [loader, setLoader] = useState(true);
    const [selector, setSelector] = useState([
        {
            compareText: 'Эрүүл мэндийн даатгалын сангаас санхүүжих',
            ids: [1, 4],
        },
        {
            compareText: 'Улсын төсвөөс санхүүжих',
            ids: [3, 6]
        },
        {
            compareText: 'Төсөв байгууллагын үйл ажиллагаанаас',
            ids: [2, 5]
        },
        {
            compareText: 'Бүгд',
            ids: [1, 2, 3, 4, 5, 6]
        },
    ])

    const loadChartData = async () => {
        try {
            let r = await BudgetService.getTenYearsDataChart(props.currentType);
            // console.log("r and currentType==>", props.currentType,  r)
            const updatedChartData = r.map(row => {
                if (row.guitsetgel > 0 && row.todotgoson > 0) {
                    row.percent = ((row.guitsetgel * 100) / row.todotgoson).toFixed(2);
                } else {
                    row.percent = null; // or a default value like 0
                }
                return row;
            });
            setChartData(updatedChartData);
        } catch (e) {
            notify(e.message, "error", 2000);
        } finally {
            setLoader(false)
        }
    }

    useEffect(() => {
        loadChartData();
    }, [props.currentType]);

    const renderLabel = (e) => {
        return `${e.percentText}`
    }
    const ExportChart = () => {
        const chartMarkup = getMarkup([chartRef.current.instance])
        exportFromMarkup(chartMarkup, {
            height: 600,
            width: 900,
            fileName: `OG-${props.currentType === 1 ? 'Зарлага, гүйцэтгэл' : 'Эргэн төлөгдөх төлбөр, гүйцэтгэл'}`,
            format: 'PNG'
        }, [])
    }

    const ExportGrid = () => {
        const workbook = new Workbook()
        const worksheet = workbook.addWorksheet("Main sheet")
        worksheet.columns = [
            { width: 10 }, { width: 30 }, { width: 30 }, { width: 30 }, { width: 30 }, { width: 30 }, { width: 30 }, { width: 30 }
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
                    excelCell.value = gridCell.value !== null && ![1, 2].includes(excelCell._column._number) ? parseFloat(gridCell.value) : gridCell.value
                    excelCell.numFmt = '#,##0.00';
                    if (![1, 2, 3].includes(excelCell._column._number)) excelCell.alignment = { horizontal: 'right' };
                    if(gridCell.column.dataField === 'percent'){
                        let percent = parseFloat(gridCell.data.percent)
                        if(percent > 100){
                            excelCell.font = {color: {argb: '06d6a0'}, name: 'Segoe UI Semibold', size: 9}
                        } else {
                            excelCell.font = {color: {argb: 'ef476f'}, name: 'Segoe UI Semibold', size: 9}
                        }
                    }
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
                value: `${props.year} оны төсвийн ${props.currentType === 1 ? 'зарлага' : 'эргэн төлөгдөх төлбөр'} /жилээр/`,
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
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `OG-Төсвийн ${props.currentType === 1 ? 'зарлага, гүйцэтгэл жилээр' : 'эргэн төлөгдөх төлбөр, гүйцэтгэл жилээр'}.xlsx`);
            });
        });
        dataGridRef.current.instance.cancel = true;
    }

    const customizeTooltip = (arg) => {
        if (arg.seriesName === 'Төсвийн өөрчлөлт') {
            let r = _.find(chartData, { 'budget_year': (arg.argument * 1 - 1).toString() });
            let q = ((arg.value - (r && r.todotgoson) > 0 ? arg.value / (r && r.todotgoson) : (r && r.todotgoson) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.todotgoson)) - 100).toFixed(2);
            let d = (arg.value - (r && r.todotgoson));
            let f = d < 0 ? 'бага' : 'их';
            if (isFinite(q) && !isNaN(q)) {
                return {
                    html: `<div class="tooltip-header">
            <span>Төсөв ${arg.argumentText} он:</span>
            <span>${numberWithCommas(arg.value / 1000000)} </span>
            </div>
            <hr/>
            <b><i>Өмнөх жилээс</i></b><br/>
            <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(d / 1000000)}<br/> 
            <span class="tooltip-series-name">Хувь:</span> ${p}%<br/> 
            <span class="tooltip-series-name">Өөрчлөлт:</span> ${q} дахин ${f}`,
                }
            } else {
                return {
                    html: `<div class="tooltip-header">
          <span>Төсөв ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)} </span>
          </div>`,
                }
            }
        }
        else if (arg.seriesName === 'Гүйцэтгэлийн өөрчлөлт') {
            let r = _.find(chartData, { 'budget_year': (arg.argument * 1 - 1).toString() });
            let q = ((arg.value - (r && r.guitsetgel) > 0 ? arg.value / (r && r.guitsetgel) : (r && r.guitsetgel) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && r.guitsetgel)) - 100).toFixed(2);
            let d = (arg.value - (r && r.guitsetgel));
            let f = d < 0 ? 'бага' : 'их';
            let r1 = _.find(chartData, { 'budget_year': (arg.argument * 1).toString() });
            let u = ((r1 && r1.todotgoson) - arg.value);
            let u1 = ((arg.value * 100 / (r1 && r1.todotgoson))).toFixed(2);
            if (isFinite(q) && !isNaN(q)) {
                return {
                    html: `<div class="tooltip-header">
                    <span>Гүйцэтгэл ${arg.argumentText} он:</span>
                    <span>${numberWithCommas(arg.value / 1000000)}</span>
                    </div>
                    <hr/>
                    <b><i>Төсвөөс </b></i><br/>
                    <span class="tooltip-series-name">Зөрүү: </span>${numberWithCommas(u / 1000000)} <br/>
                    <span class="tooltip-series-name" style={{marginBottom: 10}}>Xувь: </span>${u1}% <br/>
                    <hr/>
                    <b><i>Өмнөх жилээс </b></i><br/>
                    <span class="tooltip-series-name">Зөрүү: </span>${numberWithCommas(d / 1000000)} <br/>
                    <span class="tooltip-series-name">Хувь: </span>${p}% <br/>
                    <span class="tooltip-series-name">Өөрчлөлт: </span>${q} дахин ${f}<br/>`
                }
            } else {
                return {
                    html: `<div class="tooltip-header">
                    <span>Төсөв ${arg.argumentText} он:</span>
                    <span>${numberWithCommas(arg.value / 1000000)} </span>
                    </div>`
                }
            }
        } else if ( arg.seriesName === 'Урсгал зардал' || arg.seriesName === 'Хөрөнгийн зардал') {
            let r = _.find(chartData, { 'budget_year': (arg.argument * 1 - 1).toString() });
            let q = ((arg.value - (r && arg.seriesName === 'Урсгал зардал' ? r.ursgal_zardal : r.hurungiin_zardal) > 0 ? arg.value / (r && arg.seriesName === 'Урсгал зардал' ? r.ursgal_zardal : r.hurungiin_zardal) : (r && arg.seriesName === 'Урсгал зардал' ? r.ursgal_zardal : r.hurungiin_zardal) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && arg.seriesName === 'Урсгал зардал' ? r.ursgal_zardal : r.hurungiin_zardal)) - 100).toFixed(2);
            let d = (arg.value - (r && arg.seriesName === 'Урсгал зардал' ? r.ursgal_zardal : r.hurungiin_zardal));
            let f = d < 0 ? 'бага' : 'их';
            return {
                html: `<div class="tooltip-header">
        <span>${arg.seriesName === 'Урсгал зардал' ? 'Урсгал зардал' : 'Хөрөнгийн зардал'} он:</span>
        <span>${numberWithCommas(arg.value / 1000000)} </span>
        </div>
        <hr/>
        <b><i>Өмнөх жилээс</i></b><br/>
        <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(d / 1000000)}<br/> 
        <span class="tooltip-series-name">Хувь:</span> ${p}%<br/> 
        <span class="tooltip-series-name">Өөрчлөлт:</span> ${q} дахин ${f}`,
            }
        } else if (arg.seriesName === 'УЗ гүйцэтгэл' || arg.seriesName === 'ХЗ гүйцэтгэл'){
            let r = _.find(chartData, { 'budget_year': (arg.argument * 1 - 1).toString() });
            let q = ((arg.value - (r && arg.seriesName === 'УЗ гүйцэтгэл' ? r.ursgal_zardal_guitsetgel : r.hurungiin_zardal_guitsetgel) > 0 ? arg.value / (r && arg.seriesName === 'УЗ гүйцэтгэл' ? r.ursgal_zardal_guitsetgel : r.hurungiin_zardal_guitsetgel) : (r && arg.seriesName === 'УЗ гүйцэтгэл' ? r.ursgal_zardal_guitsetgel : r.hurungiin_zardal_guitsetgel) / arg.value)).toFixed(2);
            let p = ((arg.value * 100 / (r && arg.seriesName === 'УЗ гүйцэтгэл' ? r.ursgal_zardal_guitsetgel : r.hurungiin_zardal_guitsetgel)) - 100).toFixed(2);
            let d = (arg.value - (r && arg.seriesName === 'УЗ гүйцэтгэл' ? r.ursgal_zardal_guitsetgel : r.hurungiin_zardal_guitsetgel));
            let f = d < 0 ? 'бага' : 'их';
            return {
                html: `<div class="tooltip-header">
        <span>${arg.seriesName === 'УЗ гүйцэтгэл' ? 'УЗ гүйцэтгэл' : 'ХЗ гүйцэтгэл'} он:</span>
        <span>${numberWithCommas(arg.value / 1000000)} </span>
        </div>
        <hr/>
        <b><i>Өмнөх жилээс</i></b><br/>
        <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(d / 1000000)}<br/> 
        <span class="tooltip-series-name">Хувь:</span> ${p}%<br/> 
        <span class="tooltip-series-name">Өөрчлөлт:</span> ${q} дахин ${f}`,
            }
        } else {
            return {
                html: `<div class="tooltip-header">
              <span>${arg.seriesName} ${arg.argumentText} он:</span>
              <span>${numberWithCommas(arg.value / 1000000)}</span>
              </div>
              <hr/>
              <b><i>Төсвөөс</b></i><br/>
              <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas((arg.point.data.todotgoson - arg.value) / 1000000)}<br/>
              <span class="tooltip-series-name">Хувь: </span> ${(arg.percent * 100).toFixed(2)}% 
              `,
            }
        }
    }

    const customizeValueAxisLabel = (e) => {
    let formatter = new Intl.NumberFormat('en-US')
        return `${formatter.format(e.value / 1000000)}М`
    }

    const selectionChangeHandler = (e) => {
        let arr = [];
        e.value.ids.forEach(item => {
            arr.push(_.find(mapperData, { 'id': item }))
        })
        setMapper(arr);
    }

    if (chartData?.length === 0 && !loader) {
        return (<div style={{ display: "flex", justifyContent: "center", alignItems: "center", family: "Segoe UI" }}>
            <EmptyData />
        </div>)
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

    const handleLegend = (e) => {
        if (e.target.isVisible()) {
            e.target.hide();
        } else {
            e.target.show();
        }
    }

    function customizeColor(items) {
        if (props.currentType === 2) {
            if (items.seriesName === 'Гүйцэтгэл') {
                return { color: blueColorGradient[items.index] }
            } else if (items.seriesName === 'Төсөв') {
                return { color: redColorGradient[items.index] }
            } else if (items.seriesName === 'Төсвийн өөрчлөлт') {
                return { color: '#e12c31' }
            }
        }
    }

    return (
        <div style={{ height: '452px' }} id="load2">
            <LoadPanelComponent
                position={{ of: '#load2' }}
                visible={loader}
            />
            {props.currentType === 4 && <SelectBox
                placeholder="Сонгох"
                items={selector}
                displayExpr="compareText"
                onValueChanged={selectionChangeHandler}
            />}
            <Chart
                ref={chartRef}
                onExporting={ExportChart}
                width="100%" dataSource={chartData} onLegendClick={handleLegend}
                customizePoint={customizeColor}
                palette={_.find(budgetPalettes, { 'id': props.currentType === 3 ? 4 : props.currentType }).color}>
                <CommonSeriesSettings
                    argumentField="budget_year"
                    type={props.currentType !== 3 ? 'stackedBar' : 'bar'}
                    barOverlapGroup={props.currentType === 1 ? "" : "zarlagaStack"}
                    cornerRadius={props.currentType === 1 ? 0 : 6}
                >
                    <Label backgroundColor="none" visible={false} customizeText={renderLabel} font={{ family: "Segoe UI" }} />
                    <Point size={10} />
                </CommonSeriesSettings>
                <Crosshair enabled={true} label={true} />
                <ValueAxis valueType="numeric" allowDecimals={false}>
                    <Label format="#" customizeText={customizeValueAxisLabel} />
                </ValueAxis>
                <ArgumentAxis tickInterval={1} argumentType='numeric' visualRange={{ startValue: new Date().getFullYear() - 9, endValue: new Date().getFullYear() + 1}}>
                    <Label format='#' argumentFormat={'format'} />
                    {getStripValues().map((e) => (
                        <Strip startValue={e.startValue} endValue={e.endValue} color="#f5f5f5" />
                    ))}
                </ArgumentAxis>
                <ScrollBar visible={true} width={5} opacity={0.5} />
                <ZoomAndPan argumentAxis="both" />
                {props.currentType === 1 && <Series valueField="ursgal_zardal" name="Урсгал зардал"  stack="tusuv" color="#F93A3A" border={{ color: 'white', width: 1, visible: true }} />}
                {props.currentType === 1 && <Series valueField="hurungiin_zardal" name="Хөрөнгийн зардал" stack="tusuv" color="#f5a2a4" border={{ color: 'white', width: 1, visible: true }}/>}
                {props.currentType === 1 && <Series valueField="ursgal_zardal_guitsetgel" name="УЗ гүйцэтгэл" stack="guitsetgel" color="#1454C2" border={{ color: 'white', width: 1, visible: true }}  />}
                {props.currentType === 1 && <Series valueField="hurungiin_zardal_guitsetgel" name="ХЗ гүйцэтгэл" stack="guitsetgel" color="#4D80DA" border={{ color: 'white', width: 1, visible: true }} />}
                
                {props.currentType === 1 && <Series valueField="todotgoson" name="Төсвийн өөрчлөлт" visible={false} type="spline" color="#e12c31" dashStyle="solid" />}

                {props.currentType === 2 && <Series valueField="amount" name="Төвлөрүүлэх орлого" />}
                {props.currentType === 2 && <Series valueField="amount" name="Өөрчлөлт" type="spline" dashStyle="solid" color="#b83535" />}
                {props.currentType === 4 && mapper.map((item, index) => (<Series key={index} valueField={item.valueField} name={item.name} stack={item.stack} />))}
                {props.currentType === 3 && <Series valueField="todotgoson" name="Төсөв" stack="zarlagaStack" />}
                {props.currentType === 3 && <Series valueField="guitsetgel" name="Гүйцэтгэл" stack="zarlagaStack" barPadding="0.4" />}
                {props.currentType === 3 && <Series valueField="todotgoson" name="Төсвийн өөрчлөлт" type="spline" color="#306ddb" dashStyle="solid" />}
                <Series valueField="guitsetgel" name="Гүйцэтгэлийн өөрчлөлт" type="spline" color="#264b96" dashStyle="solid" />
                <Legend visible={props.currentType === 1 ? true : (props.currentType === 4 ? false : true)} verticalAlignment="bottom" markerRender={markerTemplate} horizontalAlignment="center" font={{ family: "Segoe UI" }} />
                <Tooltip
                    zIndex={100000}
                    enabled={true}
                    customizeTooltip={customizeTooltip}
                    location="edge"
                    font={{ color: '#fff' }} color="#555"
                    cornerRadius={6}
                    border={{ visible: false }}
                />
            </Chart>
            <DataGrid
                ref={dataGridRef}
                visible={false}
                dataSource={chartData}
                onExporting={ExportGrid}
            >
                <Column dataField="budget_year" caption="Он" sortOrder="asc"/>
                {props.currentType === 1 && <Column dataField="ursgal_zardal" caption="Урсгал зардал" />}
                {props.currentType === 1 && <Column dataField="ursgal_zardal_guitsetgel" caption="УЗ гүйцэтгэл" />}
                {props.currentType === 1 && <Column dataField="hurungiin_zardal" caption="Хөрөнгийн зардал" />}
                {props.currentType === 1 && <Column dataField="hurungiin_zardal_guitsetgel" caption="ХЗ гүйцэтгэл" />}
                {props.currentType === 1 && <Column dataField="todotgoson" caption="Нийт төсөв" />}
                {props.currentType === 1 && <Column dataField="guitsetgel" caption="Нийт гүйцэтгэл" />}
                {props.currentType === 1 && <Column dataField="percent" caption="Хувь"/>}
                {props.currentType === 2 && <Column dataField="amount" caption="Төвлөрүүлэх орлого" />}
                {props.currentType === 2 && <Column dataField="amount" caption="Өөрчлөлт" />}
                {props.currentType === 3 && <Column dataField="todotgoson" caption="Төсөв" />}
                {props.currentType === 3 && <Column dataField="guitsetgel" caption="Гүйцэтгэл"  />}
                <Summary>
                {props.currentType === 1 && <TotalItem column="ursgal_zardal" summaryType="sum" />}
                {props.currentType === 1 && <TotalItem column="hurungiin_zardal" summaryType="sum"/>}
                {props.currentType === 1 && <TotalItem column="ursgal_zardal_guitsetgel" summaryType="sum"/>}
                {props.currentType === 1 && <TotalItem column="hurungiin_zardal_guitsetgel" summaryType="sum"/>}
                {props.currentType === 1 && <TotalItem column="todotgoson" summaryType="sum"/>}
                {props.currentType === 1 && <TotalItem column="guitsetgel" summaryType="sum"/>}
                {props.currentType === 2 && <TotalItem column="amount" summaryType="sum" />}
                {props.currentType === 2 && <TotalItem column="amount" summaryType="sum" />}
                {props.currentType === 3 && <TotalItem column="todotgoson" summaryType="sum" />}
                {props.currentType === 3 && <TotalItem column="guitsetgel" summaryType="sum"  />}
                </Summary>
            </DataGrid>
        </div>
    )
})

export default UpdatedBudgetBarChart;
