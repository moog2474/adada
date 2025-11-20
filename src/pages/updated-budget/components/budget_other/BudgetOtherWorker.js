import React, { useState, useEffect, forwardRef, useImperativeHandle, useContext, useRef } from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import DataGrid, { Column, Paging, Summary, TotalItem } from "devextreme-react/data-grid";
import { Workbook } from "exceljs"
import { exportDataGrid } from "devextreme/excel_exporter"
import moment from "moment"
import { saveAs } from "file-saver-es";
import { UserContext } from "../../../../hooks/UserContext";
import PieChart, {
    Legend,
    Series,
    Tooltip,
    Format,
    Label,
    Connector,
    Export,
} from 'devextreme-react/pie-chart';
import {exportFromMarkup, getMarkup} from "devextreme/viz/export";

const BudgetOtherWorker = forwardRef((props, ref) => {
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid,
        exportChart: ExportChart
    }))
    const { year, chosenValue } = props;
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)
    const chartRef = useRef(null);
    const [dataSource, setDataSource] = useState([]);

    const loadData = async () => {
        try {
            let r = await BudgetService.getBudgetOtherWorker(year, chosenValue);
            setDataSource(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadData();
    }, [year, chosenValue])

    const customizeTooltip = (arg) => {
        return {
            text: `${arg.argumentText} - ${arg.valueText} - ${(arg.percent * 100).toFixed(2)}%`,
        };
    }

    const ExportChart = () => {
        const chartMarkup = getMarkup([chartRef.current.instance])
        exportFromMarkup(chartMarkup, {
            height: 600,
            width: 900,
            fileName: 'OG-Ажиллагсдын тоо ангилал',
            format: 'PNG'
        }, [])
    }

    const ExportGrid = () => {
              const workbook = new Workbook()
              const worksheet = workbook.addWorksheet("Main sheet")
              worksheet.columns = [
                  { width: 10 }, { width: 10 }, { width: 30 }, { width: 30 }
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
                          excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8};
                      }
                      if (gridCell.rowType === 'data') {
                          excelCell.alignment = { wrapText: false };
                          excelCell.font = { name: 'Segoe UI', size: 8 };
                          excelCell.numFmt = '#,##0.00';
                          excelCell.value = gridCell.value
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
                      value: `${props.currentYear} оны ажиллагсдын тоо /байгууллагаар/`,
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
                      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-ажиллагсдын тоо /Ангилал/.xlsx");
                  });
              });
              dataGridRef.current.instance.cancel = true;
          }

    const color = ["#91b2eb",  "#7391e9", "#5570e6", "#375fe3", "#2d54e2", "#0f33df", "#0015d7", "#010691"];
    function customizeColor(items) {
        // console.log('items', items)
        switch (items.argument) {
            case 'Үйлчлэх ажилтан':
                return { color: color[0] }
            case 'Гэрээт ажилтан':
                return { color: color[1] }
            case 'Гүйцэтгэх ажилтан':
                return { color: color[2] }
            case 'Удирдах ажилтан':
                return { color: color[3] }
            default: return { color: '#003696' }
        }
    }

    return (
        <div style={{ marginTop: '2em' }}>
            <PieChart
                ref={chartRef}
                id="pie"
                type="doughnut"
                // palette={color}
                customizePoint={customizeColor}
                dataSource={dataSource}
            >
                <Series argumentField="name" valueField={'amount'}>
                    <Label
                        visible={true}
                        format="#,###"
                    >
                        <Connector visible={true} />
                    </Label>
                </Series>
                <Export enabled={false} />
                <Legend
                    margin={0}
                    horizontalAlignment="center"
                    verticalAlignment="bottom"
                />
                <Tooltip
                    zIndex={100000}
                    enabled={true}
                    cornerRadius={6}
                    border={{ visible: false }}
                    customizeTooltip={customizeTooltip}
                    font={{ color: '#fff' }}
                    color="#555"
                    location="edge"
                >
                    <Format type="#,###" />
                </Tooltip>
            </PieChart>
            <DataGrid
                ref={dataGridRef}
                visible={false}
                dataSource={dataSource}
                onExporting={ExportGrid}
            >
                <Column dataField="budget_year" width={100} caption="Жил" />
                <Column dataField="name" caption="Ангилал" />
                <Column dataField="amount" caption="Нийт" />
                <Summary>
                    <TotalItem column="amount" summaryType="sum" />
                </Summary>
            </DataGrid>
        </div>

    )
})

export default BudgetOtherWorker
