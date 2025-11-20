import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle, useContext } from "react";
import _ from "lodash";
import BudgetService from "../../../../services/api/budget";
import { budgetPalettes, numberWithCommas } from "../../../../util";
import notify from "devextreme/ui/notify";
import { Export } from "devextreme-react/pivot-grid";
import PieChart from "devextreme-react/pie-chart";
import { Label, Legend, Series, Tooltip, Connector } from "devextreme-react/chart";
import SelectBox from "devextreme-react/select-box";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import EmptyData from "../../../budget/components/empty";
import { DataGrid } from "devextreme-react";
import { Column, Summary, TotalItem } from "devextreme-react/data-grid";
import { exportDataGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";
import { getMarkup, exportFromMarkup } from 'devextreme/viz/export';
import { UserContext } from "../../../../hooks/UserContext";

const selectionist = [
    { id: 1, text: '1-р түвшин', value: 'econ_category_name_1' },
    { id: 2, text: '2-р түвшин', value: 'econ_category_name_2' },
    { id: 3, text: '3-р түвшин', value: 'econ_category_name_3' },
    { id: 4, text: '4-р түвшин', value: 'econ_category_name' },
]

const OrlogoPivotGird = forwardRef((props, ref) => {
    const [neverChangingData, setNeverChangingData] = useState([]);
    const [doughnutData, setDoughnutData] = useState([])
    const [selector, setSelector] = useState(2);
    const [loader, setLoader] = useState(true);
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)
    const chartRef = useRef(null)
    
    const ExportChart = () => {
        const chartMarkup = getMarkup([chartRef.current.instance])
        exportFromMarkup(chartMarkup, {
            height: 600,
            width: 900,
            fileName: 'OG-Эх үүсвэр ЭЗА',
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
                value: `${props.year} оны төсвийн зардлын эх үүсвэрийн бүрдэл /ЭЗА/`,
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
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-Эх үүсвэр бүрдэл ЭЗА.xlsx");
            });
        });
        dataGridRef.current.instance.cancel = true;
    }
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid,
        exportChart: ExportChart
    }))
    const loadPivotData = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.getOrlogoPivotData(props.year, props.filterOrgText, props.orlogoType, props.orgId);
            setNeverChangingData(r);
            let pp = _(r).groupBy('econ_category_name_2')
                .map((row, key) => {
                    return {
                        name: key,
                        amount: _.sumBy(row, 'amount')
                    }
                }).value()
            setDoughnutData(pp);
        } catch (e) {
            notify(e.message, "error", 2000);
        } finally {
            setLoader(false)
        }
    }
    
    useEffect(() => {
        loadPivotData();
    }, [props.year, props.filterOrgText, props.orlogoType, props.orgId])

    const cstmText = (e) => {
        return `<span style="color: #f7f7fa">${numberWithCommas(e.value / 1000000)}<br/>${(e.percent * 100).toFixed(2)}%</span>`
    }

    const customizeTooltip = (arg) => {
        return {
            html: `<span class="tooltip-series-name">${arg.argumentText}: </span> ${numberWithCommas(arg.value / 1000000)} /${(arg.percent * 100).toFixed(2)}%/`
        };
    }

    const eventHandler = (e) => {
        let r = _(neverChangingData).groupBy(_.find(selectionist, { id: e.value }).value)
            .map((row, key) => {
                return {
                    name: key,
                    amount: _.sumBy(row, 'amount')
                }
            }).value()
        setDoughnutData(r);
    }

    if (doughnutData?.length === 0 && !loader) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    family: "Segoe UI",
                }}
            >
                <EmptyData />
            </div>
        )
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
        <div id="load5">
            <LoadPanelComponent position={{ of: '#load5' }} visible={loader} />
            <div style={{ position: 'absolute', top: props.firstChartVisible === undefined ? 40 : 0, right: 10 }}>
                <SelectBox
                    items={selectionist}
                    valueExpr="id"
                    width={'10rem'}
                    label={'ЭЗА'}
                    displayExpr="text"
                    onValueChanged={eventHandler}
                    defaultValue={selector}
                />
            </div>
            <PieChart
                ref={chartRef}
                onExporting={ExportChart}
                type="doughnut"
                dataSource={doughnutData}
                resolveLabelOverlapping="hide"
                palette={_.find(budgetPalettes, { 'id': 4.1 }).color}
                onPointClick={() => props.pivotHandler()}
                centerRender={centerRender}
                onLegendClick={({ points }) => points[0].isVisible() ? points[0].hide() : points[0].show()}
            >
                <Series argumentField="name" valueField="amount">
                    <Label
                        visible={true}
                        position="columns"
                        customizeText={cstmText}>
                        <Connector visible={true} width={0.5} />
                    </Label>
                </Series>
                <Legend
                    orientation="horizontal"
                    itemTextPosition="right"
                    horizontalAlignment="center"
                    verticalAlignment="bottom"
                    columnCount={4} />
                <Tooltip zIndex={10000}
                    enabled={true}
                    customizeTooltip={customizeTooltip}
                    font={{ color: '#fff' }} color="#555"
                    cornerRadius={6}
                    border={{ visible: false }}
                    location="edge"
                >
                </Tooltip>
            </PieChart>
            <DataGrid
                ref={dataGridRef}
                visible={false}
                dataSource={doughnutData}
                onExporting={ExportGrid}
            >
                <Column dataField="amount" caption="Төсөв" customizeText={(e) => { return numberWithCommas(e.value) }} />
                <Column dataField="name" caption="Ангилал" />
                <Summary>
                    <TotalItem column="amount" summaryType="sum" />
                </Summary>
            </DataGrid>
        </div>
    )
})

export default OrlogoPivotGird;
