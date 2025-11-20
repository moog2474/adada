import
    React, {useEffect, useState, useRef, useContext} from 'react';
import 'devextreme-react/text-area';
import agendaQualityServices from "../../services/api/agendaQuality";
import {
    DataGrid,
    Export,
    FilterRow,
    Column,
    Grouping,
    GroupPanel,
    Paging,
    SearchPanel,
    Button as GridButton,
    HeaderFilter,
    Item,
    Toolbar,
    Summary,
    GroupItem,
    Scrolling,
    Editing,
    RequiredRule,
    Lookup, ValidationRule, ColumnChooser
} from "devextreme-react/data-grid";
import {Workbook} from "exceljs";
import {exportDataGrid} from "devextreme/excel_exporter";
import {saveAs} from "file-saver-es";
import LoadPanelComponent from '../../components/LoadPanelComponent';
import Button from "devextreme-react/button";
import Popup from "devextreme-react/popup";
import CreateAgendaQuality from "./CreateAgendaQuality";
import {DateBox, ScrollView} from "devextreme-react";
import {CgArrowsExpandRight, CgCompressRight, CgEye, CgEyeAlt} from "react-icons/cg";
import {TreeList, CustomRule,Button as TreeButton} from "devextreme-react/tree-list";
import notify from "devextreme/ui/notify";
import {UserContext} from "../../hooks/UserContext";
import moment from "moment/moment";
import {formatDate} from "../../util";

const statusData = [
    {
        "id": 1,
        "name": "Идэвхтэй"
    },
    {
        "id": 0,
        "name": "Идэвхгүй"
    }];
