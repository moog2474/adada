import React, { useState, useEffect, forwardRef, useContext, useRef, useImperativeHandle } from "react";
import BudgetService from "../../../../services/api/budget";
import _ from "lodash";
import notify from "devextreme/ui/notify";
import { numberWithCommas } from "../../../../util";
import DataGrid, { Column, Paging, Summary, TotalItem } from "devextreme-react/data-grid";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import EmptyData from "../../../budget/components/empty";
import { Workbook } from "exceljs"
import { exportDataGrid } from "devextreme/excel_exporter"
import moment from "moment"
import { saveAs } from "file-saver-es";
import { UserContext } from "../../../../hooks/UserContext";
const EhUusverDataGrid = forwardRef((props, ref) => {

  const [chartData, setChartData] = useState([]);
  const [sumVal, setSumVal] = useState(0);
  const [loader, setLoader] = useState(true);
  const { user } = useContext(UserContext)
  const datagridRef = useRef(null)

  const ExportGrid = (e) => {
    const workbook = new Workbook()
    const worksheet = workbook.addWorksheet("Main sheet")
    worksheet.columns = [
      { width: 10 }, { width: 10 }, { width: 50 }, { width: 30 }, { width: 30 }, { width: 30 }
    ];
    exportDataGrid({
      component: datagridRef?.current?.instance,
      worksheet,
      autoFilterEnabled: true,
      keepColumnWidths: false,
      topLeftCell: { row: 6, column: 2 },
      customizeCell: ({ gridCell, excelCell }) => {
        if (gridCell.rowType === 'header') {
          excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF0F4' } };
          excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8, 'bold': true };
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
        value: `${props.year} оны төсвийн эргэн төлөгдөх төлбөр /байгууллагаар/`,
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
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-эргэн төлөгдөх төлбөр байгууллагаар.xlsx");
      });
    });
    datagridRef.current.instance.cancel = true;
  }
  useImperativeHandle(ref, () => ({
    exportXlsx: ExportGrid
  }))
  const loadData = async () => {
    try {
      let r = await BudgetService.getEhUusverDataGrid(props.year, props.chosenValue, props.chosenMinistry ? props.chosenMinistry : "");
      let sum = _.sumBy(r, 'todotgoson');
      setSumVal(sum);
      setChartData(r);
    } catch (e) {
      notify(e.message, "error", 2000);
    } finally {
      setLoader(false)
    }
  }

  useEffect(() => {
    loadData();
  }, [props.year, props.chosenValue, props.chosenMinistry])

  const cellTemp = (cellElement, cellInfo) => {
    return cellElement.append(cellInfo.row.loadIndex + 1);
  }

  const cellFractionColumn = (e) => {
    return `${numberWithCommas(e.value / 1000000)}`
  }

  const calcCellVal = (e) => {
    return ((e.todotgoson * 100) / sumVal).toFixed(2)
  }

  const rowSelectionHandler = (e) => {
    props.callFunc(e.data.name)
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
    if (e.rowType === 'data' && e.column.dataField === 'name') {
      let elem = e.cellElement;
      elem.style.setProperty('cursor', 'pointer', 'important');
      // elem.style.setProperty('color', 'green');
    }
  }

  if (chartData?.length === 0 && !loader) {
    return (<div style={{ display: "flex", justifyContent: "center", alignItems: "center", family: "Segoe UI" }}>
      <EmptyData />
    </div>)
  }
  return (
    <div id="load2">
      <LoadPanelComponent position={{ of: '#load2' }} visible={loader} />
      <DataGrid
        ref={datagridRef}
        onExporting={ExportGrid}
        rowAlternationEnabled={true}
        dataSource={chartData}
        wordWrapEnabled={true}
        noDataText='Дата байхгүй байна.'
        onCellPrepared={onCellPreparedHandler}
        style={{ fontFamily: "Segoe UI", fontWeight: 'semibold' }}
      >
        <Paging defaultPageSize={9} />
        <Column caption="№" allowSorting={false} cellTemplate={cellTemp} alignment="center" width={30} />
        <Column dataField="name" allowSorting={false} caption="Байгууллага" alignment="left" minWidth={120} />
        <Column caption="Төсөв" alignment="center">
          <Column dataField="todotgoson" allowSorting={true} cellRender={cellFractionColumn} defaultSortOrder="desc" alignment="center" caption="Дүн" allowFiltering={false} width={95} />
          <Column caption="Хувь" allowSorting={true} calculateCellValue={calcCellVal} alignment="center" width={60} />
        </Column>
        <Summary>
          <TotalItem
            column="todotgoson"
            summaryType="sum"
            customizeText={(data) => { return `${numberWithCommas(data.value / 1000000)}` }}
          />
        </Summary>
      </DataGrid>
    </div>
  )
})

export default EhUusverDataGrid
