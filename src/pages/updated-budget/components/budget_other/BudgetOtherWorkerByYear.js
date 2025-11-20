import React, { useState, useEffect, forwardRef, useImperativeHandle, useContext, useRef } from "react"
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import Chart, {
    ArgumentAxis,
    CommonSeriesSettings, Crosshair,
    Label,
    Legend,
    Point,
    Series,
    Strip,
    Tooltip,
    ValueAxis
} from "devextreme-react/chart";
import { getStripValues, numberWithCommas11 } from "../../../../util";
import _ from "lodash";
import { DataGrid } from "devextreme-react";
import { Column, Summary, TotalItem } from "devextreme-react/data-grid";
import { exportDataGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";
import { getMarkup, exportFromMarkup } from 'devextreme/viz/export';
import { UserContext } from "../../../../hooks/UserContext";

const BudgetOtherWorkerByYear = forwardRef((props, ref) => {
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid,
        exportChart: ExportChart
    }))
    const [dataSource, setDataSource] = useState([]);
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)
    const chartRef = useRef(null);

    const loadData = async () => {
        try {
            let r = await BudgetService.getBudgetOtherWorkerByYear(props.chosenValue);
            setDataSource(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }
    const ExportChart = () => {
        const chartMarkup = getMarkup([chartRef.current.instance])
        exportFromMarkup(chartMarkup, {
            height: 600,
            width: 900,
            fileName: 'OG-Ажиллагсдын ангиллын тоо жилээр',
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
            topLeftCell: { row: 6, column: 3 },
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
                value: `${props.year} оны ажиллагсдын ангиллын тоо /жилээр/`,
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
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-ажиллагсдын ангиллын тоо жилээр.xlsx");
            });
        });
        dataGridRef.current.instance.cancel = true;
    }


    useEffect(() => {
        loadData();
    }, [props.chosenValue])

    const customizeTooltip = (arg) => {
        let r = _.find(dataSource, { 'budget_year': arg.argument * 1 - 1 });
        if (r) {
            let q = 0;
            let p = 0;
            let d = 0;
            let f = '';

            switch (arg.seriesName) {
                case "Үйлчлэх ажилтны тоо":
                    d = arg.value - r.uilchleh;
                    p = ((arg.value * 100 / r.uilchleh) - 100).toFixed(2);
                    q = ((arg.value - r.uilchleh > 0 ? arg.value / r.uilchleh : r.uilchleh / arg.value)).toFixed(2);
                    break;
                case "Гэрээт ажилтны тоо":
                    d = arg.value - r.gereet;
                    p = ((arg.value * 100 / r.gereet) - 100).toFixed(2);
                    q = ((arg.value - r.gereet > 0 ? arg.value / r.gereet : r.gereet / arg.value)).toFixed(2);
                    break;
                case "Гүйцэтгэх ажилтны тоо":
                    d = arg.value - r.guitsetgeh;
                    p = ((arg.value * 100 / r.guitsetgeh) - 100).toFixed(2);
                    q = ((arg.value - r.guitsetgeh > 0 ? arg.value / r.guitsetgeh : r.guitsetgeh / arg.value)).toFixed(2);
                    break;
                case "Удирдах ажилтны тоо":
                    d = arg.value - r.udirdah;
                    p = ((arg.value * 100 / r.udirdah) - 100).toFixed(2);
                    q = ((arg.value - r.udirdah > 0 ? arg.value / r.udirdah : r.udirdah / arg.value)).toFixed(2);
                    break;
                default: break;
            }

            f = d < 0 ? 'бага' : 'их';

            return {
                html: `<div class="tooltip-header">
                    <span>${arg.seriesName} ${arg.argumentText} он:</span>
                    <span>${numberWithCommas11(arg.value)} </span>
                    </div>
                    <hr/>
                    <span class="tooltip-series-name">Нийт ажилтны эзлэх хувь:</span> ${arg.percentText}<br/>
                    <b><i>Өмнөх жилээс</i></b><br/>
                    <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas11(d)}<br/> 
                    <span class="tooltip-series-name">Хувь:</span> ${p}%<br/> 
                    <span class="tooltip-series-name">Өөрчлөлт:</span> ${q} дахин ${f}`
            }
        } else {
            return {
                html: `<div class="tooltip-header">
                    <span>${arg.seriesName} ${arg.argumentText} он:</span>
                    <span>${numberWithCommas11(arg.value)} </span>
                    </div>`
            }
        }
    }

    const customizeValueAxisLabel = (e) => {
        return (e.value * 1).toLocaleString()
    }

    const handleLegend = (e) => {
        if (e.target.isVisible()) {
            e.target.hide();
        } else {
            e.target.show();
        }
    }

    function handleMarker(item) {
        const color = item.series.isVisible() ? '#003696' : '#888';
        return (
            <svg>
                <rect x={0} y={0} width={12} height={12} fill={color}
                    rx={item.text.includes('өөрчлөлт') ? 6 : 0}
                    ry={item.text.includes('өөрчлөлт') ? 6 : 0}></rect>
            </svg>
        );
    }

    const color = ["#91b2eb",  "#7391e9", "#5570e6", "#375fe3", "#2d54e2", "#0f33df", "#0015d7", "#010691"];
    // function customizeColor(items) {
    //     console.log('items', items)
    //     switch (items.seriesName) {
    //         case 'Үйлчлэх ажилтан':
    //             return { color: color[items.index] }
    //         case 'Гүйцэтгэх ажилтан':
    //             return { color: color[items.index] }
    //         case 'Удирдах ажилтан':
    //             return { color: color[items.index] }
    //         default: return { color: '#003696' }
    //     }
    // }



    return (
        <div style={{ marginTop: '2rem' }}>
            <Chart
                ref={chartRef}
                onExporting={ExportChart}
                dataSource={dataSource}
                onLegendClick={handleLegend}
                // customizePoint={customizeColor}
                palette={color}
            >
                <CommonSeriesSettings
                    argumentField="budget_year"
                    type="stackedbar"
                    minBarSize={10}
                >
                    <Label visible={false} />
                </CommonSeriesSettings>
                <Crosshair enabled={true} label={true} />
                <Series valueField="uilchleh" name="Үйлчлэх ажилтан" barPadding={0.2} />
                <Series valueField="gereet" name="Гэрээт ажилтан" barPadding={0.2} />
                <Series valueField="guitsetgeh" name="Гүйцэтгэх ажилтан" barPadding={0.2} />
                <Series valueField="udirdah" name="Удирдах ажилтан" barPadding={0.2} />
                <Series valueField="total" name="Ажиллагсдын өөрчлөлт" type="spline" dashStyle="dash" color="#003696">
                    <Point size={10} color="#003696" />
                </Series>
                <ArgumentAxis tickInterval={1} argumentType='numeric' visualRange={{ endValue: new Date().getFullYear() }} >
                    {getStripValues().map((e) => (
                        <Strip startValue={e.startValue} endValue={e.endValue} color="#f5f5f5" />
                    ))}
                    <Label format='#' argumentFormat='format' />
                </ArgumentAxis>
                <ValueAxis>
                    <Label customizeText={customizeValueAxisLabel} />
                </ValueAxis>
                <Legend visible="true" verticalAlignment="bottom" horizontalAlignment="center" font={{ family: "Segoe UI" }} />
                {/*<Legend visible="true" verticalAlignment="bottom" horizontalAlignment="center" font={{ family: "Segoe UI" }} markerRender={handleMarker} />*/}
                <Tooltip
                    zIndex={100000} enabled={true} cornerRadius={6} border={{ visible: false }}
                    customizeTooltip={customizeTooltip} font={{ color: '#fff' }} color="#555" location="edge">
                </Tooltip>
            </Chart>
            <DataGrid
                ref={dataGridRef}
                visible={false}
                dataSource={dataSource}
                onExporting={ExportGrid}
            >
                <Column dataField="budget_year" caption="Жил" />
                <Column dataField="uilchleh" caption="Үйлчилэх ажилтан" />
                <Column dataField="gereet" caption="Гэрээт ажилтан" />
                <Column dataField="guitsetgeh" caption="Гүйцэтгэх ажилтан" />
                <Column dataField="udirdah" caption="Удирдах ажилтан" />
                <Column dataField="total" caption="Нийт" />
                <Summary>
                    <TotalItem column="total" summaryType="sum" />
                </Summary>
            </DataGrid>
        </div>
    )
})

export default BudgetOtherWorkerByYear