const agendaPeriodData = [{"code": "short", "name": "Богино (1 жил)"},{"code": "middle", "name": "Дунд (2-3 жил)"},{"code": "long", "name": "Урт (4+ жил)"}];
function AgendaQuality(props) {
    const {user} = useContext(UserContext);
    const [dataSource, setDataSource] = useState([]);
    const [loader, setLoader] = useState(false);
    const myBabyRef = useRef(null);
    const agendaId = useRef(null);
    const orgId = useRef(null);
    const year = useRef(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [isChanged, setIsChanged] = useState(false);
    const [closeRenderButton, setCloseRenderButton] = useState(null);
    const yearList = Array.from({length: 7}, (_, i) => (new Date().getFullYear() + 2) - i).map(v => {
        return {year: v, value: v - 1}
    });
    const [selectedYear, setSelectedYear] = useState(`${new Date().getFullYear()}`);
    const [visibleData, setVisibleData] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [modalAgenda, setModalAgenda] = useState(false);
    const [refAgendaData, setRefAgendaData] = useState([]);
    const agendaRef = useRef(null);

    useEffect(() => {
        listFetch();
    }, [closeRenderButton, selectedYear])

    const listFetch = async () => {
        try {
            setLoader(true);
            const req1 =  agendaQualityServices.getAgendaQualityIndicData(selectedYear);
            const req2 = agendaQualityServices.getRefAgendaQuality()
            await Promise.all([
                req1, req2
            ])
                .then((res) => {
                    setDataSource(res[0].data);
                    setRefAgendaData(res[1].data);
                })
            //console.log('result', result);

            return setLoader(false);
        } catch (e) {
            console.error(e);
        }
    }
    const onCellPreparedTreeList = (e) => {
        const style = e.cellElement.style;
        style.verticalAlign = "middle"
        style.color = "#09090B";
        style.fontFamily = 'Segoe UI'
        if (e.rowType === "header") {
            //style.height = '50px'
            style.fontWeight = 600;
            style.color = "#15186A";
            style.backgroundColor = "#EEF0F4"
        }
    }
    const onExporting = (e) => {
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet('Main sheet');

        exportDataGrid({
            component: e.component,
            worksheet,
            autoFilterEnabled: true,
            topLeftCell: { row: 6, column: 2 },
            customizeCell: ({ gridCell, excelCell }) => {
                if (gridCell.rowType === 'header') {
                    excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF0F4' } };
                    excelCell.font = { color: { argb: '15186A' } };
                    excelCell.border = {
                        top: { style: 'thin', color: { argb: '50C687' } },
                        left: { style: 'thin', color: { argb: '50C687' } },
                        bottom: { style: 'thin', color: { argb: '50C687' } },
                        right: { style: 'thin', color: { argb: '50C687' } }
                    }
                }
                if (gridCell.rowType === 'data' && gridCell.column.dataField === 'agenda_name' && !gridCell.data.is_fiscal) {
                    //console.log('gridCell', gridCell);
                    excelCell.font = {color: { argb: '2C77FF' } }
                }
                if (gridCell.rowType === 'group') {
                    excelCell.alignment = { wrapText: false };
                    let is_fiscal = true;
                    if(gridCell.column.name === 'agenda_name' && gridCell?.value!==undefined){
                        let res = refAgendaData.filter((element) => element.code === gridCell.value.substring(0,5));
                        if(res && res.length > 0 && !res[0].is_fiscal) is_fiscal = false;
                    }
                    excelCell.font = {color: { argb: !is_fiscal ? '2C77FF' : '2c2c2c' } }
                    excelCell.border = {
                        //top: { style: 'thin', color: { argb: '50C687' } },
                       // left: { style: 'thin', color: { argb: '50C687' } },
                       // bottom: { style: 'thin', color: { argb: '50C687' } },
                      //  right: { style: 'thin', color: { argb: '50C687' } }
                    }
                }
                if(gridCell.rowType === 'data') {
                    //excelCell.alignment = { wrapText: false };
                    excelCell.border = {
                        top: { style: 'thin', color: { argb: '50C687' } },
                        left: { style: 'thin', color: { argb: '50C687' } },
                        bottom: { style: 'thin', color: { argb: '50C687' } },
                        right: { style: 'thin', color: { argb: '50C687' } }
                    }
                }
            }
        }).then(() => {
            Object.assign(worksheet.getRow(1).getCell(1), {
                value: 'Гарчиг:',
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(1).getCell(2), {
                value: `${selectedYear} оны хэрэгжүүлэх хөтөлбөр, хөтөлбөрийн хүрэх үр дүнгийн талаарх чанарын болон тоо хэмжээний үзүүлэлт`,
                font: {  'bold': true, color: { argb: '0070c0' } },
            })
            Object.assign(worksheet.getRow(2).getCell(1), {
                value: 'Байгууллага:',
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(2).getCell(2), {
                value: user.organization.name,
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(1), {
                value: 'Хэрэглэгч:',
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(2), {
                value: `${user.last_name.slice(0, 1)}. ${user.first_name}, ${user.position_name}`,
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(1), {
                value: 'Огноо:',
                //font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(2), {
                value: new moment().locale('mn').format('lll'),
                //font: { name: 'Arial', size: 8 },
            })
        }).then(() => {
            workbook.xlsx.writeBuffer().then((buffer) => {
                saveAs(new Blob([buffer], {type: 'application/octet-stream'}), "AgendaQuality-" + user.organization.name + "-" + formatDate(new Date()) + ".xlsx");
            });
        });
        e.cancel = true;
    }
    const onCellPreparedHandler = (e) => {
        e.cellElement.style.fontFamily = 'Segoe UI'
        if (e.rowType === 'header') {
            e.cellElement.style.color = "#15186A"
            e.cellElement.style.backgroundColor = "#EEF0F4"
            e.cellElement.style.fontWeight = "bold";
            e.cellElement.style.textAlign = 'center'
            e.cellElement.style.verticalAlign = 'middle';
            e.cellElement.style.borderColor = "#D4DCEC";
        }
        if (e.rowType === 'group') {
            let is_fiscal = true;
            if(e.column.name === 'agenda_name'){
                let res = refAgendaData.filter((element) => element.code === e?.data?.key.substring(0,5));
                if(res && res.length > 0 && !res[0].is_fiscal) is_fiscal = false;
            }
            e.cellElement.style.backgroundColor = '#fff'
            e.cellElement.style.color = !is_fiscal ? '#2C77FF' : 'black'
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontSize = '12px'
            e.cellElement.style.verticalAlign = "middle";
            e.cellElement.style.cursor = "pointer"
            // if (e.columnIndex === 2) {
            //     e.cellElement.style.color = '#F93A3A'
            // }
            if (e.columnIndex === 4) {
                e.cellElement.style.color = '#2C77FF'
            }

        }
        if (e.column.dataField === 'agenda_name' && e.data && !e.data.is_fiscal && e.data.is_fiscal !==undefined) {
          //  console.log('qw', e);
            e.cellElement.style.color = "#2C77FF"
            //e.cellElement.style.color = (e.rowType === "data" && e.data.is_calculated === 1) ? "#3DAA75" : "#15186A"
        }
        if (e.rowType === 'data') {
            e.cellElement.style.fontFamily = 'Segoe UI'
            e.cellElement.style.fontSize = '12px'
            e.cellElement.style.verticalAlign = "middle";

        }
        if (e.rowType === 'totalFooter') {
            if (e.column.dataField === 'amount') {
                e.cellElement.classList.add('temp')
            }
        }
        if (e.rowType === 'groupFooter') {
            e.cellElement.style.display = 'none'
        }
    }
    const onClickCreate = (e) => {
        agendaId.current = null;
        orgId.current = null;
        year.current = null;
        setShowAddDialog(true) // show the create dialog
        //setCloseRenderButton(true);
        // notify(`The button was clicked`);
    }
    const onDialogHidden = (e) => {
        setShowAddDialog(false);
        if (isChanged) {
            setCloseRenderButton(!closeRenderButton)
            setIsChanged(false);
        }
    }
    const onClickEdit = (e) => {
        // console.log(e);
        agendaId.current = e.row.data.agenda_id;
        orgId.current = e.row.data.org_id;
        year.current = e.row.data.budget_year;
        setShowAddDialog(true);
    }
    const onToolbarPreparing = (e) => {
        let toolbarItems = e.toolbarOptions.items;

        toolbarItems.forEach(function (item) {

        });
    };
    const loadRefAgendaData = async () => {
        try {
            const result = await agendaQualityServices.getRefAgendaQuality()
            // todo: check data.code === 200
            if (result.code === 200) {
                setRefAgendaData(result.data);
            }

        } catch (e) {
            console.log('loadAgendaData', e)
        }
    };
    const setRefAgendaQuality = async (e) => {
        if (e.changes && e.changes.length !== 0) {
            if (e.changes[0].type === "update") {
                try {
                    e.changes[0].data.updated_user_id = user.id;
                    e.changes[0].data.type = 'update';
                    await agendaQualityServices.mergeRefAgendaQuality(e.changes[0].data);
                    notify('Амжилттай хадгалагдлаа', "success", 2000);
                } catch (e) {
                    notify('Засварлалтыг хадгалах явцад алдаа гарлаа', "error", 2000);
                }
            } else if (e.changes[0].type === "insert") {
                try {
                    delete e.changes[0].data.id;
                    e.changes[0].data.parent_id = e.changes[0].data.parent_id === 0 ? null : e.changes[0].data.parent_id;
                    e.changes[0].data.created_user_id = user.id;
                    e.changes[0].data.type = 'insert';
                    await agendaQualityServices.mergeRefAgendaQuality(e.changes[0].data);
                    await loadRefAgendaData();
                    notify('Амжилттай үүслээ', "success", 2000);
                } catch (e) {
                    notify('Шинээр үүсэх явцад алдаа гарлаа', "error", 2000);
                }

            } else if (e.changes[0].type === "remove") {
                try {
                    e.changes[0].id = e.changes[0].key;
                    await agendaQualityServices.mergeRefAgendaQuality(e.changes[0]);
                    notify('Амжилттай устгагдлаа', "success", 2000);
                } catch (e) {
                    notify('алдаа гарлаа', "error", 2000);
                }
            }
        }

    }
    const statusRender = (data) => {
        return (data.value === 1 ? <div style={{
            backgroundColor: '#50CB93',
            width: '80%',
            color: 'white',
            borderRadius: '3px',
            cursor: 'pointer',
            margin: 'auto',
            textAlign: 'center'
        }}>Идэвхтэй</div> : <div style={{
            backgroundColor: '#FF616D',
            width: '80%',
            color: 'white',
            borderRadius: '3px',
            cursor: 'pointer',
            margin: 'auto',
            textAlign: 'center'
        }}>Идэвхгүй</div>)
    }
    const customValidation = (params) => {
        if (params.data.id === undefined) {
            let s = params.data.code;
            let source = agendaRef.current.instance.getDataSource().items();
            let res = source.filter(item => item.data.code === s);
            params.rule.message = `Код давхардаж байна`
            return res.length === 0
        } else {
            let s = params.data.code;
            let source = agendaRef.current.instance.getDataSource().items();
            let res = source.filter(item => item.data.code === s);
            let check = (res.length > 0 && res[0].data.id === params.data.id) ? true : (res.length === 0 ? true : false);
            params.rule.message = `Код давхардаж байна`
            return check === true
            //setVisibleOgnoo(false)
        }
    }
    const allowAdding = (e) => e.row.data.parent_id === null;
    const allowDeleting = (e) => e.row.data.check_delete;
    const onInitNewRow = (e) => {
        e.data.is_fiscal = false;
        e.data.status = 1;
    }
    function setStateValue(rowData, value,currentRowData) {
        rowData.period_start_year = value;
        if(currentRowData.period_type) {
            switch (currentRowData.period_type) {
                case 'short':
                    rowData.period_end_year = value;
                    break;
                case 'middle':
                    rowData.period_end_year = value + 3;
                    break;
                case 'long':
                    rowData.period_end_year = value + 4
                    break;
                default:
                    rowData.period_end_year = value + 4
                    break;
            }

        }
    }
    function setStateValuePeriod_type(rowData, value,currentRowData) {
        if(value) {
            rowData.period_type = value;
            if(currentRowData.period_start_year) {
                switch (value) {
                    case 'short':
                        rowData.period_end_year = currentRowData.period_start_year;
                        break;
                    case 'middle':
                        rowData.period_end_year = currentRowData.period_start_year + 3;
                        break;
                    case 'long':
                        rowData.period_end_year = currentRowData.period_start_year + 4
                        break;
                    default:
                        rowData.period_end_year = currentRowData.period_start_year + 4
                        break;
                }
            }
        }
        else {
            rowData.period_type = value;
            rowData.period_start_year = null;
            rowData.period_end_year = null;
        }

    }
    const onEditorPreparing = (e) => {
        let periodType = e.row.data.period_type || null;
        let periodStartYear = e.row.data.period_start_year || null
        if (e.parentType === "dataRow" && e.dataField === "period_start_year" && !periodType) {
            e.allowEditing = false;
            e.readOnly = true;
            e.editorOptions.readOnly = true;
            e.editorOptions.disabled = true;
        }
        if (e.parentType === "dataRow" && e.dataField === "period_start_year" && periodType ) {
            e.allowEditing = true;
            e.readOnly = false;
            //e.required = true;
            e.editorOptions.readOnly = false;
            e.editorOptions.disabled = false;

        }
        if (e.parentType === "dataRow" && e.dataField === "period_end_year" && (!periodType || !periodStartYear)) {
            e.allowEditing = false;
            e.readOnly = true;
            e.editorOptions.readOnly = true;
            e.editorOptions.disabled = true;
        }
        if (e.parentType === "dataRow" && e.dataField === "period_end_year" && (periodType && periodStartYear)) {
            e.allowEditing = true;
            e.readOnly = false;
            e.editorOptions.readOnly = false;
            e.editorOptions.disabled = false;
        }
    }
    const validationPeriodStartYear = (params) => {
        let periodType = params.data.period_type || null;
        let value = params.value || null
        let check = periodType && !value ? false : true;
        if(periodType && !value) {
            params.rule.message = `Эхлэх он оруулна уу`
            return check === true
        } else {
            return check === true
        }
    }
    const validationPeriodEndYear = (params) => {
        let periodType = params.data.period_type || null;
        let startYear = params.data.period_start_year || null;
        let value = params.value || null
        let check = periodType && startYear && !value ? false : true;
        if(periodType && !value) {
            params.rule.message = `Дуусах он оруулна уу`
            return check === true
        } else {
            return check === true
        }
    }
    return (
        <React.Fragment>
            <div>
                <LoadPanelComponent
                    shadingColor="rgba(0,0,0,0.4)"
                    position={{of: '#password'}}
                    visible={loader}
                    message=''
                    showPane={false}
                />
                <div>
                    <div className={'card'} style={{
                        padding: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        display: 'flex',
                        textAlign: 'center'
                    }}> <span>
                            <h5>Хэрэгжүүлэх хөтөлбөр, хөтөлбөрийн хүрэх үр дүнгийн талаарх чанарын болон тоо хэмжээний үзүүлэлт</h5>
                        </span></div>
                    <div className="card" style={{padding: 10}}>
                        <DataGrid
                            ref={myBabyRef}
                            dataSource={dataSource}
                            //onSaved={setData}
                            keyExpr={null}
                            showBorders={true}
                            showColumnLines={true}
                            showRowLines={true}
                            onCellPrepared={onCellPreparedHandler}
                            wordWrapEnabled={visibleData}
                            columnResizingMode={'widget'}
                            allowColumnResizing={true}
                            paging={{
                                enabled: false
                            }}
                            height={'90vh'}
                            onExporting={onExporting} onToolbarPreparing={onToolbarPreparing}>
                            <Scrolling useNative={false} scrollByContent={true} showScrollbar={'always'}/>
                            <Toolbar location="before">
                                <Item>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'flex-start',
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        gap: 5
                                    }}>
                                        <span>Төсвийн он:</span>
                                        {/*<SelectBox*/}
                                        {/*    label={'Төсвийн он'}*/}
                                        {/*    labelMode={'hidden'}*/}
                                        {/*    placeholder={'сонгох'}*/}
                                        {/*    items={yearList}*/}
                                        {/*    displayExpr={"year"}*/}
                                        {/*    valueExpr={"year"}*/}
                                        {/*    value={selectedYear}*/}
                                        {/*    onValueChanged={e => setSelectedYear(e.value)}*/}
                                        {/*    width={80}/>*/}
                                        <DateBox
                                            width={80}
                                            //height={40}
                                            value={selectedYear}
                                            defaultValue={selectedYear}
                                            type='date'
                                            stylingMode='outlined'
                                            //disabledDates={disableWeekends}
                                            displayFormat={(date) => {
                                                return moment(date).format('YYYY')
                                            }}
                                            onValueChanged={(e) => {
                                                setSelectedYear(moment(e.value).format('YYYY'))
                                            }}
                                            calendarOptions={{
                                                zoomLevel: "decade",
                                                maxZoomLevel: 'decade',
                                                minZoomLevel: 'decade'
                                            }}
                                           // style={{fontSize: 14}}
                                        />
                                    </div>
                                </Item>
                                <Item name={'groupPanel'}/>
                                <Item>
                                    <Button
                                        icon={'hierarchy'}
                                        type="default"
                                        onClick={() => {
                                            setModalAgenda(!modalAgenda)
                                        }}
                                        id="approvedSchedule" text={'Төсөл хөтөлбөр удирдах'}
                                        hint="Төсөл хөтөлбөр удирдах"
                                    />
                                    <Button
                                    icon="plus"
                                    text="Шалгуур үзүүлэлт нэмэх" hint={"Шалгуур үзүүлэлт нэмэх"}
                                    type="default"
                                    style={{marginLeft: "0.5em"}}
                                    stylingMode="contained"
                                    //className="popupButton"
                                    onClick={onClickCreate}
                                /></Item>
                                <Item name="columnChooserButton" widget="dxButton" options={{ icon: "columnchooser" }} />
                                <Item name="exportButton"
                                      render={(e) => {
                                          return <Button
                                              onClick={e.options.onClick}
                                              icon="xlsxfile"
                                              style={{color: "#00ff00"}}>
                                          </Button>
                                      }}
                                />
                                <Item>
                                    <Button
                                        onClick={(e) => setVisibleData(!visibleData)}
                                        style={{marginLeft: "0.5em"}}
                                        render={() => {
                                            return !visibleData ?
                                                (<CgEye size={"18px"} color="#1a1976"/>)
                                                :
                                                (<CgEyeAlt size={"18px"} color="#1a1976"/>)
                                        }}
                                        hint={!visibleData ? 'Өгөгдөлүүдийг бүтэн харуулах' : 'Анхны горимд харуулах'}
                                    >
                                    </Button>
                                    <Button
                                        onClick={(e) => {
                                            setExpanded(!expanded);
                                        }} style={{marginLeft: "0.5em"}}
                                        render={() => {
                                            return expanded ? (
                                                    <CgCompressRight size={"17px"} color="#1a1976"/>)
                                                :
                                                (
                                                    <CgArrowsExpandRight size={"17px"} color="#1a1976"/>
                                                )
                                        }}
                                        hint={expanded ? 'Бүлэглэсэн өгөгдөлүүдийг хураах' : 'Бүлэглэсэн өгөгдөлүүдийг задалж харуулах'}
                                    >
                                    </Button>
                                </Item>
                            </Toolbar>
                            <GroupPanel visible={true} emptyPanelText={"Хүссэн баганаа дээш зөөн бүлэглэх боломжтой"}/>
                            <ColumnChooser
                                enabled={true} height={"100%"} allowSearch={true}
                                mode="select"
                                title={'Багана сонгох'}
                            />
                            <SearchPanel visible={true}/>
                            <Grouping autoExpandAll={expanded} expandMode={'rowClick'}/>
                            <HeaderFilter visible={true}/>
                            <FilterRow
                                visible={false}
                            />
                            <Column
                                dataField="org_name"
                                caption='Байгууллагын нэр'
                                cssClass="custom"
                                alignment="center"
                                allowEditing={false} groupIndex={0}
                            />
                            <Column caption={'А. ХӨТӨЛБӨРИЙН ЗОРИЛТ, ХҮРЭХ ҮР ДҮН'}>
                                <Column
                                    dataField="rn"
                                    caption="№"
                                    allowEditing={false}
                                    cssClass="custom" alignment={'center'} width={50}
                                    allowFiltering={false}
                                >
                                </Column>
                                <Column
                                    dataField="agenda_name"
                                    caption="Хөтөлбөр"
                                    allowEditing={false}
                                    cssClass="custom"
                                    allowFiltering={false} //groupIndex={2}
                                    //width={120}
                                >
                                </Column>
                                <Column caption={'Хөтөлбөрийн хугацаа'} visible={false}>
                                <Column
                                    dataField="period_type"
                                    caption="Төрөл"
                                    allowEditing={false}
                                    cssClass="custom"
                                    allowFiltering={false}
                                    width={100}
                                >
                                </Column>
                                    <Column
                                        dataField="period_start_year"
                                        caption="Эхлэх он"
                                        allowEditing={false}
                                        cssClass="custom"
                                        allowFiltering={false}
                                        width={70}
                                    >
                                    </Column>
                                    <Column
                                        dataField="period_end_year"
                                        caption="Дуусах он"
                                        allowEditing={false}
                                        cssClass="custom"
                                        allowFiltering={false}
                                        width={70}
                                    >
                                    </Column>
                                </Column>
                                <Column
                                    dataField="zorilt_name"
                                    caption="Хөтөлбөрийн хүрэх үр дүн"
                                    allowEditing={false}
                                    cssClass="custom"
                                    allowFiltering={false} //groupIndex={3}
                                >
                                </Column>
                            </Column>
                            <Column caption={'Б. ХҮРЭХ ҮР ДҮНГИЙН ШАЛГУУР ҮЗҮҮЛЭЛТ'}>
                                <Column caption={'Үр дүнгийн шалгуур үзүүлэлт'}>
                                    <Column
                                        dataField="rn2"
                                        caption="№"
                                        allowEditing={false}
                                        cssClass="custom"
                                        allowFiltering={false} width={50} alignment={"center"}
                                    >
                                    </Column>
                                    <Column
                                        dataField="shalguur_name"
                                        caption="Шалгуур үзүүлэлт"
                                        allowEditing={false}
                                        cssClass="custom"
                                        allowFiltering={false}
                                    >
                                    </Column>
                                    <Column
                                        dataField="measurement_name"
                                        caption="Хэмжих зүйл"
                                        allowEditing={true} alignment={'center'}
                                        cssClass="custom"
                                        allowFiltering={false} width={120} visible={false}
                                    >
                                    </Column>
                                    <Column
                                        dataField="measure_unit"
                                        caption="Хэмжих нэгж"
                                        allowEditing={false}
                                        cssClass="custom"
                                        allowFiltering={false} width={80} alignment={"center"}
                                    >
                                    </Column>
                                    <Column dataField="pending_change_direction" caption="Хүлээгдэж буй өөрчлөлтийн чиглэл" allowFiltering={false} width={120} visible={false}
                                            alignment={'center'}>
                                    </Column>
                                </Column>
                                <Column caption={'Шалгуур үзүүлэлтийн хүрээ'}>
                                    <Column caption={'Суурь'}>
                                        <Column
                                            dataField="base_year"
                                            caption="Он"
                                            allowEditing={false}
                                            cssClass="custom"
                                            allowFiltering={false} width={80} alignment={"center"}
                                        >
                                        </Column>
                                        <Column
                                            dataField="base_level"
                                            caption="Түвшин"
                                            allowEditing={false}
                                            cssClass="custom"
                                            allowFiltering={false} width={80} alignment={"center"}
                                        >
                                        </Column>
                                    </Column>
                                    <Column
                                        dataField="target_level"
                                        caption="Зорилтот түвшин"
                                        allowEditing={false}
                                        cssClass="custom" alignment={"center"}
                                        allowFiltering={false} width={80}
                                    >
                                    </Column>
                                    <Column caption={'Мэдээллийн эх сурвалж'} visible={false}>
                                        <Column
                                            dataField="source_name"
                                            caption="Эх сурвалж" alignment={'center'}
                                            allowEditing={true}
                                            cssClass="custom"
                                            allowFiltering={false} //width={80}
                                            //editorOptions={{height: 100, mode: 'text'}}
                                        >
                                        </Column>
                                        <Column
                                            dataField="data_creater"
                                            caption="Боловсруулагч, хариуцагч байгууллага" alignment={'center'}
                                            allowEditing={true}
                                            cssClass="custom"
                                            allowFiltering={false} //width={80}
                                            //editorOptions={{height: 100, mode: 'text'}}
                                        >
                                        </Column>
                                    </Column>
                                </Column>
                            </Column>
                            <Column type="buttons" caption={"Үйлдэл"} width={'90'} fixed={true} fixedPosition={'right'} showInColumnChooser={false}>
                                <GridButton
                                    name={"edit"}
                                    icon={"detailslayout"}
                                    text={"Дэлгэрэнгүй"}
                                    hint={"Дэлгэрэнгүй"}
                                    visible={true}
                                    //visible={this.editable(this.props.proposal.budget_project_status_id, this.obt)}
                                    onClick={onClickEdit}
                                />
                            </Column>
                            <Summary>
                                <GroupItem
                                    column="id"
                                    summaryType="count"
                                />
                                {/*<TotalItem*/}
                                {/*    column="id"*/}
                                {/*    summaryType="count"*/}
                                {/*    displayFormat="Танд нийт {0} байгууллагын мэдээлэл харуулж байна"/>*/}
                            </Summary>
                            {/*    <GridButton cssClass='grid-button' icon={'trash'} onClick={(e)=>myBabyRef.current.instance.deleteRow(e.row.rowIndex)}/>*/}
                            {/*</Column>*/}
                            <Paging enabled={false}/>
                            <Export enabled={true} allowExportSelectedData={false}/>
                        </DataGrid>
                    </div>
                </div>
                {
                    showAddDialog && (
                        <Popup
                            visible={showAddDialog}
                            title={`Шалгуур үзүүлэлт`}
                            width={"100vw"}
                            height={"100vh"}
                            //fullScreen={true}
                            onHiding={() => onDialogHidden()}
                            resizeEnabled={true} restorePosition={true}
                            dragEnabled={true}
                            showTitle={true}
                            hideOnOutsideClick={true} enableBodyScroll={true}
                        >
                            <ScrollView width="100%" height="100%">
                                <CreateAgendaQuality
                                    agendaId={agendaId.current}
                                    orgId={orgId.current}
                                    onSavedCallBack={(e) => {
                                        setShowAddDialog(true);
                                        e.isChanged && setIsChanged(true)
                                    }}
                                    year={year.current}
                                />
                            </ScrollView>
                        </Popup>
                    )
                }
                {
                    modalAgenda && <Popup
                        visible={modalAgenda}
                        onHiding={() => {
                            setModalAgenda(false)
                        }}
                        hideOnOutsideClick={true}
                        height="auto" width={"80%"} maxHeight={'90vh'}
                        title={`Төсөл хөтөлбөр удирдах`}
                    >
                        <ScrollView width='100%' height='100%'>
                            <TreeList ref={agendaRef}
                                      dataSource={refAgendaData}
                                      id="refAgendaData"
                                      keyExpr="id" showBorders={true}
                                      parentIdExpr="parent_id"
                                      dataStructure="plain"
                                      onSaved={setRefAgendaQuality}
                                      wordWrapEnabled={true}
                                      showRowLines={true} columnAutoWidth={true}
                                      showColumnLines={true}
                                      onCellPrepared={onCellPreparedTreeList}
                                      paging={{enabled: false}}
                                      onInitNewRow={onInitNewRow} onEditorPreparing={onEditorPreparing}
                            ><Editing
                                mode="row"
                                allowUpdating={true}
                                allowDeleting={allowDeleting}
                                confirmDelete={true}
                                useIcons={true}
                                confirmSave={true}
                                allowAdding={allowAdding}
                                texts={{
                                    cancelAllChanges: 'Болих бүгд',
                                    cancelRowChanges: 'Болих',
                                    confirmDeleteMessage: 'Энэ хөтөлбөрийн мэдээллийг устгах уу?',
                                    confirmDeleteTitle: 'Баталгаажуулах',
                                    deleteRow: 'Устгах',
                                    editRow: 'Өөрчлөх',
                                    saveAllChanges: 'Хадгалах бүгд',
                                    saveRowChanges: 'Хадгалах',
                                    undeleteRow: 'Буцаах',
                                    validationCancelChanges: 'Баталгаажуулах болих',
                                }}
                            />
                                <Scrolling mode="standard"/>
                                <Column dataField="code" caption="Хөтөлбөр код" dataType={'number'} width={100} alignment={'left'}>
                                    <RequiredRule message={'Хөтөлбөрийн код оруулна уу'} />
                                    <ValidationRule type={'pattern'} pattern={/^\d{5}$/} message={"Хөтөлбөрийн код 5 урттай байна жишээ нь 12345"}/>
                                    <CustomRule
                                        type="custom"
                                        message={"Код давхардаж байна"}
                                        validationCallback={customValidation}
                                    />
                                </Column>
                                <Column dataField="name" caption="Хөтөлбөрийн нэр">
                                    <RequiredRule message={'Хөтөлбөрийн нэр оруулна уу'}/>
                                </Column>
                                <Column caption={'Хөтөлбөрийн хугацаа'} alignment={'center'}>
                                <Column dataField="period_type" caption="Төрөл" width={'150'}
                                        alignment={'center'} setCellValue={setStateValuePeriod_type}>
                                    <Lookup
                                        dataSource={agendaPeriodData}
                                        valueExpr="code" allowClearing={true}
                                        displayExpr="name"/>
                                </Column>
                                    <Column dataField="period_start_year" caption="Эхлэх он" width={'70'} dataType={'number'} alignment={'center'}
                                            editorOptions={{
                                                placeholder: "YYYY",
                                            }} setCellValue={setStateValue}
                                            // validationRules={[
                                            //     // {
                                            //     //     type: 'pattern',
                                            //     //     pattern: /^\\d{4}$/,
                                            //     //     message: 'Оны формат буруу байна жишээ нь 2024'
                                            //     // },
                                            //     // {
                                            //     //     type: "custom",
                                            //     //     validationCallback: (e) =>
                                            //     //         //console.log(e);
                                            //     //     !e.value && e.data.period_type,
                                            //     //     message: `Төрөл сонгоно уу`,
                                            //     // },
                                            // ]}
                                    >
                                        <CustomRule
                                            type="custom"
                                            validationCallback={validationPeriodStartYear}
                                        />
                                        <ValidationRule type={'pattern'} pattern={/^\d{4}$/} message={"Оны формат буруу байна жишээ нь 2025"}/>
                                    </Column>
                                    <Column dataField="period_end_year" caption="Дуусах он" width={'70'} dataType={'number'} alignment={'center'} editorOptions={{
                                        placeholder: "YYYY",
                                    }}> <CustomRule
                                        type="custom"
                                        validationCallback={validationPeriodEndYear}
                                    />
                                        <ValidationRule type={'pattern'} pattern={/^\d{4}$/} message={"Оны формат буруу байна жишээ нь 2025"}/>
                                    </Column>
                                </Column>
                                <Column dataField="status" caption="Төлөв" cellRender={statusRender} width={'100'}
                                        alignment={'center'}>
                                    <RequiredRule message={'Төлөв сонгоно уу'}/>
                                    <Lookup
                                        dataSource={statusData}
                                        valueExpr="id"
                                        displayExpr="name"/>
                                </Column>
                                <Column dataField="is_fiscal" caption="Фискалаас оруулсан эсэх" dataType={'boolean'} width={'100'}>
                                    {/*<RequiredRule message={'Хөтөлбөрийн нэр оруулна уу'}/>*/}
                                </Column>
                                <Column type="buttons">
                                    <TreeButton name="add"/>
                                    <TreeButton name="edit"/>
                                    <TreeButton name="delete"/>
                                </Column>
                            </TreeList>
                        </ScrollView>
                    </Popup>
                }
            </div>
        </React.Fragment>

    )
}

export default AgendaQuality;
