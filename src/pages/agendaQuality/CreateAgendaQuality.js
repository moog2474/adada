import React, {useEffect, useState, useRef, useContext} from "react";
import {
    DataGrid,
    Export,
    Column,
    Item,
    Paging,
    Lookup,
    Editing,
    Toolbar,
    RequiredRule,
    MasterDetail,
    Scrolling,
    CustomRule,
    Button as GridButton
} from "devextreme-react/data-grid";

import {Button} from "devextreme-react/button";
import notify from "devextreme/ui/notify";
import {UserContext} from "../../hooks/UserContext";
import LoadPanelComponent from "../budget/components/loadPanel";
import agendaQualityServices from "../../services/api/agendaQuality";
import ScrollView from "devextreme-react/scroll-view";
import {Popup} from "devextreme-react/popup";
import {CgEye, CgEyeAlt} from "react-icons/cg";
import {DropDownBox} from 'devextreme-react/drop-down-box';
import {TreeView} from 'devextreme-react/tree-view';
import {Badge} from 'antd';
import SingleTreeListAgendaQuality from "./components/SingleTreeListAgendaQuality";
import {DateBox} from "devextreme-react";
import moment from "moment";

const pendingChangeDirectData = [
    {
        "code": "нэмэгдүүлэх",
    },
    {
        "code": "бууруулах",
    },
    {
        "code": "хэвээр",
    }];
