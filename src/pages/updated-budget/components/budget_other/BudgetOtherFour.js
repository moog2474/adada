import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef, useContext } from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import DataGrid, { Column, Paging, Summary, TotalItem } from "devextreme-react/data-grid";
import { Workbook } from "exceljs"
import { exportDataGrid } from "devextreme/excel_exporter"
import moment from "moment"
import { saveAs } from "file-saver-es";
import { UserContext } from "../../../../hooks/UserContext";

const BudgetOtherFour = forwardRef((props, ref) => {
    useImperativeHandle(ref, () => ({
        exportXlsx: ExportGrid
    }))
    const [dataSource, setDataSource] = useState([]);
    const { year, chosenValue } = props;
    const { user } = useContext(UserContext)
    const dataGridRef = useRef(null)

    const loadData = async () => {
        try {
            let r = await BudgetService.getBudgetOtherFour(year, chosenValue);
            setDataSource(r);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadData();
    }, [year, chosenValue])

    const cellTemp = (cellElement, cellInfo) => {
        return cellElement.append(cellInfo.row.loadIndex + 1);
    }

    const customRender = (e) => {
        return e.value.toLocaleString();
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
                          value: `${props.currentYear} оны нийт тэтгэвэрт гарагчдын тоо /байгууллагаар/`,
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
                          saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-нийт тэтгэвэрт гарагчдын тоо /байгууллагаар/.xlsx");
                      });
                  });
                  dataGridRef.current.instance.cancel = true;
              }
    const onCellPreparedHandler = (e) => {
        if (e.rowType === 'header') {
            e.cellElement.wordWrapEnabled = true;
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontWeight = 'bold'
            e.cellElement.style.color = "#15186A"
            e.cellElement.style.backgroundColor = "#EEF0F4"
            //e.cellElement.style.backgroundImage = `linear-gradient(to right, ${paletteZarlaga[1]}, ${paletteZarlaga[0]})`
        }
        if (e.rowType === 'data') {
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontWeight = 'semibold'
            e.cellElement.style.color = "#000000"
        }
    }
    return (
        <DataGrid
            ref={dataGridRef}
            onExporting={ExportGrid}
            rowAlternationEnabled={true}
            dataSource={dataSource}
            noDataText='Дата байхгүй байна.'
            onCellPrepared={onCellPreparedHandler}
        >
            <Paging defaultPageSize={10} />
            <Column caption="№" allowSorting={false} cellTemplate={cellTemp} alignment="center" width={40} />
            <Column caption="Байгууллага" dataField="name" />
            <Column caption="Тоо" dataField="amount" cellRender={customRender} defaultSortOrder="desc" width={100} />
            <Summary>
                <TotalItem
                    column="amount"
                    summaryType="sum"
                    customizeText={(data) => { return `${data.value.toLocaleString()}` }}
                />
            </Summary>
        </DataGrid>
    )
})

export default BudgetOtherFour;
