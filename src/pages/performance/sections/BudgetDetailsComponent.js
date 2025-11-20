import React, {useEffect,useState, useRef,useCallback} from "react";
import PivotGrid, {Export as ExportPivot, Scrolling} from "devextreme-react/pivot-grid";
import {formatDate} from "../../../util";
import {Workbook} from "exceljs";
import {exportPivotGrid} from "devextreme/excel_exporter";
import {saveAs} from "file-saver-es";
import LoadPanelComponent from "../../budget/components/loadPanel";
import BudgetService from "../../../services/api/budget";
import EmptyData from "../../budget/components/empty";
import {CgArrowsExpandRight, CgCompressRight, CgMaximize, CgMinimize} from "react-icons/cg";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import {ScrollView,Button} from "devextreme-react";

export default function BudgetDetailsComponent(props) {
    const [loader, setLoader] = useState(false);
    const [dataSource, setDataSource] = useState([]);
    let _pivotGrid = useRef(null);
    const [expanded, setExpanded] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    useEffect(() => {
        budgetDetail();
    }, [props.selectedYear,props.org_id,props.econ_code]);
    const budgetDetail = async () => {

        setLoader(true);
        const sortException = "Гүйцэтгэл";
        await BudgetService.getRawDataBudgetDetail(props.selectedYear,props.org_id,props.econ_code).then(data => {
            const dataSource1 = new PivotGridDataSource({
                fields: [
                    // {
                    //     caption: 'parent_sub_name',
                    //     dataField: 'parent_sub_name',
                    //     area: 'row',
                    //     sortBySummaryField: 'Total',
                    //     expanded: true,
                    //     sortBy: 'displayText',
                    //     sortOrder: 'asc',
                    //     width: "450",
                    // },
                    {
                        caption: 'Толгой байгууллага',
                        dataField: 'parent_name',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Байгууллага3',
                        dataField: 'org_name_3',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                        visible: props.org_id === 1726 ? true : false,
                    },
                    {
                        caption: 'Байгууллага',
                        dataField: 'org_name',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Хөтөлбөр',
                        dataField: 'agenda_name',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Арга хэмжээ',
                        dataField: 'event_name',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Эдийн засгийн ангилал 1',
                        dataField: 'econ_category_name_1',
                        area: 'row',
                        sortBySummaryField: 'Total',
                        expanded: false,
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Эдийн засгийн ангилал 2',
                        dataField: 'econ_category_name_2',
                        area: 'row',
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        expanded: false,
                        width: "450",
                    },
                    {
                        caption: 'Эдийн засгийн ангилал 3',
                        dataField: 'econ_category_name_3',
                        area: 'row',
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                        width: "450",
                    },
                    {
                        caption: 'Эдийн засгийн ангилал 4',
                        dataField: 'econ_category_name_4',
                        width: "50vh",
                        area: 'row',
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                    },
                    {
                        caption: 'Эдийн засгийн ангилал 5',
                        dataField: 'econ_category_name',
                        width: "50vh",
                        area: 'row',
                        sortBy: 'displayText',
                        sortOrder: 'asc',
                    },
                    {
                        caption: 'Төлөв',
                        dataField: 'budget_status_name',
                        dataType: 'budget_status_name',
                        area: 'column',
                        expanded: true,
                        sortingMethod: function (a, b) {
                            var index1 = a.value;
                            var index2 = b.value;
                            if (index1 === sortException) {
                                return 1;
                            }
                            if (index2 === sortException) {
                                return -1;
                            }
                            if (index1 > index2)
                                return 1;
                            if (index2 > index1)
                                return -1;
                            else
                                return 0;
                        }
                    },
                    {
                        caption: 'Нийт',
                        dataField: 'debit',
                        dataType: 'number',
                        summaryType: 'sum',
                        format: {
                            type: 'fixedPoint',
                            precision: 2
                        },
                        area: 'data',
                        //runningTotal: 'row',
                        allowCrossGroupCalculation: true,
                    }],
                store: data
            });
            setDataSource(dataSource1);
            return setLoader(false);
        });


    }

    function isDataCell(cell) {
        return (cell.area === 'data' && cell.rowType === 'D' && cell.columnType === 'D');
    }

    function isTotalCell(cell) {
        return (cell.type === 'T' || cell.type === 'GT' || cell.rowType === 'T' || cell.rowType === 'GT' || cell.columnType === 'T' || cell.columnType === 'GT');
    }

    function getCssStyles({fill, font, bold}) {
        return {
            'background-color': `#${fill}`,
            'color': `#${font}`,
            'font-weight': bold ? 'bold' : undefined
        }
    }

    function getConditionalAppearance(cell) {
        const {columnPath} = cell;
        if (columnPath) {
            if (columnPath[1] === 'Гүйцэтгэл') {
                return {font: 'EA6A47'}
            } else {
                return {font: '1C4E80'}
            }
        }
        if (isTotalCell(cell)) {
            return {fill: 'F2F2F2', font: '3F3F3F', bold: true};
        }
    }

    const onCellPrepared = (e) => {
        if (e.cell.text !== undefined && e.cell.text.substr(6, 1) === '-' || e.cell.text === "") {
            e.cell.expanded = true;
            let cell = e.cellElement.querySelector(".dx-expand-icon-container");
            if (cell) cell.innerHTML = "";
        }
        if (e.area === 'row') {
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontWeight = 'semibold'
            e.cellElement.style.color = "#15186A"
            e.cellElement.style.backgroundColor = "#EEF0F4"
        }
        if (e.area === 'column' && e.rowIndex === 0) {
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontWeight = 'semibold'
            e.cellElement.style.color = "#15186A"
            e.cellElement.style.backgroundColor = "#EEF0F4"
            e.cell.expanded = true;
            //if (e.cellElement.innerHTML) e.cellElement.innerHTML = `<div style="justify-content: center;flex: 1;display: flex;font-weight: bold">${e.cell.text && e.cell.text}${e.cell.text ==="" ? props.selectedYear+" он" : " -р сар"}</div>`;
        }
        if (isDataCell(e.cell) || isTotalCell(e.cell)) {
            const appearance = getConditionalAppearance(e.cell);
            Object.assign(e.cellElement.style, getCssStyles(appearance))
        }
    }
    const onCellClick = (e) => {
        if (e.area === 'column' && e.rowIndex === 0) {
            e.component.isRowExpanded(true);
        }
    }

    function getExcelCellFormat({fill, font, bold}) {
        return {
            fill: {type: 'pattern', pattern: 'solid', fgColor: {argb: fill}},
            font: {color: {argb: font}, bold},
        };
    }
    const changeState =(area, value)=> {
        let pvDataSource = _pivotGrid.current.instance.getDataSource();
        _pivotGrid.current.instance.beginUpdate();
        let fields = value ? pvDataSource.fields() : pvDataSource.fields().slice().reverse();
        fields.forEach((f) => {
            if (f.area === 'row') {
                // console.log('f',f);
                if (value){
                    f.expanded=true;
                    pvDataSource.expandAll(f.dataField);
                }

            else {
                    f.expanded=false;
                    pvDataSource.collapseAll(f.dataField);
                }
            }
        });
        _pivotGrid.current.instance.endUpdate();
    }
    const onExportingPivot = (e) => {
            const workbook = new Workbook();
            const worksheet = workbook.addWorksheet('Төсвийн гүйцэтгэл');

            worksheet.columns = [
                {width: 30}, {width: 20}, {width: 30}, {width: 30}, {width: 30}, {width: 30},
            ];

            exportPivotGrid({
                component: e.component,
                worksheet,
                topLeftCell: {row: 4, column: 1},
                mergeRowFieldValues: true,
                keepColumnWidths: true,
                customizeCell: ({pivotCell, excelCell}) => {
                    if (isDataCell(pivotCell) || isTotalCell(pivotCell)) {
                        const appearance = getConditionalAppearance(pivotCell);
                        Object.assign(excelCell, getExcelCellFormat(appearance));
                    }

                    const borderStyle = {style: 'thin', color: {argb: 'FF7E7E7E'}};
                    excelCell.border = {
                        bottom: borderStyle,
                        left: borderStyle,
                        right: borderStyle,
                        top: borderStyle,
                    };
                },
            }).then((cellRange) => {
                // Header
                const headerRow = worksheet.getRow(2);
                headerRow.height = 30;

                const columnFromIndex = worksheet.views[0].xSplit + 6;
                const columnToIndex = columnFromIndex + 3;
                worksheet.mergeCells(2, columnFromIndex, 2, columnToIndex);

                const headerCell = headerRow.getCell(columnFromIndex);
                headerCell.value = 'Төсвийн гүйцэтгэлийн тайлан';
                headerCell.font = {name: 'Calibri', size: 20, bold: true};
                headerCell.alignment = {horizontal: 'left', vertical: 'middle', wrapText: true};
            }).then(() => {
                workbook.xlsx.writeBuffer().then((buffer) => {
                    saveAs(new Blob([buffer], {type: 'application/octet-stream'}), 'OG-Төсвийн гүйцэтгэл-'+ formatDate(new Date()) + ".xlsx");
                });
            });
            e.cancel = true;
    };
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
            hint={expanded ? 'Хураах' : 'Задлах'}
        >
        </Button>)
    }, [expanded])
    const requestFullscreen = () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.getElementById("loadPerf").requestFullscreen();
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
    return (
        <div id="loadPerf" style={{backgroundColor:"#fff"}}>
                <LoadPanelComponent position={{of: '#loadPerf'}} visible={loader}/>
                {(dataSource && !loader) ? (
                    <div>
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
                        <ScrollView width='100%' height='100%'>
                            <PivotGrid
                                style={{fontFamily: "Segoe UI"}}
                                id="pivotgrid"
                                ref={_pivotGrid}
                                dataSource={dataSource}
                                onCellPrepared={onCellPrepared}
                                rowHeaderLayout={'tree'}
                                allowSortingBySummary={true}
                                sortingMethod={true}
                                allowFiltering={true}
                                showBorders={true}
                                allowExpandAll={true}
                                showColumnGrandTotals={false}
                                showRowGrandTotals={true}
                                showRowTotals={true}
                                showColumnTotals={false}
                                onExporting={onExportingPivot}
                                hideEmptySummaryCells={true}
                                loadPanel={{enabled: true, text: "Уншиж байна"}} height={"80vh"}
                                fieldChooser={{
                                    enabled: true,texts:{ allFields: "Бүх талбарууд",
                                        filterFields: "Шүүж харах талбар сонгох",
                                        rowFields: "Мөрүүд",
                                        columnFields: "Баганууд",
                                        dataFields: "Өгөгдөл талбарууд"},title:"Талбар удирдах"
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
                                onCellClick={onCellClick}
                                >
                                <ExportPivot enabled={true}/>
                                <Scrolling mode="standard" />
                            </PivotGrid>
                        </ScrollView>
                    </div>
                    ) :
                    <div style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        family: "'Montserrat', sans-serif"
                    }}>
                        <EmptyData/>
                    </div>
                }
        </div>
    )
}