export default function CreateAgendaQuality(props) {
    const treeViewRef = null;
    const treeViewRef2 = null;
    const {user} = useContext(UserContext);
    // const yearList = Array.from({length: 7}, (_, i) => (new Date().getFullYear() + 2) - i).map(v => {
    //     return {year: v, value: v - 1}
    // });
    const myBabyRef = useRef(null);
    const [dataSource, setDataSource] = useState([]);
    const [orgDataSource, setOrgDataSource] = useState([]);
    const [indicatorData, setIndicatorData] = useState([]);
    const [agendaList, setAgendaList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [year, setYear] = useState(props.year ? `${props.year}` : `${new Date().getFullYear()}`);
    const [orgId, setOrgId] = useState(props.orgId ? props.orgId : user.organization.id);
    const [modalIndicator, setModalIndicator] = useState(false);
    const [visibleData, setVisibleData] = useState(false);
    const [agendaName, setAgendaName] = useState(null);
    const [agendaId, setAgendaId] = useState(props.agendaId ? props.agendaId : null);

    useEffect(() => {
        loadOrgDataSource();

    }, [year]);
    useEffect(() => {
        loadAndSetupAgenda();

    }, [orgId, year]);
    useEffect(() => {
        if (agendaId && orgId && year) {
            loadAgendaQualityIndicDataByOrgYear(year, agendaId, orgId);
        }
    }, [agendaId, orgId, year]);

    const treeViewItemSelectionChanged = (e) => {
        let a = e.component.getSelectedNodeKeys()
        setAgendaId(a[0])
    }
    const treeViewItemSelectionChanged2 = (e) => {
        //setAgendaId(null);
        let a = e.component.getSelectedNodeKeys()
        setOrgId(a[0]);
        //setAgendaId(null)

    }
    const onItemClick = (e) => {
        // check if node has children
        if (!e.itemData.parent_id) {
            // disable parent click (prevent expand/collapse)
            e.event.preventDefault();
            e.event.stopPropagation();

            // optional: show a message or do nothing
            // DevExpress.ui.notify("Parent click disabled", "info", 1000);
        }
    }
    const onItemExpanded = (e) => {
        // optional: prevent expansion programmatically
        if (!e.itemData.parent_id) {
            e.cancel = true;
        }
    }
    const treeItemAgenda = (item) => {
        return <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between',}}>
            <div>{item.code.substring(0, 6)} - {item.name}</div>
            <Badge
                className="site-badge-count-109"
                count={item.cnt} showZero={false}
                style={{backgroundColor: '#52c41a'}}
            />
        </div>
    }
    const treeItemAgenda2 = (item) => {
        return <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between',}}>
            <div>{item.name}</div>
            <Badge
                className="site-badge-count-109"
                count={item.cnt} showZero={false}
                style={{backgroundColor: '#52c41a'}}
            />
        </div>
    }
    const treeViewRender = () => {
        return (
            <TreeView dataSource={agendaList}
                      ref={treeViewRef}
                      dataStructure="plain"
                      keyExpr="id"
                      parentIdExpr="parent_id"
                      selectionMode="single"
                      displayExpr={'name'}
                      showCheckBoxesMode="none" //searchMode={'contains'} searchValue={'name'}
                      selectNodesRecursive={false}
                      itemRender={treeItemAgenda}
                      searchEnabled={true}
                      selectByClick={true}
                      onContentReady={syncTreeViewSelection}
                      onItemSelectionChanged={treeViewItemSelectionChanged}
                      onItemClick={onItemClick}
                      onItemExpanded={onItemExpanded}
            />

        );
    }
    const treeViewRender2 = () => {
        return (
            <TreeView dataSource={orgDataSource}
                      ref={treeViewRef2}
                      dataStructure="plain"
                      keyExpr="id"
                      parentIdExpr="parent_id"
                      selectionMode="single"
                      showCheckBoxesMode="none"
                      selectNodesRecursive={false}
                      displayExpr={'name'}
                      itemRender={treeItemAgenda2}
                      searchEnabled={true}
                      selectByClick={true}
                      onContentReady={syncTreeViewSelection2}
                      onItemSelectionChanged={treeViewItemSelectionChanged2}
                // onItemClick={onItemClick}
                // onItemExpanded={onItemExpanded}
            />

        );
    }
    const syncTreeViewSelection = (e) => {
        const treeView = (e.component.selectItem && e.component)
            || (treeViewRef && treeViewRef.instance);

        if (treeView) {
            if (e.value === null) {
                treeView.unselectAll();
            } else {
                const values = e.value || agendaId;
                treeView.selectItem(values);
            }
        }
        if (e.value !== undefined) {
            //valueA.current = e.value;
            setAgendaId(e.value)

        }

        //this.props.data.setValue(this.state.treeBoxValue);
    }
    const syncTreeViewSelection2 = (e) => {
        const treeView = (e.component.selectItem && e.component)
            || (treeViewRef2 && treeViewRef2.instance);

        if (treeView) {
            if (e.value === null) {
                treeView.unselectAll();
            } else {
                const values = e.value || orgId;
                treeView.selectItem(values);
            }
        }
        if (e.value !== undefined) {
            setAgendaId(null);
            setOrgId(e.value);
        }
    }
    const loadOrgDataSource = async () => {
        try {
            const result = await agendaQualityServices.getOrgList(year)
            // todo: check data.code === 200
            if (result.code === 200) {
                setOrgDataSource(result.data);
                await loadAndSetupAgenda();
            }
            if (typeof props.onSavedCallBack === "function") {
                props.onSavedCallBack({isChanged: false}); // closes the popup
            }

        } catch (e) {
            console.log('loadAndSetupAgenda', e)
        }
    };
    const loadAndSetupAgenda = async () => {
        try {
            const result = await agendaQualityServices.getAgenda(year, orgId)
            // todo: check data.code === 200
            if (result.code === 200) {
                setAgendaList(result.data);
                //console.log('props.agendaId', props.agendaId);
                // CASE: EDIT
                //console.log('props', props);
                // if (props.agendaId ) {
                //     valueA.current =  props.agendaId;
                //     setYear(props.year)
                //     // setAgendaId(props.agendaId)
                //     // await loadAgendaQualityIndicDataByOrgYear(props.year, props.agendaId, props.orgId);
                // }
            }

        } catch (e) {
            console.log('loadAndSetupAgenda', e)
        }
    };
    const loadAgendaQualityIndicDataByOrgYear = async (year, agId, orgId) => {
        try {
            setIsLoading(true);
            //console.log('year, agId, orgId', year, agId, orgId)
            const req1 =  agendaQualityServices.getAgendaQualityIndicDataByOrgYear(year, agId, orgId);
            const req2 =  agendaQualityServices.getAgendaQualityIndicator(agId);
            await Promise.all([
                req1, req2
            ])
                .then((res) => {
                    setIndicatorData(res[1].data);
                    setDataSource(res[0].data);
                })

            return setIsLoading(false);
        } catch (e) {
            console.error(e);
        }
    }
    const loadAgendaQualityIndicData = async (agId) => {
        try {
            //setIsLoading(true);
            const result2 = await agendaQualityServices.getAgendaQualityIndicator(agId);
            setIndicatorData(result2.data);
            //return setIsLoading(false);
        } catch (e) {
            console.error(e);
        }
    }
    const onCellPreparedHandler = (e) => {
        e.cellElement.style.fontFamily = 'Segoe UI'
        if (e.rowType === 'header') {
            e.cellElement.style.color = "#15186A"
            e.cellElement.style.backgroundColor = "#EEF0F4"
            e.cellElement.style.fontWeight = "bold";
            e.cellElement.style.textAlign = 'center'
            e.cellElement.style.verticalAlign = 'middle'
            e.cellElement.style.borderColor = "#D4DCEC";
        }
        if (e.rowType === 'group') {
            e.cellElement.style.backgroundColor = '#fff'
            e.cellElement.style.color = 'black'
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
    // const getFilteredIndicator = (options) => ({
    //     store: indicatorData,
    //     filter: options.data ? ['parent_id', '=', options.data.agenda_quality_parent_id] : null,
    // });

    function setStateValue(rowData, value) {
        if(value && value.length > 0) {
            let parent_id = indicatorData.filter((element) => element.id === value[0])[0]['parent_id'] || null;
            rowData.agenda_quality_id = value[0];
            rowData.agenda_quality_parent_id = parent_id;
            let measure_unit = indicatorData.filter((element) => element.id === value[0])[0]['measurement_unit'] || null;
            let measurement_name = indicatorData.filter((element) => element.id === value[0])[0]['measurement_name'] || null;
            let pending_change_direction = indicatorData.filter((element) => element.id === value[0])[0]['pending_change_direction'] || null;
            if (measure_unit !== '' && measure_unit) rowData.measure_unit = measure_unit;
            if (measurement_name !== '' && measurement_name) rowData.measurement_name = measurement_name;
            if (pending_change_direction !== '' && pending_change_direction) rowData.pending_change_direction = pending_change_direction;
        }

     //this.defaultSetCellValue?.(rowData, value);
    }
    const onToolbarPreparing = (e) => {
        let toolbarItems = e.toolbarOptions.items;

        toolbarItems.forEach(function (item) {

        });
    };
    const setAgendaQualityIndicator = async (e, parentId) => {
        if (e.changes && e.changes.length !== 0) {
            if (e.changes[0].type === "update") {
                try {
                    //console.log('e.changes[0].data', e.changes[0].data);
                    await agendaQualityServices.updateAgendaQualityIndicator(e.changes[0].data);
                    await loadAgendaQualityIndicData(agendaId);
                    notify('Амжилттай хадгалагдлаа', "success", 2000);
                } catch (e) {
                    notify('Засварлалтыг хадгалах явцад алдаа гарлаа', "error", 2000);
                }
            } else if (e.changes[0].type === "insert") {
                try {
                    delete e.changes[0].data.id;
                    e.changes[0].data.agenda_id = agendaId;
                    e.changes[0].data.agenda_year = year;
                    e.changes[0].data.parent_id = parentId;
                    await agendaQualityServices.addAgendaQualityIndicator(e.changes[0].data);
                    await loadAgendaQualityIndicData(agendaId);
                    notify('Амжилттай үүслээ', "success", 2000);
                } catch (e) {
                    notify('Шинээр үүсэх явцад алдаа гарлаа', "error", 2000);
                }

            } else if (e.changes[0].type === "remove") {
                try {
                    await agendaQualityServices.removeAgendaQualityIndicator(e.changes[0].key);
                    await loadAgendaQualityIndicData(agendaId);
                    notify('Амжилттай устгагдлаа', "success", 2000);
                } catch (e) {
                    notify('алдаа гарлаа', "error", 2000);
                }
            }
        }

    }
    const setAgendaQualityIndicData = async (e) => {
        if (e.changes && e.changes.length !== 0) {
            try {
                let changeData = [];
                for (let c of e.changes) {
                    let data = {};
                    if (c.type === 'insert') {
                        data.org_id = orgId;
                        data.agenda_id = agendaId;
                        data.start_of_ancestry = user.start_of_ancestry;
                        data.agenda_quality_id = c.data.agenda_quality_id;
                        data.measure_unit = c.data.measure_unit;
                        data.base_year = c.data.base_year;
                        data.base_level = c.data.base_level;
                        data.budget_year = year;
                        data.target_level = c.data.target_level;
                        data.source_name = c.data.source_name;
                        data.measurement_name = c.data.measurement_name;
                        data.data_creater = c.data.data_creater;
                        data.pending_change_direction = c.data.pending_change_direction;
                        data.status = 1;
                        data.created_user_id = user.id;
                        data.type = 'insert';
                        changeData.push(data);
                    } else if (c.type === 'update') {
                        data.id = c.data.id;
                        data.org_id = orgId;
                        data.agenda_id = agendaId;
                        data.start_of_ancestry = user.start_of_ancestry;
                        data.agenda_quality_id = c.data.agenda_quality_id;
                        data.measure_unit = c.data.measure_unit;
                        data.base_year = c.data.base_year;
                        data.base_level = c.data.base_level;
                        data.budget_year = year;
                        data.target_level = c.data.target_level;
                        data.source_name = c.data.source_name;
                        data.measurement_name = c.data.measurement_name;
                        data.data_creater = c.data.data_creater;
                        data.pending_change_direction = c.data.pending_change_direction;
                        data.status = 1;
                        data.updated_user_id = user.id;
                        data.updatedAt = Date.now();
                        data.type = 'update';
                        changeData.push(data);
                    } else if (c.type === 'remove') {
                        data.id = c.key.id;
                        data.type = 'remove';
                        changeData.push(data);
                    }
                }
                await agendaQualityServices.mergeAgendaQualityIndicData(changeData);
                await loadAgendaQualityIndicDataByOrgYear(year, agendaId, orgId);
                await loadOrgDataSource();
                notify('Амжилттай хадгалагдлаа', "success", 2000);
                if (typeof props.onSavedCallBack === "function") {
                    props.onSavedCallBack({isChanged: true}); // closes the popup
                }
            } catch (e) {
                notify('Засварлалтыг хадгалах явцад алдаа гарлаа', "error", 2000);
            }

        }

    }
    const allowAdding = (e) => e.row.data.parent_id === null;
    const allowDeleting = (e) => e.row.data.check_delete;
    const renderDetail = (props) => {
        const {id} = props.data;
        return (
            <div>
                <DataGrid
                    id="indicatorData"
                    dataSource={indicatorData.filter((e) => e.parent_id === id)}
                    keyExpr="id"
                    showBorders={true}
                    showColumnLines={false}
                    showRowLines={true}
                    wordWrapEnabled={true}
                    allowColumnResizing={true}
                    paging={{
                        enabled: false
                    }}
                    onCellPrepared={onCellPreparedHandler}
                    onSaved={(e => setAgendaQualityIndicator(e, id))}
                >
                    <Column dataField="name" caption="Шалгуур үзүүлэлт">
                        <RequiredRule message={'Шалгуур үзүүлэлт оруулна уу'}/>
                    </Column>
                    <Column dataField="measurement_name" caption="Хэмжих зүйл" alignment={'center'}>
                        <RequiredRule message={'Хэмжих зүйл оруулна уу'}/>
                    </Column>
                    <Column dataField="measurement_unit" caption="Хэмжих нэгж" alignment={'center'}>
                        <RequiredRule message={'Хэмжих нэгж оруулна уу'}/>
                    </Column>
                    <Column dataField="pending_change_direction" caption="Хүлээгдэж буй өөрчлөлтийн чиглэл"
                            alignment={'center'}>
                        <RequiredRule message={'Хүлээгдэж буй өөрчлөлтийн чиглэл сонгоно уу'}/>
                        <Lookup
                            //allowClearing={true}
                            dataSource={pendingChangeDirectData}
                            valueExpr="code"
                            displayExpr="code"/>
                    </Column>
                    <Editing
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
                            confirmDeleteMessage: 'Энэ шалгуур үзүүлэлт, хүрэх үр дүн мэдээллийг устгах уу?',
                            confirmDeleteTitle: 'Баталгаажуулах',
                            deleteRow: 'Устгах',
                            editRow: 'Өөрчлөх',
                            saveAllChanges: 'Хадгалах бүгд',
                            saveRowChanges: 'Хадгалах',
                            undeleteRow: 'Буцаах',
                            validationCancelChanges: 'Баталгаажуулах болих',
                        }}
                    />
                </DataGrid>
            </div>
        );
    };
    const customValidationDesc = (params) => {
        if (params.value !== undefined && params.value) {
            let s = params.value.length;
            params.rule.message = `500 тэмдэгтээс ихгүй байна`
            return s < 500
        } else {
            return 0 === 0
        }
    }
    const onEditorPreparing = (e) => {
        if (['source_name','data_creater'].includes(e.dataField) && e.parentType === "dataRow") {
            const defaultValueChangeHandler = e.editorOptions.onValueChanged;
            e.editorName = "dxTextArea"; // Change the editor's type
            e.editorOptions.maxSize = 500;
            e.editorOptions.onValueChanged = function (args) {
                defaultValueChangeHandler(args);
            }
        }
    }
    return (
        <div height="100%" width="100%" style={{backgroundColor: "#fff"}}>
            <LoadPanelComponent
                shadingColor="rgba(0,0,0,0.4)"
                position={'center'}
                showPane={false}
                visible={isLoading}
                message=""
            />
            <div style={{display: 'flex', flexDirection: 'column'}}>
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: 'flex-start',
                    gap: 5,
                    flexDirection: 'row'
                }}>
                    <div>
                        {/*<SelectBox*/}
                        {/*    label={'Төсвийн он'}*/}
                        {/*    labelMode={'floating'}*/}
                        {/*    placeholder={'сонгох'}*/}
                        {/*    items={yearList}*/}
                        {/*    displayExpr={"year"}*/}
                        {/*    valueExpr={"year"}*/}
                        {/*    value={year}*/}
                        {/*    onValueChanged={e => {*/}
                        {/*        setYear(e.value);*/}
                        {/*        setAgendaId(null)*/}
                        {/*    }}*/}
                        {/*    width={'7rem'}/>*/}
                        <DateBox
                            width={'7rem'}
                            //height={40}
                            label={'Төсвийн он'}
                            labelMode={'floating'}
                            value={year}
                            defaultValue={year}
                            type='date'
                            stylingMode='outlined'
                            //disabledDates={disableWeekends}
                            displayFormat={(date) => {
                                return moment(date).format('YYYY')
                            }}
                            onValueChanged={(e) => {
                                setYear(moment(e.value).format('YYYY'))
                            }}
                            calendarOptions={{
                                zoomLevel: "decade",
                                maxZoomLevel: 'decade',
                                minZoomLevel: 'decade'
                            }}
                            // style={{fontSize: 14}}
                        />
                    </div>
                    <div style={{width: 'calc(100%/2 - 5rem)'}}>
                        <DropDownBox
                            value={orgId}
                            valueExpr="id" labelMode={'floating'} label={'Байгууллага'}
                            //inputAttr={ownerLabel}
                            displayExpr={'name'}
                            placeholder="Сонголт хийх..."
                            showClearButton={true}
                            dataSource={orgDataSource}
                            onValueChanged={syncTreeViewSelection2}
                            //onOptionChanged={onTreeBoxOpened}
                            contentRender={treeViewRender2}
                        />
                    </div>
                    <div style={{width: 'calc(100%/2 - 5rem)'}}>
                        <DropDownBox
                            value={agendaId}
                            valueExpr="id" labelMode={'floating'} label={'Төсөл хөтөлбөр'}
                            //inputAttr={ownerLabel}
                            displayExpr={(item) => {
                                return item && `${item.code.substring(0, 6)} - ${item.name}`
                            }}
                            placeholder="Сонголт хийх..."
                            showClearButton={true}
                            dataSource={agendaList}
                            onValueChanged={syncTreeViewSelection}
                            //onOptionChanged={onTreeBoxOpened}
                            contentRender={treeViewRender}
                        />
                    </div>
                </div>
                <div className="row" style={{
                    display: "flex",
                    justifyContent: 'space-between', width: '100%'
                }}>

                </div>
            </div>
            {
                agendaId && orgId && year &&
                <div className="card" style={{padding: 10, marginTop: 20}}>
                    <DataGrid
                        ref={myBabyRef}
                        dataSource={dataSource}
                        onSaved={setAgendaQualityIndicData}
                        //keyExpr={"id"}
                        onEditorPreparing={onEditorPreparing}
                        showBorders={true}
                        showColumnLines={true}
                        showRowLines={true}
                        onCellPrepared={onCellPreparedHandler}
                        wordWrapEnabled={visibleData}
                        allowColumnResizing={true}
                        paging={{
                            enabled: false
                        }}
                        height={'90vh'} onToolbarPreparing={onToolbarPreparing}
                        //onExporting={onExporting}
                    > <Scrolling useNative={false} scrollByContent={true} showScrollbar={'always'}/>
                        <Toolbar location="before" >
                            <Item name={'addRowButton'}/>
                            {/*<Item name="exportButton"*/}
                            {/*      render={(e) => {*/}
                            {/*          return <Button*/}
                            {/*              onClick={e.options.onClick}*/}
                            {/*              icon="xlsxfile"*/}
                            {/*              style={{ color: "#00ff00" }}>*/}
                            {/*          </Button>*/}
                            {/*      }}*/}
                            {/*/>*/}
                            <Item visible={true} name="saveButton" widget="dxButton"
                                  options={{icon: "save", text: "Хадгалах"}}/>
                            <Item name="revertButton" widget="dxButton" options={{icon: "revert", text: "Болих"}}/>
                            <Item>
                                <Button
                                    icon={'add'}
                                    type="default" //style={{marginLeft: "0.5em"}}
                                    onClick={() => {
                                        let r = agendaList.filter(e => e.id === agendaId)[0];
                                        setAgendaName(r.code + '-' + r.name);
                                        setModalIndicator(!modalIndicator)
                                    }}
                                    id="approvedSchedule" text={'Хөтөлбөрийн зорилт, хүрэх үр дүн,шалгуур'}
                                    hint="Хөтөлбөрийн зорилт, хүрэх үр дүн,шалгуур"
                                />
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
                            </Item>
                        </Toolbar>
                        <Column caption={'А. ХӨТӨЛБӨРИЙН ЗОРИЛТ, ХҮРЭХ ҮР ДҮН'}>
                            <Column
                                dataField="rn"
                                caption="№"
                                allowEditing={false}
                                cssClass="custom"
                                allowFiltering={false} alignment={'center'} width={40}
                            >
                            </Column>
                            <Column
                                dataField="agenda_quality_parent_id"
                                caption="Хөтөлбөрийн хүрэх үр дүн"
                                allowEditing={false} alignment={'left'}
                                cssClass="custom"  minWidth={200}
                                //width="auto"
                                allowFiltering={false}
                                //setCellValue={setStateValue}
                                //editCellComponent={SingleTreeListAgendaQuality}
                            >
                                <Lookup dataSource={indicatorData} valueExpr="id"
                                        displayExpr={'name'}  />
                                <RequiredRule message={'Хөтөлбөрийн зорилт, хүрэх үр дүн оруулна уу'}/>
                            </Column>
                        </Column>
                        <Column caption={'Б. ХҮРЭХ ҮР ДҮНГИЙН ШАЛГУУР ҮЗҮҮЛЭЛТ'}>
                            <Column
                                dataField="rn2"
                                caption="№"
                                allowEditing={false}
                                cssClass="custom"
                                allowFiltering={false} alignment={'center'} width={40}
                            >
                            </Column>
                            <Column caption={'Үр дүнгийн шалгуур үзүүлэлт'}>
                                <Column
                                    dataField="agenda_quality_id"
                                    caption="Шалгуур үзүүлэлт"
                                    allowEditing={true}
                                    cssClass="custom" alignment={'left'}
                                    allowFiltering={false}
                                    setCellValue={setStateValue}
                                    editCellComponent={SingleTreeListAgendaQuality}
                                    minWidth={220}
                                >
                                    {/*<Lookup dataSource={getFilteredIndicator} valueExpr="id" displayExpr={'name'}/>*/}
                                    <Lookup dataSource={indicatorData} valueExpr="id"
                                            displayExpr={'name'}  />
                                    <RequiredRule message={'Шалгуур үзүүлэлт сонгоно уу'}/>
                                </Column>
                                <Column
                                    dataField="measurement_name"
                                    caption="Хэмжих зүйл"
                                    allowEditing={true} alignment={'center'}
                                    cssClass="custom"
                                    allowFiltering={false} width={120}
                                >
                                </Column>
                                <Column
                                    dataField="measure_unit"
                                    caption="Хэмжих нэгж"
                                    allowEditing={true} alignment={'center'}
                                    cssClass="custom"
                                    allowFiltering={false} width={100}
                                >
                                </Column>
                                <Column dataField="pending_change_direction" caption="Хүлээгдэж буй өөрчлөлтийн чиглэл"
                                        alignment={'center'} allowFiltering={false} width={120}>
                                    <Lookup
                                        //allowClearing={true}
                                        dataSource={pendingChangeDirectData}
                                        valueExpr="code"
                                        displayExpr="code"/>
                                </Column>
                            </Column>
                            <Column caption={'Шалгуур үзүүлэлтийн хүрээ'}>
                                <Column caption={'Суурь'}>
                                    <Column
                                        dataField="base_year"
                                        caption="Он"
                                        allowEditing={true} dataType={'number'}
                                        cssClass="custom"
                                        allowFiltering={false} width={70}
                                        editorOptions={{
                                            // mask: "0000", // 4 digits
                                            // maskRules: { "0": /[0-9]/ },
                                            // useMaskedValue: true,
                                            placeholder: "YYYY",
                                        }}
                                        validationRules={[
                                            { type: "required", message: "Суурь он оруулна уу" },
                                            {
                                                type: "custom",
                                                validationCallback: (e) =>
                                                    e.value >= year - 4  && e.value < year,
                                                message: `Суурь он ${year - 4} - ${year - 1} хооронд байна`,
                                            },
                                        ]}
                                    >
                                        {/*<ValidationRule type={'pattern'} pattern={/^\d{4}$/} message={"Оны формат буруу байна жишээ нь 2024"}/>*/}
                                    </Column>
                                    <Column
                                        dataField="base_level"
                                        caption="Түвшин" dataType={'number'}
                                        allowEditing={true} alignment={'right'}
                                        cssClass="custom"
                                        allowFiltering={false} width={80}
                                    >
                                    </Column>
                                </Column>
                                <Column
                                    dataField="target_level"
                                    caption="Зорилтот түвшин" alignment={'right'}
                                    allowEditing={true} dataType={'number'}
                                    cssClass="custom"
                                    allowFiltering={false} width={80}
                                >
                                </Column>
                                <Column caption={'Мэдээллийн эх сурвалж'}>
                                    <Column
                                        dataField="source_name"
                                        caption="Эх сурвалж" alignment={'center'}
                                        allowEditing={true}
                                        cssClass="custom"
                                        allowFiltering={false} width={120}
                                        editorOptions={{height: 100, mode: 'text'}}
                                    >
                                        <CustomRule
                                            type="custom"
                                            message={"500 тэмдэгтээс ихгүй байна"}
                                            validationCallback={customValidationDesc}
                                        />
                                    </Column>
                                    <Column
                                        dataField="data_creater"
                                        caption="Боловсруулагч, хариуцагч байгууллага" alignment={'center'}
                                        allowEditing={true}
                                        cssClass="custom" width={120}
                                        allowFiltering={false} //width={80}
                                        editorOptions={{height: 100, mode: 'text'}}
                                    ><CustomRule
                                        type="custom"
                                        message={"500 тэмдэгтээс ихгүй байна"}
                                        validationCallback={customValidationDesc}
                                    />
                                    </Column>
                                </Column>
                            </Column>
                        </Column>
                        <Column type="buttons" fixed={true} fixedPosition={'right'} showInColumnChooser={false}>
                            <GridButton
                                name={"delete"}
                                icon={"trash"}
                                text={"Устгах"}
                                hint={"Устгах"}
                                visible={true}
                            />
                        </Column>
                        <Editing
                            mode="batch"
                            allowUpdating={true}
                            allowAdding={true}
                            allowDeleting={true}
                            confirmDelete={true}
                            useIcons={true}
                            texts={{
                                addRow: 'Шинээр нэмэх',
                                cancelAllChanges: 'Болих бүгд',
                                cancelRowChanges: 'Болих',
                                confirmDeleteMessage: 'Энэхүү мэдээллийг устгах уу?',
                                confirmDeleteTitle: 'Баталгаажуулах',
                                deleteRow: 'Устгах',
                                editRow: 'Өөрчлөх',
                                saveAllChanges: 'Хадгалах бүгд',
                                saveRowChanges: 'Хадгалах',
                                undeleteRow: 'Буцаах',
                                validationCancelChanges: 'Баталгаажуулах болих',
                            }}
                            // confirmSave = {true}
                        />

                        <Paging enabled={false}/>
                        <Export enabled={false} allowExportSelectedData={false}/>
                    </DataGrid>
                </div>
            }
            {
                modalIndicator && <Popup
                    visible={modalIndicator}
                    onHiding={() => setModalIndicator(false)}
                    hideOnOutsideClick={true}
                    height="auto" width={"60%"} maxHeight={'90vh'} closeOnOutsideClick={true}
                    title={`"${agendaName}" хөтөлбөрийн зорилт, хүрэх үр дүн удирдах`}
                >
                    <ScrollView width='100%' height='100%'>
                        <DataGrid
                            id="indicatorData"
                            dataSource={indicatorData.filter((e) => e.parent_id === null)}
                            keyExpr="id"
                            showBorders={true}
                            showColumnLines={false}
                            showRowLines={true}
                            wordWrapEnabled={true}
                            allowColumnResizing={true}
                            onSaved={(e => setAgendaQualityIndicator(e, null))}
                            paging={{
                                enabled: false
                            }}
                            onCellPrepared={onCellPreparedHandler}
                        >
                            <Column dataField="name" caption="Хөтөлбөрийн зорилт, хүрэх үр дүн">
                                <RequiredRule message={'Хөтөлбөрийн зорилт, хүрэх үр дүн оруулна уу'}/>
                            </Column>
                            <MasterDetail
                                enabled={true}
                                render={renderDetail}
                            />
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
                                confirmDeleteMessage: 'Энэ Хөтөлбөрийн зорилт, хүрэх үр дүн мэдээллийг устгах уу?',
                                confirmDeleteTitle: 'Баталгаажуулах',
                                deleteRow: 'Устгах',
                                editRow: 'Өөрчлөх',
                                saveAllChanges: 'Хадгалах бүгд',
                                saveRowChanges: 'Хадгалах',
                                undeleteRow: 'Буцаах',
                                validationCancelChanges: 'Баталгаажуулах болих',
                            }}
                        />
                        </DataGrid>

                    </ScrollView>
                </Popup>
            }
        </div>
    )
}