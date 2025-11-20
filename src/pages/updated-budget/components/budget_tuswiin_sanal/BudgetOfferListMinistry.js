import React ,{useState,useEffect,useCallback,useRef} from "react"
import ProposalService from "../../../../services/api/proposal"
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source"
import {useContext} from "react"
import {UserContext} from "../../../../hooks/UserContext"
import PivotGrid, {Export,FieldChooser} from 'devextreme-react/pivot-grid';
import {saveAs} from "file-saver-es";
import {Workbook} from "exceljs";
import {Button} from "devextreme-react/button";
import {CgArrowsExpandRight, CgCompressRight, CgMaximize, CgMinimize} from "react-icons/cg";
import {exportPivotGrid} from "devextreme/excel_exporter";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import { formatDate } from "../../../../util"
import moment from "moment"

const BudgetOfferListMinistry = (props) => {
  const [loader, setLoader] = useState(false)
  const {user} = useContext(UserContext)
  const [dataSource, setDataSource] = useState([])
  const [groupValues, setGroupValues] = useState([])
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  let _pivotGrid = useRef(null);
  useEffect(() => {
    chartData()
  }, [props.year, props.chosenOrganization,props.type,props.budgetStatusName,props.status])
  const chartData = async () => {
    setLoader(true)
    let org_id = props.chosenOrganization === "ALL" ? 'null' : props.chosenOrganization;
    const {data} = await ProposalService.listDetailMinistryOffer(
      props.year,
      org_id,
      props.status,
      "default",
      "all",
      "second",props.type
    )
    let ds;
    if(props.type === 'org') {
      ds = new PivotGridDataSource({
        fields: [ {
          caption: "ТТЗ",
          width: 300,
          area: "row",
          dataField: "org_name_2",
          sortOrder: "asc",
          visible: user.organization.obt_id !== 1 ? false : ((props.chosenOrganization!== "ALL") ? false : true),
        },
          {
            caption: "Байгууллага",
            width: 300,
            dataField: "org_name",
            area: "row",
            sortOrder: "asc",
          },
          {
            caption: "Эдийн засгийн ангилал 1",
            dataField: "econ_category_name_1",
            area: "row",
            sortBySummaryField: "Total",
            sortBy: "displayText",
            sortOrder: "asc",
            width: 300,
          },
          {
            caption: "Эдийн засгийн ангилал 2",
            dataField: "econ_category_name_2",
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
            //expanded: true,
            width: 300,
          },
          {
            caption: "Эдийн засгийн ангилал 3",
            dataField: "econ_category_name_3",
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
            width: 300,
          },
          {
            caption: "Эдийн засгийн ангилал 4",
            dataField: "econ_category_name_4",
            width: 300,
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
          },
          {
            caption: "Эдийн засгийн ангилал",
            width: 300,
            dataField: "econ_name",
            area: "row",
          },

          {
            caption: `${props.year - 3} оны гүйцэтгэл`,
            dataField: "prev3_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 2} оны гүйцэтгэл`,
            dataField: "prev2_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 1} оны `+ `${props.budgetStatusName} төсөв`,
            dataField: "current_budget_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `Батлагдсан хязгаар`,
            dataField: "hyazgaar_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            visible: true,
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "Нэмэх төсөв",
            dataField: "add_budget_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТШЗ",
            dataField: "amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТТЗ",
            dataField: "ttz_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТЕЗ",
            dataField: "tez_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "СЯ баталсан",
            dataField: "state_confirmed_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 1} оны төсөөлөл`,
            dataField: "tosoolol_1_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 2} оны төсөөлөл`,
            dataField: "tosoolol_2_amt",
            dataType: "number",
            summaryType: "sum",
            visible: false,
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
        ],
        store: data,
      })
    }
    else if (props.type === 'agendaEvent') {
      ds = new PivotGridDataSource({
        fields: [
          {
            caption: "Хөтөлбөр",
            width: 300,
            dataField: "agenda_name",
            area: "row",
            sortOrder: "asc",
          },
          {
            caption: "Арга,хэмээ",
            dataField: "event_name",
            area: "row",
            sortBySummaryField: "Total",
            sortBy: "displayText",
            sortOrder: "asc",
            width: 300,
          },
          {
            caption: `${props.year - 3} оны гүйцэтгэл`,
            dataField: "prev3_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 2} оны гүйцэтгэл`,
            dataField: "prev2_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 1} оны `+ `${props.budgetStatusName} төсөв`,
            dataField: "current_budget_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `Батлагдсан хязгаар`,
            dataField: "hyazgaar_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            visible: true,
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "Нэмэх төсөв",
            dataField: "add_budget_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТШЗ",
            dataField: "amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТТЗ",
            dataField: "ttz_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТЕЗ",
            dataField: "tez_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "СЯ баталсан",
            dataField: "state_confirmed_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 1} оны төсөөлөл`,
            dataField: "tosoolol_1_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 2} оны төсөөлөл`,
            dataField: "tosoolol_2_amt",
            dataType: "number",
            summaryType: "sum",
            visible: false,
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
        ],
        store: data,
      })
    }
else  if(props.type === 'eza') {
      ds = new PivotGridDataSource({
        fields: [
          {
            caption: "Эдийн засгийн ангилал 1",
            dataField: "econ_category_name_1",
            area: "row",
            sortBySummaryField: "Total",
            sortBy: "displayText",
            sortOrder: "asc",
            width: 300,
          },
          {
            caption: "Эдийн засгийн ангилал 2",
            dataField: "econ_category_name_2",
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
            //expanded: true,
            width: 300,
          },

          {
            caption: "Эдийн засгийн ангилал 3",
            dataField: "econ_category_name_3",
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
            width: 300,
          },
          {
            caption: "Эдийн засгийн ангилал 4",
            dataField: "econ_category_name_4",
            width: 300,
            area: "row",
            sortBy: "displayText",
            sortOrder: "asc",
          },
          {
            caption: "Эдийн засгийн ангилал",
            width: 300,
            dataField: "econ_name",
            area: "row",
          },

          {
            caption: `${props.year - 3} оны гүйцэтгэл`,
            dataField: "prev3_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 2} оны гүйцэтгэл`,
            dataField: "prev2_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `${props.year - 1} оны `+ `${props.budgetStatusName} төсөв`,
            dataField: "current_budget_amt",
            dataType: "number",
            summaryType: "sum",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
            area: "data",
          },
          {
            caption: `Батлагдсан хязгаар`,
            dataField: "hyazgaar_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            visible: true,
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "Нэмэх төсөв",
            dataField: "add_budget_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТШЗ",
            dataField: "amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТТЗ",
            dataField: "ttz_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "ТЕЗ",
            dataField: "tez_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: "СЯ баталсан",
            dataField: "state_confirmed_amount",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 1} оны төсөөлөл`,
            dataField: "tosoolol_1_amt",
            dataType: "number",
            summaryType: "sum",
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
          {
            caption: `${props.year + 2} оны төсөөлөл`,
            dataField: "tosoolol_2_amt",
            dataType: "number",
            summaryType: "sum",
            visible: false,
            area: "data",
            format: {
              type: "fixedPoint",
              precision: 2,
            },
            allowCrossGroupCalculation: true,
          },
        ],
        store: data,
      })
    }

    setDataSource(ds)
    setLoader(false)
  }


  const getItems = (data, key)=> {
    let items = [];
    data.forEach(item => {
        if (item.key === key) items = item.items;
    });
    return items;
}
  const onCellPrepared = (e) => {
    if (e.area === 'row' && e.cell.path?.length === 1) {
        e.cellElement.style.color = "#003696 !important"
        e.cellElement.style.fontWeight = "bold"
    }
    if (e.area === 'row' && e.cell.path?.length === 4) {
        e.cellElement.style.fontWeight = "500"
    };

    if (e.area !== "row" || !e.cell.path) return;
    let item = groupValues.filter(i => i.key === e.cell.text)[0];
    if (item) {
        if (item.empty)  //e.cellElement.querySelector(".dx-expand-icon-container").innerHTML = "";

            //e.cell.expanded = true;
        //let cell = e.cellElement.querySelector(".dx-expand-icon-container");
        if (e.cellElement.querySelector(".dx-expand-icon-container")) e.cellElement.querySelector(".dx-expand-icon-container").innerHTML = "";
        return;
    }
    let drillDownDataSource = e.component
        .getDataSource()
        .createDrillDownDataSource(e.cell);
    // let fields = [];
    let fields = e.component
        .getDataSource()
        .getAreaFields("row")
        .map(f => f.dataField);

    drillDownDataSource.group(fields);
    drillDownDataSource.load().then(data => {
        let isEmpty = true;
        for (var i = 0; i < e.cell.path.length; i++) {
            let groupKey = e.cell.path[i];
            data = getItems(data, groupKey);
        }
        data.forEach(item => {
            if (item.key !== undefined) isEmpty = false;
        });
        groupValues.push({ key: e.cell.text, empty: isEmpty });
        if (isEmpty) {
            let cell = e.cellElement.querySelector(".dx-expand-icon-container");
            if (cell) cell.innerHTML = "";
        }
    });

}
  const changeState = (area, value) => {
    let pvDataSource = _pivotGrid.current.instance.getDataSource();
    //console.log('area', area);
    _pivotGrid.current.instance.beginUpdate();
    let fields = value ? pvDataSource.fields() : pvDataSource.fields().slice().reverse();
    fields.forEach((f) => {
      if (value) {
        //console.log('f.dataField', f.dataField);
        f.expanded = true;
        pvDataSource.expandAll(f.dataField);
      } else {
        f.expanded = false;
        pvDataSource.collapseAll(f.dataField);
      }
    });
    _pivotGrid.current.instance.endUpdate();
  }
  const ExpandCollapseButton = useCallback((area) => {
    return (<Button
        onClick={(e) => {
          setExpanded(!expanded);
          changeState(area, !expanded)
        }}
        render={() => {
          return expanded ? (
                  <CgCompressRight size={"17px"} color="#1a1976"/>)
              :
              (
                  <CgArrowsExpandRight size={"17px"} color="#1a1976"/>
              )
        }}
        hint={expanded ? 'Багасгах' : 'ЭЗА дэлгэрэнгүй харуулах'}
    >
    </Button>)
  }, [expanded])
  const requestFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.getElementById(props.type === 'org' ? "wrapper" : (props.type === 'eza' ? "wrapper1" : "wrapper2")).requestFullscreen();
    // setFullscreen(prev=>!prev)
  }
  const FullscreenButton = useCallback(() => {
    return (
        <Button
            onClick={() => {
              requestFullscreen()
              setFullscreen(prev => !prev)
            }}
            style={{marginLeft: "0.5em"}}
            render={() => {
              return fullscreen ?
                  (<CgMinimize size={"17px"} color="#1a1976"/>)
                  :
                  (<CgMaximize size={"17px"} color="#1a1976"/>)
            }}
            hint={fullscreen ? 'Багасгах' : 'Дэлгэцэнд бүтэн харуулах'}
        >
        </Button>
    )
  }, [fullscreen])

  const onExportingPivot = (e) => {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Main Sheet');
    //console.log('onExportingPivot', e);
    // worksheet.columns = [
    //   {width: 30}, {width: 20}, {width: 30}, {width: 30}, {width: 30}, {width: 30},
    // ];
    exportPivotGrid({
      component: e.component,
      worksheet,
      topLeftCell: {row: 6, column: 2},
      mergeRowFieldValues: false,
      keepColumnWidths: true,
      customizeCell: ({pivotCell, excelCell}) => {
        //console.log('pivotCell', pivotCell);
        excelCell.font = {name: 'Arial', size: 8}
        if (pivotCell.area === 'column') {
          excelCell.fill = {type: 'pattern', pattern: 'solid', fgColor: {argb: 'd9d9d9'}};
          excelCell.font.bold = true
        }
        if (pivotCell.area === 'row' && !isNaN(pivotCell.text.substring(0, 6) * 1) && pivotCell.text.substring(0, 6).length !== 6) {
          Object.assign(excelCell, {
            font: { bold: true },
          });
          excelCell.showRowFields = false
        }

      },
    }).then((cellRange) => {
      Object.assign(worksheet.getRow(1).getCell(1), {
        value: 'Гарчиг:',
        font: { name: 'Arial', size: 8 },
      })
      Object.assign(worksheet.getRow(1).getCell(2), {
        value: `${props.year} оны хуваарийн санал`,
        font: { name: 'Arial', size: 8, 'bold': true, color: { argb: '0070c0' } },
      })
      Object.assign(worksheet.getRow(2).getCell(1), {
        value: 'Байгууллага:',
        font: { name: 'Arial', size: 8 },
      })
      Object.assign(worksheet.getRow(2).getCell(2), {
        value: props.chosenOrganization === 'ALL' ? 'Гадаадын иргэн харъяатын газар' : props.chosenOrganization,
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
        saveAs(new Blob([buffer], {type: 'application/octet-stream'}), (props.type ==='org' ? `OG-${props.year} оны төсвийн танилцуулга Байгууллагаар нэгтгэлийн тайлан-` + formatDate(new Date()) :(props.type ==='eza' ? `${props.year} оны төсвийн танилцуулга эдийн засгийн ангилаараар нэгтгэлийн тайлан-` + formatDate(new Date()) :  `${props.year} төсвийн танилцуулага Хөтөрлбөр,арга хэмжээгээр нэгтгэлийн тайлан-` + formatDate(new Date()))) + '.xlsx');
      });
    });
    e.cancel = true;
  };
  return (
      <div id={props.type === 'org' ? "wrapper" : (props.type === 'eza' ? "wrapper1" : "wrapper2")} style={{width: "100%", background: "white"}}>
        <LoadPanelComponent position={{ of: '#mainLayout' }} visible={loader} />
      <div style={{
        flex: 1,
        justifyContent: 'flex-end',
        flexDirection: 'row',
        display: 'flex',
        marginBottom: 5,
        borderRadius: 10,
        padding: 10
      }}>
        <ExpandCollapseButton/>
        <FullscreenButton/>
      </div>
      <PivotGrid
        style={{textAlign: "left !important"}}
        id="pivotgrid"
        ref={_pivotGrid}
        height={"80%"}        
        dataSource={dataSource}
        allowSortingBySummary={true}
        rowHeaderLayout={"tree"}
        allowFiltering={true}
        showBorders={true}
        showColumnGrandTotals={true}
        showRowGrandTotals={props.type !=='eza' ? true : false}
        showRowTotals={true}
        wordWrapEnabled={true}
        showColumnTotals={user.organization.obt_id === 1 ? true : false}
        allowExpandAll={true}
        onCellPrepared={onCellPrepared}
        onExporting={onExportingPivot}
        hideEmptySummaryCells={true}
        loadPanel={{enabled: true, text: "Уншиж байна"}}
        fieldChooser={{
          enabled: true
        }}
        texts={{
          noData: "Дата байхгүй байна.",
          collapseAll: "Бүгд хураах",
          expandAll: "Бүгд дэлгэх",
          showFieldChooser: "Талбар сонголт харах",
          exportToExcel: "Excel файл татах",
          grandTotal: "Нийт",
          total: "{0}",
          sortRowBySummary: "Эрэмбэлэх {0}",
          sortColumnBySummary: "Эрэмбэлэх {0}",
          removeAllSorting: "Бүх эрэмбүүдийг болих",
        }}
      >
        <FieldChooser
          title={"Талбар удирдах"}
          texts={{
            allFields: "Бүх талбарууд",
            filterFields: "Шүүж харах талбар сонгох",
            rowFields: "Мөрүүд",
            columnFields: "Баганууд",
            dataFields: "Өгөгдөл талбарууд",
          }}
        />
        <Export enabled={true}/>
      </PivotGrid>
    </div>
  )
}

export default BudgetOfferListMinistry
