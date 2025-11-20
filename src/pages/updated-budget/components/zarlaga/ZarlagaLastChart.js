import React, { useState, useEffect, forwardRef, useImperativeHandle, useContext, useRef } from "react"
import notify from "devextreme/ui/notify"
import BudgetService from "../../../../services/api/budget"
import _ from "lodash"
import { budgetPalettes, blueColorGradient, numberWithCommas, redColorGradient, getStripValues } from "../../../../util"
import Chart, {
  ArgumentAxis,
  Border,
  CommonSeriesSettings,
  Crosshair,
  Grid,
  Label,
  Legend,
  LoadingIndicator,
  Point,
  ScrollBar,
  Series,
  Strip,
  Tooltip,
  ValueAxis,
  ZoomAndPan,
} from "devextreme-react/chart"
import LoadPanelComponent from "../../../budget/components/loadPanel"
import EmptyData from "../../../budget/components/empty"
import { DataGrid } from "devextreme-react";
import { Column, Summary, TotalItem } from "devextreme-react/data-grid";
import { UserContext } from "../../../../hooks/UserContext";
import { exportDataGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";
import { getMarkup, exportFromMarkup } from 'devextreme/viz/export';

const ZarlagaLastChart = forwardRef((props, ref) => {
 
  const [chartData, setChartData] = useState([])
  const [todotgolData, setTodotgolData] = useState([])
  const [loader, setLoader] = useState(true)
  const [defaultChart, setDefaultChart] = useState(true)
  const { user } = useContext(UserContext)
  const dataGridRef = useRef(null)
  const chartRef = useRef(null)
  
  const ExportChart = () => {
    const chartMarkup = getMarkup([chartRef.current.instance])
    exportFromMarkup(chartMarkup, {
      height: 600,
      width: 900,
      fileName: 'OG-Орлого_гүйцэтгэл',
      format: 'PNG'
    }, [])
  }

  const ExportGrid = () => {
    const workbook = new Workbook()
    const worksheet = workbook.addWorksheet("Main sheet")
    worksheet.columns = [
      { width: 10 }, { width: 30 }, { width: 30 }, { width: 30 },{ width: 30 },{ width: 30 },{ width: 30 },{ width: 30 }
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
        value: `${props.year} оны төсвийн зарлага /жилээр/`,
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
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), "OG-Төсөв_гүйцэтгэл_жилээр.xlsx");
      });
    });
    dataGridRef.current.instance.cancel = true;
  }
  useImperativeHandle(ref, () => ({
    exportXlsx: ExportGrid,
    exportChart: ExportChart
  }))
  const loadData = async () => {
    try {
      let r = await BudgetService.getExpenseLastService(props.filterOrgText, props.orgId)
      /*let array = _.sortBy(r, (e) => {
        return e.budget_year
      })*/
        const updatedChartData = r.map(row => {
          if (row.guitsetgel > 0 && row.tusuv > 0) {
              row.percent = ((row.guitsetgel * 100) / row.tusuv).toFixed(2);
          } else {
              row.percent = null;
          }
          return row;
      });
      setChartData(updatedChartData);
    } catch (e) {
      notify(e.message, "error", 2000)
    } finally {
      setLoader(false)
    }
  }

  const loadData1 = async () => {
    try {
      let r = await BudgetService.getExpenseByTodotgol(props.filterOrgText, props.orgId)
      let array = _.sortBy(r, (e) => {
        return e.budget_year
      })
      setTodotgolData(array)
    } catch (e) {
      notify(e.message, "error", 2000)
    } finally {
      setLoader(false)
    }
  }

  useEffect(() => {
    loadData()
    loadData1()
  }, [props.filterOrgText, defaultChart, props.orgId])

  const customizeTooltip = (arg) => {
    if (arg.seriesName === "Төсвийн өөрчлөлт") {
      let r = _.find(chartData, {
        budget_year: (arg.argument * 1 - 1).toString(),
      })
      let q = (
        arg.value - (r && r.tusuv) > 0
          ? arg.value / (r && r.tusuv)
          : (r && r.tusuv) / arg.value
      ).toFixed(2)
      let p = ((arg.value * 100) / (r && r.tusuv) - 100).toFixed(2)
      let d = arg.value - (r && r.tusuv)
      let f = d < 0 ? "бага" : "их"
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
    } else if (arg.seriesName === "Гүйцэтгэлийн өөрчлөлт") {
      let r = _.find(chartData, {
        budget_year: (arg.argument * 1 - 1).toString(),
      })
      let q = (
        arg.value - (r && r.guitsetgel) > 0
          ? arg.value / (r && r.guitsetgel)
          : (r && r.guitsetgel) / arg.value
      ).toFixed(2)
      let p = ((arg.value * 100) / (r && r.guitsetgel) - 100).toFixed(2)
      let d = arg.value - (r && r.guitsetgel)
      let f = d < 0 ? "бага" : "их"
      let r1 = _.find(chartData, { budget_year: (arg.argument * 1).toString() })
      let u = (r1 && r1.tusuv) - arg.value
      let u1 = ((arg.value * 100) / (r1 && r1.tusuv)).toFixed(2)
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
          <span class="tooltip-series-name">Өөрчлөлт: </span>${q} дахин ${f}<br/> `,
        }
      } else {
        return {
          html: `<div class="tooltip-header">
          <span>Төсөв ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)} </span>
          </div>`,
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
        <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas((arg.point.data.tusuv - arg.value) / 1000000)}<br/>
        <span class="tooltip-series-name">Хувь: </span> ${(arg.percent * 100).toFixed(2)}% 
        `,
      }
    }
  }

  const customizeTooltipTodotgol = (arg) => {
    if (arg.seriesName === "Батлагдсан") {
      let r = _.find(todotgolData, {
        budget_year: (arg.argument * 1 - 1).toString(),
      })
      if (r && r.batlagdsan) {
        let q = (
          arg.value - (r && r.batlagdsan)
            ? arg.value / (r && r.batlagdsan)
            : (r && r.batlagdsan) / arg.value
        ).toFixed(2)
        let p = ((arg.value * 100) / (r && r.batlagdsan) - 100).toFixed(2)
        let d = arg.value - (r && r.batlagdsan)
        let f = d < 0 ? "бага" : "их"
        if (isFinite(q) && !isNaN(q)) {
          return {
            html: `<div class="tooltip-header">
              <span>${arg.seriesName} ${arg.argumentText} он:</span>
              <span>${numberWithCommas(arg.value / 1000000)}</span>
              </div>
              <hr/>
              <b><i>Өмнөх жилээс</b></i><br/>
              <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(d / 1000000)}<br/> 
              <span class="tooltip-series-name">Хувь:</span> ${p}%<br/>
              <span class="tooltip-series-name">Өөрчлөлт:</span> ${q} дахин ${f}`,
          }
        }
      } else {
        return {
          html: `<div class="tooltip-header">
          <span>${arg.seriesName} ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)}</span>
          </div>`
        }
      }
    } else if (arg.seriesName === "Тодотгол") {
      if (arg.point.data.batlagdsan) {
        let a = arg.value - arg.point.data.batlagdsan
        let p = arg.point.data.batlagdsan ? ((arg.value * 100) / (arg.point.data.batlagdsan) - 100).toFixed(2) + `%` : '--'
        return {
          html: `<div class="tooltip-header">
          <span>${arg.seriesName} ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)}</span>
          </div>
          <hr/>
          <b><i>Батлагдсан төсвөөс </b></i><br/>
          <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(a / 1000000)}<br/>
          <span class="tooltip-series-name">Хувь:</span> ${p}`
        }
      } else {
        return {
          html: `<div class="tooltip-header">
          <span>${arg.seriesName} ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)}</span>
          </div>`
        }
      }
    } else if (arg.seriesName === "Тодотгол-2") {
      if (arg.point.data.todotgoson1) {
        let a = arg.value - arg.point.data.todotgoson1
        let p = arg.point.data.todotgoson1 ? ((arg.value * 100) / (arg.point.data.todotgoson1) - 100).toFixed(2) + `%` : '--'
        return {
          html: `<div class="tooltip-header">
          <span>${arg.seriesName} ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)}</span>
          </div>
          <hr/>
          <b><i>Тодотголоос </b></i><br/>
          <span class="tooltip-series-name">Зөрүү:</span> ${numberWithCommas(a / 1000000)}<br/>
          <span class="tooltip-series-name">Хувь:</span> ${p}`
        }
      } else {
        return {
          html: `<div class="tooltip-header">
          <span>${arg.seriesName} ${arg.argumentText} он:</span>
          <span>${numberWithCommas(arg.value / 1000000)}</span>
          </div>`
        }
      }
    }
  }
  
  const customizeValueAxisLabel = (e) => {
    let formatter = new Intl.NumberFormat('en-US')
    return `${formatter.format(e.value / 1000000)}М`
  }


  if (chartData.length === 0 && !loader) {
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

  function markerTemplateTodotgol(item) {
    const color = item.series.isVisible() ? item.marker.fill : '#888';
    return (
      <svg>
        <rect x={0} y={0} width={12} height={12} fill={color} rx={6} ry={6}></rect>
      </svg>
    );
  }

  function customizeColor(items) {
    if (items.seriesName === 'Гүйцэтгэл') {
      return { color: blueColorGradient[items.index] }
    } else if (items.seriesName === 'Урсгал зардал') {
      return { color: redColorGradient[items.index] }
    }
  }

  return (
    <div id="load11">
      <LoadPanelComponent position={{ of: "#load11" }} visible={loader} />
      <div style={{ display: 'flex', gap: '3rem', backgroundColor: '#EEF0F4', padding: 7, marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: 5 }}>
          <input type="radio" id="guitsetgel" name="guitsetgel"
            checked={defaultChart} onChange={() => setDefaultChart(true)}
          />
          <label for="guitsetgel" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Бүрдлээр</label>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <input type="radio" id="tusviin_todotgol" name="tusviin_todotgol"
            checked={!defaultChart} onChange={() => setDefaultChart(false)}
          />
          <label for="tusviin_todotgol" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Төсвөөр</label>
        </div>
      </div>
      {defaultChart ?
        <div>
          <Chart
            ref={chartRef}
            dataSource={chartData}
            onLegendClick={handleLegend}
            customizePoint={customizeColor}
            onExporting={ExportChart}
          >
            <LoadingIndicator enabled={true} />
            <Crosshair enabled={true} label={true} />
            <ValueAxis valueType="numeric" allowDecimals={false}>
              <Label format='#' customizeText={customizeValueAxisLabel} />
            </ValueAxis>
            <ArgumentAxis tickInterval={1} argumentType='numeric' visualRange={{ startValue: new Date().getFullYear() - 9, endValue: new Date().getFullYear() + 1 }}>
              {getStripValues().map((e) => (
                <Strip startValue={e.startValue} endValue={e.endValue} color="#f5f5f5" />
              ))}
              <Label format='#' argumentFormat='format' />
            </ArgumentAxis>
            <ScrollBar visible={true} width={5} opacity={0.5} />
            <ZoomAndPan argumentAxis="both" />
            <CommonSeriesSettings
              type="stackedbar"
              argumentField="budget_year" >
              <Label visible={false} />
            </CommonSeriesSettings>

            <Series stack="tusuv" argumentField="budget_year" valueField="ursgal_zardal" name="Урсгал зардал" color="#F93A3A" border={{ color: 'white', width: 1, visible: true }} />
            <Series stack="tusuv" argumentField="budget_year" valueField="hurungiin_zardal" name="Хөрөнгийн зардал" color="#f5a2a4" border={{ color: 'white', width: 1, visible: true }} />
            <Series stack="guitsetgel" argumentField="budget_year" valueField="ursgal_zardal_guitsetgel" name="УЗ гүйцэтгэл" color="#1454C2" border={{ color: 'white', width: 1, visible: true }} />
            <Series stack="guitsetgel" argumentField="budget_year" valueField="hurungiin_zardal_guitsetgel" name="ХЗ гүйцэтгэл" color="#4D80DA" border={{ color: 'white', width: 1, visible: true }} />
           
            <Series valueField="tusuv" name="Төсвийн өөрчлөлт"  argumentField="budget_year" color="#e12c31" type="spline" dashStyle="solid" visible={false}>
              <Point size={10} />
            </Series>
            <Series valueField="guitsetgel" name="Гүйцэтгэлийн өөрчлөлт"  argumentField="budget_year" color="#003696" type="spline" dashStyle="solid">
              <Point size={10} />
            </Series>
            <Legend
              visible={true}
              verticalAlignment="bottom"
              horizontalAlignment="center"
              font={{ family: "Segoe UI" }}
              markerRender={markerTemplate}
            />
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
            <Column dataField="budget_year" caption="Жил" />
            <Column dataField="ursgal_zardal" caption="Урсгал зардал" />
            <Column dataField="ursgal_zardal_guitsetgel" caption="УЗ гүйцэтгэл" />
            <Column dataField="hurungiin_zardal" caption="Хөрөнгийн зардал" />
            <Column dataField="hurungiin_zardal_guitsetgel" caption="ХЗ гүйцэтгэл" />
            <Column dataField="tusuv" caption="Нийт төсөв" />
            <Column dataField="guitsetgel" caption="Нийт гүйцэтгэл" />
            <Column dataField="percent" caption="Хувь" />
            <Summary>
              <TotalItem column="ursgal_zardal" summaryType="sum" />
              <TotalItem column="hurungiin_zardal" summaryType="sum" />
              <TotalItem column="ursgal_zardal_guitsetgel" summaryType="sum" />
              <TotalItem column="hurungiin_zardal_guitsetgel" summaryType="sum" />
              <TotalItem column="tusuv" summaryType="sum" />
              <TotalItem column="guitsetgel" summaryType="sum" />
            </Summary>
          </DataGrid>
        </div>
        :
        <div>

          <Chart
            ref={chartRef}
            onExporting={ExportChart}
            dataSource={todotgolData}
            onLegendClick={handleLegend}
          >
            <LoadingIndicator enabled={true} />
            <Crosshair enabled={true} label={true} />
            <ValueAxis valueType="numeric" allowDecimals={false}>
              <Label format='#' customizeText={customizeValueAxisLabel} />
            </ValueAxis>
            <ArgumentAxis tickInterval={1} argumentType='numeric' visualRange={{ startValue: new Date().getFullYear() - 9, endValue: new Date().getFullYear() }} >
              {getStripValues().map((e) => (
                <Strip startValue={e.startValue} endValue={e.endValue} color="#f5f5f5" />
              ))}
              <Label format='#' argumentFormat='format' />
            </ArgumentAxis>
            <ScrollBar visible={true} width={5} opacity={0.5} />
            <ZoomAndPan argumentAxis="both" />
            <CommonSeriesSettings
              argumentField="budget_year"
              ignoreEmptyPoints={true}
              type="spline"
            >
              <Point size={8} visible={true} />
              <Border visible={false} />
            </CommonSeriesSettings>
            <Series valueField="batlagdsan" name="Батлагдсан" color="#1976d2" />
            <Series valueField="todotgoson1" name="Тодотгол" color='#f78223' />
            <Series valueField="todotgoson2" name="Тодотгол-2" color='#F93A3A' />
            <Legend
              visible={true}
              verticalAlignment="bottom"
              horizontalAlignment="center"
              font={{ family: "Segoe UI" }}
              markerRender={markerTemplateTodotgol}
            />
            <Tooltip
              zIndex={100000}
              enabled={true}
              customizeTooltip={customizeTooltipTodotgol}
              location="edge"
              font={{ color: '#fff' }} color="#555"
              cornerRadius={6}
              border={{ visible: false }}
            />
          </Chart>
          <DataGrid
            ref={dataGridRef}
            visible={false}
            dataSource={todotgolData}
            onExporting={ExportGrid}
          >
            <Column dataField="budget_year" caption="Жил" />
            <Column dataField="batlagdsan" caption="Батлагдсан" />
            <Column dataField="todotgoson1" caption="Тодотгол1" />
            <Column dataField="todotgoson2" caption="Тодотгол2" />
            <Summary>
              <TotalItem column="batlagdsan" summaryType="sum" />
              <TotalItem column="todotgoson1" summaryType="sum" />
              <TotalItem column="todotgoson2" summaryType="sum" />
            </Summary>
          </DataGrid>
        </div>
      }
    </div>
  )
})

export default ZarlagaLastChart
