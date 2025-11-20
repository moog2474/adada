import React, { useState, useEffect, useContext, forwardRef, useImperativeHandle, useRef } from "react"
import DataGrid, {
  Column,
  FilterRow,
  HeaderFilter,
  Paging,
  Summary,
  TotalItem,
} from "devextreme-react/data-grid"
import notify from "devextreme/ui/notify"
import BudgetService from "../../../services/api/budget"
import _ from "lodash"
import { numberWithCommas } from "../../../util"
import { UserContext } from "../../../hooks/UserContext"
import LoadPanelComponent from "../../../components/LoadPanelComponent"
import EmptyData from "../../budget/components/empty"
import { Workbook } from "exceljs"
import { exportDataGrid } from "devextreme/excel_exporter"
import moment from "moment"
import { saveAs } from "file-saver-es";


const UpdatedBudgetListWithOrgs = forwardRef((props, ref) => {
  const [dataSrc, setDataSrc] = useState([])
  const [sumVal, setSumVal] = useState(0)
  const [loader, setLoader] = useState(true)
  const { user } = useContext(UserContext)
  const dataGridRef = useRef(null)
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
          excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8 };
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
        value: `${props.currentYear} оны төсвийн ${props.currentType === 1 ? 'зарлага' : props.currentType === 2 ? 'орлого' : 'эргэн төлөгдөх төлбөр'} /байгууллагаар, сая₮/`,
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
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `OG-Төсвийн ${props.currentType === 1 ? 'зарлага' : props.currentType === 2 ? 'орлого' : 'эргэн төлөгдөх төлбөр'}.xlsx`);
      });
    });
    dataGridRef.current.instance.cancel = true;
  }
  useImperativeHandle(ref, () => ({
    exportXlsx: ExportGrid
  }))
  const currentColor = () => {
    const type = props.currentType
    switch (type) {
      case 2:
        return "#4F957D"
      case 1:
        return "#FB3938"
      case 3:
        return "#225175"
    }
  }
  const loadYamsData = async () => {
    try {
      let r = await BudgetService.getYamsData(
        props.currentYear,
        props.currentType
      )
      let sum = _.sumBy(r, "amount")
      setSumVal(sum)
      setDataSrc(r)
    } catch (e) {
      notify(e.message, "error", 2000)
    } finally {
      setLoader(false)
    }
  }

  const calcCellVal = (e) => {
    return ((e.amount * 100) / sumVal).toFixed(2)
  }

  const cellTemp = (cellElement, cellInfo) => {
    return cellElement.append(cellInfo.row.loadIndex + 1)
  }

  useEffect(() => {
    loadYamsData()
  }, [props.currentYear, props.currentType])

  const rowPreparedHandler = (e) => {
    if (
      e.data &&
      e.data.start_org_id === user.start_of_ancestry
    ) {
      e.rowElement.style.border = `2px solid ${currentColor()}`
      e.rowElement.style.color = "#000"
      e.rowElement.style.fontWeight = "bolder"
    } /*else if (
      user.start_of_ancestry === 144 &&
      e.data &&
      e.data.name === "Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн сайд"
    ) {
      e.rowElement.style.border = `2px solid ${currentColor()}`
      e.rowElement.style.color = "#000"
      e.rowElement.style.fontWeight = "bolder"
    } */
    else if (e.data && user.organization.name === e.data.name) {
      e.rowElement.style.border = `2px solid ${currentColor()}`
      e.rowElement.style.color = "#000"
      e.rowElement.style.fontWeight = "bolder"
    } else if (e.data && user.organization.name.toUpperCase() === e.data.name) {
      e.rowElement.style.border = `2px solid ${currentColor()}`
      e.rowElement.style.color = "#000"
      e.rowElement.style.fontWeight = "bolder"
    } /*else if (
      user.start_of_ancestry === 642 &&
      e.data &&
      e.data.name === "Нийслэлийн засаг дарга"
    ) {
      e.rowElement.style.border = `2px solid ${currentColor()}`
      e.rowElement.style.color = "#000"
      e.rowElement.style.fontWeight = "bolder"
    }*/
  }
  const onCellPreparedHandler = (e) => {
    if (e.rowType === "header") {
      e.cellElement.wordWrapEnabled = true
      e.cellElement.style.fontFamily = "Segoe UI"
      e.cellElement.style.fontWeight = "bold"
      e.cellElement.style.color = "#15186A"
      e.cellElement.style.backgroundColor = "#EEF0F4"
    }
    if (e.rowType === "data") {
      e.cellElement.style.fontFamily = "Segoe UI"
      e.cellElement.style.fontWeight = "semibold"
      e.cellElement.style.color = "#000000"
    }
  }

  if (dataSrc?.length === 0 && !loader) {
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

  return (
    <div id={`datagrid-${props.currentType}`}>
      <LoadPanelComponent
        position={{ of: `#datagrid-${props.currentType}` }}
        visible={loader}
      />
      <DataGrid
        ref={dataGridRef}
        showBorders={true}
        rowAlternationEnabled={true}
        dataSource={dataSrc}
        onExporting={ExportGrid}
        onRowPrepared={rowPreparedHandler}
        noDataText="Дата байхгүй байна."
        onCellPrepared={onCellPreparedHandler}
        style={{
          fontFamily: "Segoe UI",
          fontWeight: "semibold",
        }}
      >
        <Paging defaultPageSize={9} />
        <FilterRow visible={true} />
        <HeaderFilter visible={true} />
        <Column
          caption="№"
          allowSorting={false}
          cellTemplate={cellTemp}
          alignment="center"
          width={40}
        />
        <Column
          dataField="name"
          allowSorting={false}
          caption="Байгууллага"
          alignment="left"
          minWidth={100}
        />
        <Column caption="Төсөв" alignment="center">
          <Column
            dataField="amount"
            allowSorting={true}
            format="#,##0.00"
            defaultSortOrder="desc"
            alignment="center"
            caption="Дүн"
            allowFiltering={false}
            width={120}
          />
          <Column
            caption="Хувь"
            allowSorting={true}
            calculateCellValue={calcCellVal}
            alignment="center"
            width={65}
          />
        </Column>

        <Summary>
          <TotalItem
            column="amount"
            summaryType="sum"
            customizeText={(data) => {
              return `${numberWithCommas(data.value)}`
            }}
          />
        </Summary>
      </DataGrid>
    </div>
  )
})

export default UpdatedBudgetListWithOrgs
