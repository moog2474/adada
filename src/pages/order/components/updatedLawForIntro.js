import React, {useState, useEffect, useRef, useContext} from "react";
import DataGrid, {
    Column,
    Editing,
    Popup as DataGridPopup,
    Form, FilterRow, Pager, Paging,
} from "devextreme-react/data-grid";
import {
    Item,
    Label,
    PatternRule,
    RequiredRule as RequiredRuleForm,
} from "devextreme-react/form";
import List from "devextreme-react/list";
import ArrayStore from "devextreme/data/array_store";
import {Template} from "devextreme-react/core/template";
import {Popup} from "devextreme-react/popup";
import notify from "devextreme/ui/notify";
import FileUploader from "devextreme-react/file-uploader";
import lawServices from "../../../services/api/law";
import FileServices from "../../../services/api/file";
import _ from "lodash";
import lawIcon1 from "../../../assets/imgs/lawIcon2.png";
import '../static/style.css'
import {UserContext} from "../../../hooks/UserContext";
import OrganizationService from "../../../services/api/organization";
import LoadPanelComponent from "../../budget/components/loadPanel";
import {urlServer} from "../../../shared/lib/request";
import strategy_icon from "../../../assets/imgs/structureIcon2.png";
import ScrollView from "devextreme-react/scroll-view";
import SelectBox from "devextreme-react/select-box";
import EmptyData from "../../budget/components/empty";

const UpdatedLawForIntro = ({admin}) => {
    const [counts, setCounts] = useState([]);
    const [selectedKey, setSelectedKey] = useState([]);
    const [currentData, setCurrentData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [subLoader, setSubLoader] = useState(false);
    const [link, setLink] = useState(null);
    const [popUpModal, setPopUpModal] = useState(false);
    const [docTypes, setDocTypes] = useState([]);
    const [lawOrgList, setLawOrgList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [cstmText, setCstmText] = useState("Дугаар");
    const [invisible, setInvisible] = useState(true);
    const [data, setData] = useState()
    const fileRef = useRef();
    const {user} = useContext(UserContext);
    const [banner, setBanner] = useState([]);
    const [pageIndex, setPageIndex] = useState(0);
    const [filePopUpModal, setFilePopUpModal] = useState(false);
    const [fileExtention, setFileExtention] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [orgs, setOrgs] = useState([]);
    const [chosenValue, setChosenValue] = useState(user.organization.obt_id == 1 ? user.organization.id : (user.organization.obt_id == 3 && user.organization.parent_id == user.start_of_ancestry ? user.organization.id : (user.organization.obt_id == 2 ? (user.start_of_ancestry !== user.organization.parent_id ? user.organization.parent_id : user.organization.id) : user.organization.parent_id)));
    const groupBy = (array, key) => {
        return array.reduce((result, currentValue) => {
            (result[currentValue[key]] = result[currentValue[key]] || []).push(currentValue)
            return result
        }, {});
    }
    const loadGroupedLawCounts = async (orgId) => {
        setLoading(true);
        const docTypes = (await lawServices.getDocTypes(orgId === undefined ? chosenValue : orgId)).data;
        setDocTypes(docTypes);
        let data = (await lawServices.getLawByGroup(orgId === undefined ? chosenValue : orgId)).data;
        //console.log('data', data);
        let filteredData = await groupBy(data, "law_doc_type")
        setData(filteredData)
        let rOptions = {
            store: new ArrayStore({
                data: docTypes,
                key: "law_doc_type",
            }),
        };
        // setSelectedKey([docTypes && docTypes[0] && docTypes[0].law_doc_type]);
        setCounts(rOptions);

        if (docTypes && docTypes[0] && docTypes[0].law_doc_type) {
            let m = await filteredData[docTypes[0].law_doc_type]
            setCurrentData(m);
            setSelectedKey(docTypes[0].law_doc_type)
        }
        //Баннер дуудаж харуулах
        let result = await OrganizationService.getFileNameStateStructure(user.organization.id);
        setBanner(result.data[0])
        setLoading(false);
    };

    const getLawOrgList = async () => {
        const lawOrgList = await lawServices.getFilteredParentOrg();
        setOrgs(lawOrgList.data);
    };

    const fileChangeHandler = (e) => {
        fileRef.current = e.value;
    };

    const fileCell = () => {
        return (
            <div style={{border: "1px solid #d3d3d3", margin: "20px 20px 0 20px"}}>
                <FileUploader
                    onValueChanged={fileChangeHandler}
                    selectButtonText="Файл сонгох"
                    labelText=""
                    accept="*"
                    uploadMode="useForm"
                />
            </div>
        );
    };
    //admin ? 10 : 15
    const orderRender = (data) => {
        return <div style={{color: "#171010"}}>{pageIndex * (admin ? 10 : 15) + data.rowIndex + 1}</div>;
    };

    const renderListItem = (data) => {
        return (
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "5px",
                    width: "100%",
                    height: "100%",
                    wordBreak: "break-word",
                }}
            >
                <svg
                    t="1644386339421"
                    className="icon"
                    viewBox="0 0 1024 1024"
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    p-id="2286"
                    width="25px"
                    height="25px"
                >
                    <path
                        d="M454.393489 253.760326h383.973958c15.00061 0 28.75117 5.000203 38.959918 13.125534 11.4588 9.16704 18.542421 22.084232 18.542421 36.459817v107.296032h-38.334893l-691.278128-1.041709H127.921872v-106.462665c0-14.583927 7.083622-27.292777 18.542421-36.459817 10.208749-8.125331 23.959308-13.125534 38.959919-13.125534h38.334893v-29.376196c0-10.625432 4.375178-20.209156 11.250458-27.292777 7.083622-7.083622 16.667345-11.4588 27.292777-11.458799h153.547914c10.625432 0 20.209156 4.375178 27.292778 11.458799 6.87528 7.083622 11.250458 16.667345 11.250457 27.292777v29.584538z"
                        fill="#F9A825"
                        p-id="2287"
                    ></path>
                    <path
                        d="M185.632553 320.013021h652.943235c15.625636 0 30.001221 6.250254 40.418312 16.459003 10.625432 10.208749 17.084028 24.584334 17.084028 40.20997v405.224822c0 15.625636-6.458596 29.792879-17.084028 40.209969-10.417091 10.208749-24.792675 16.459003-40.418312 16.459003H185.632553c-15.625636 0-30.001221-6.250254-40.418311-16.459003-10.625432-10.208749-17.084028-24.584334-17.084028-40.209969V376.681994c0-15.625636 6.458596-29.792879 17.084028-40.20997 10.417091-10.208749 24.584334-16.459003 40.418311-16.459003z"
                        fill="#FBC02D"
                        p-id="2288"
                    ></path>
                </svg>
                <span style={{marginLeft: "10px"}}>
          {data.name}{/*-{data.count}*/}
        </span>
            </div>
        );
    };
    // console.log(selectedKey)
    const renderCell = (options) => {
        return (
            <div
                className="law-bnt-style"
                style={{paddingRight: 20}}
                onClick={() => openModal(options.data.legal_url)}
            >
                {
                    options.data.legal_url ? <img
                        loading="lazy"
                        src={lawIcon1}
                        style={{width: "auto", height: "20px"}}
                    /> : ''
                }

            </div>

            // <div>
            //     <svg onClick={() => openModal(options.data.legal_url)} t="1644575122617" className="icon"
            //          viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2550" width="25"
            //          height="25">
            //         <path
            //             d="M810.666667 0H213.333333C142.613333 0 85.333333 57.28 85.333333 128v768c0 70.72 57.28 128 128 128h597.333334c70.72 0 128-57.28 128-128V128c0-70.72-57.28-128-128-128z m42.666666 896c0 23.573333-19.093333 42.666667-42.666666 42.666667H213.333333c-23.573333 0-42.666667-19.093333-42.666666-42.666667V128c0-23.573333 19.093333-42.666667 42.666666-42.666667h597.333334c23.573333 0 42.666667 19.093333 42.666666 42.666667v768zM682.666667 725.333333H341.333333a42.666667 42.666667 0 0 0 0 85.333334h341.333334a42.666667 42.666667 0 0 0 0-85.333334z m0-170.666666H341.333333a42.666667 42.666667 0 0 0 0 85.333333h341.333334a42.666667 42.666667 0 0 0 0-85.333333z m0-170.666667H341.333333a42.666667 42.666667 0 0 0 0 85.333333h341.333334a42.666667 42.666667 0 0 0 0-85.333333z m-341.333334-85.333333h170.666667a42.666667 42.666667 0 0 0 0-85.333334H341.333333a42.666667 42.666667 0 0 0 0 85.333334z"
            //             p-id="2551" fill="#1452b4"></path>
            //     </svg>
            //     {/*<a href={options.data.legal_url} target="_blank">харах</a>*/}
            // </div>
        );
    };

    const downloadCell = (data) => {
        return (
            <div>
                {data.value ? (
                    <a href={"/api/file/" + data.value} download>
                        <svg
                            t="1646982531282"
                            className="icon"
                            viewBox="0 0 1024 1024"
                            version="1.1"
                            xmlns="http://www.w3.org/2000/svg"
                            p-id="2170"
                            width="20"
                            height="20"
                        >
                            <path
                                d="M1024 896v128H0v-320h128v192h768v-192h128v192zM576 554.688L810.688 320 896 405.312l-384 384-384-384L213.312 320 448 554.688V0h128v554.688z"
                                fill="#1452B4"
                                p-id="2171"
                            ></path>
                        </svg>
                    </a>
                ) : (
                    <svg
                        t="1647336550633"
                        className="icon"
                        viewBox="0 0 1024 1024"
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        p-id="2170"
                        width="20"
                        height="20"
                    >
                        <path
                            d="M1024 896v128H0v-320h128v192h768v-192h128v192zM576 554.688L810.688 320 896 405.312l-384 384-384-384L213.312 320 448 554.688V0h128v554.688z"
                            fill="#cdcdcd"
                            p-id="2171"
                        ></path>
                    </svg>
                )}
            </div>
        );
    };

    const itemClickWorld = async (e) => {
        const currentItem = e.itemData;
        const key = await currentItem.law_doc_type
        // console.log("key",key)
        setSelectedKey(key)

        if (currentItem.law_doc_type === 1) {
            setCstmText("Тушаалын дугаар");
        } else if (currentItem.law_doc_type === 5) {
            setCstmText("Засгийн газрын тогтоолын дугаар");
        } else {
            setCstmText("Дугаар");
        }
        if (currentItem.law_doc_type === 6) {
            setInvisible(false);
        } else {
            setInvisible(true);
        }
        // setCurrentData([]);
        setSubLoader(true);
        let cType = currentItem.law_doc_type
        let m = data[cType]//cType === 10 || cType === 1 || cType === 12 || cType === 6 || cType === 11 || cType === 5 ? data[cType] : data[cType].filter((item) => item.org_id === user.org_id)
        // setCurrentData(m);
        // let m = data[key]
        setCurrentData(m);
        setPageIndex(0);
        setSubLoader(false);
    };

    const hideInfo = () => {
        setPopUpModal(false);
    };

    const openModal = (data) => {
        setLink(data);
        setPopUpModal(true);
    };

    const fileSubmit = async () => {
        try {
            let data = new FormData();
            data.append("file", fileRef.current[0]);
            const res = await FileServices.uploadFile(data);
            return _.toNumber(res.data.id);
        } catch (e) {
            // console.log(e);
            return notify("Алдаатай Файл байна!", "warning", 3000);
        }
    };

    const handleLawUpdate = async (data) => {
        let obj = data.data;
        if (fileRef.current) {
            obj.file_id = await fileSubmit();
        }
        try {
            const result = await lawServices.addLaw(obj);
            return notify(result.message, "success", 5000);
        } catch (e) {
            // console.log(e);
            return notify("Өөрчлөлт амжилтгүй боллоо!", "warning", 5000);
        }
    };

    useEffect(() => {
        getLawOrgList();
        const fetchData = async () => {
            await loadGroupedLawCounts();
            // await getLawOrgList();
        };
        try {
            fetchData();
        } catch (error) {
            // console.log(error);
        }
    }, []);

    const nameOptions = {
        height: 70,
        placeholder: "Монгол улсын 2010 онд нэмэлтээр экспортлох, импортлох...",
    };

    const dateOptions = {
        placeholder: "1990-05-27",
        displayFormat: "yyyy-MM-dd",
    };

    const docTypeOptions = {
        displayExpr: "name",
        valueExpr: "id",
        items: docTypes,
    };

    const enforcedOptions = {
        items: [
            {enforced: true, text: "Идэвхитэй"},
            {enforced: false, text: "Идэвхигүй"},
        ],
        valueExpr: "enforced",
        displayExpr: "text",
    };

    const orgListOptions = {
        items: lawOrgList,
        valueExpr: "id",
        displayExpr: "organization_name",
    };
    const handleOptionChange = (e) => {
        if (e.fullName === 'paging.pageIndex') {
            setPageIndex(e.value)
        }
    }
    const columnInfo = (data) => {
        setFileName(data.data.file_name);
        setFileExtention(data.data.file_extention)
        setFilePopUpModal(true);
    }
    const renderGridFile = (data) => {
        return data.text && <div style={{textAlign: 'center', width: 60}}>
            <div
                className="law-bnt-style"
                style={{paddingRight: 20}}
                onClick={() => columnInfo(data)}
            >
                <img
                    loading="lazy"
                    src={strategy_icon}
                    style={{width: "auto", height: "20px"}}
                />
            </div>
            {/*<Button*/}
            {/*    //  style={{width: "100px", height: '25px'}}*/}
            {/*    icon={strategy_icon}*/}
            {/*    stylingMode="text"*/}
            {/*    style={{*/}
            {/*        width: 'auto',*/}
            {/*        height: '35px',*/}
            {/*        opacity: 1 }}*/}
            {/*    onClick={() => {*/}
            {/*        columnInfo(data)*/}
            {/*    }}*/}
            {/*/>*/}
        </div>
    }

    return (
        <React.Fragment>
            {orgs && orgs.length !== 0 &&
                <div className="card" style={{padding: 10}}>
                    <div style={{display: 'flex', marginBottom: 10, marginTop: "10", flexDirection: 'row'}}>
                        <div style={{display: 'flex', alignItems: 'center', padding: '0 10px 0 10px'}}>Байгууллага:
                        </div>
                        <SelectBox
                            items={orgs}
                            width="500"
                            defaultValue={chosenValue}
                            valueExpr="value_name"
                            displayExpr="text_name"
                            onValueChanged={(e) => {
                                const fetchData = async () => {
                                    await loadGroupedLawCounts(e.value);
                                    // await getLawOrgList();
                                };
                                try {
                                    fetchData();
                                } catch (error) {
                                    // console.log(error);
                                }
                            }}
                            placeholder="сонгох"/>
                    </div>
                </div>}
            <div className={"row"} style={{minHeight: 400}}>
                <LoadPanelComponent position={{of: '#firstBox'}} visible={loading}/>

                {fileName &&
                    <Popup
                        width={1200}
                        maxWidth={'100%'}
                        minHeight={'100%'}
                        height={'100%'}
                        title={fileName && fileName}
                        visible={filePopUpModal}
                        onHiding={() => {
                            setFilePopUpModal(false)
                        }}
                        dragEnabled={false}
                        hideOnOutsideClick={true}
                    >
                        {
                            fileExtention == 'application/pdf' ? <object width="100%" height="100%"
                                                                         data={urlServer + '/api/file/documents/' + fileName}
                                                                         type="application/pdf"/>
                                :
                                <ScrollView> <img
                                    src={urlServer + '/api/file/documents/' + fileName}
                                    width={'100%'}/> </ScrollView>

                        }

                    </Popup>}
                <div className={"col-12"}>
                    <div className={"card"}>
                        {/*  {banner && banner.banner_file_name !==null && !loader ? <OrgContact urlServer={urlServer} fileNameData={banner} orgId={user.organization.id}/> : null}*/}

                        <Popup
                            visible={popUpModal} s
                            onHiding={hideInfo}
                            dragEnabled={false}
                            hideOnOutsideClick={true}
                        >
                            <iframe src={link} title="wot" width="100%" height="100%"></iframe>
                        </Popup>

                        <div className={"card-header"}>
                            <span style={{color: "#2E4765", fontWeight: "bold"}}>ХУУЛЬ, ЭРХ ЗҮЙ</span>
                        </div>
                        <div id={"firstBox"} className={"row"}>
                            <div id={"lawTypeLoad"} style={{width: "100%"}}>
                                {counts && counts.store && counts.store._array ? (
                                    <div className="row">
                                        <div className="col-3">
                                            <List
                                                style={{minWidth: "13rem", marginLeft: "1vw",}}
                                                selectionMode="single"
                                                dataSource={counts}
                                                selectedItemKeys={selectedKey}
                                                onItemClick={itemClickWorld}
                                                // onSelectionChanged={handleListSelectionChange}
                                                itemRender={renderListItem}
                                            />
                                        </div>
                                        <div className="col-9" style={{display: "flex", justifyContent: "flex-end"}}>
                                            <div
                                                style={{
                                                    maxHeight: "100%",
                                                    marginLeft: "2vw",
                                                    marginRight: "1vw",
                                                    minHeight: 400,
                                                }}
                                                id={"gridLoad"}
                                                className="lawForIntro-datagrid"
                                            >
                                                {!loader && (
                                                    <DataGrid
                                                        style={{
                                                            maxHeight: "100%",
                                                            // overflowX: "scroll",
                                                            flexShrink: 1,
                                                        }}
                                                        // height={"100%"}
                                                        dataSource={currentData}
                                                        showBorders={true}
                                                        showRowLines={true}
                                                        //rowAlternationEnabled={true}
                                                        //allowColumnResizing={true}
                                                        hoverStateEnabled={true}
                                                        onRowInserted={handleLawUpdate}
                                                        onRowUpdated={handleLawUpdate}
                                                        paging={{
                                                            pageSize: admin ? 10 : 15,
                                                        }}
                                                        wordWrapEnabled={true}
                                                        noDataText="Дата байхгүй байна."
                                                        onOptionChanged={handleOptionChange}>

                                                        <FilterRow
                                                            visible={true}
                                                        />
                                                        <Pager
                                                            // showPageSizeSelector={true}
                                                            // showInfo={true}
                                                            showNavigationButtons={true}
                                                        />
                                                        <Editing
                                                            mode="popup"
                                                            allowUpdating={admin}
                                                            allowAdding={admin}
                                                            allowDeleting={false}
                                                        >
                                                            <DataGridPopup
                                                                hideOnOutsideClick={true}
                                                                title="Хууль эрх зүй"
                                                                showTitle={true}
                                                                width={1000}
                                                                height={650}
                                                            />
                                                            <Form>
                                                                <Item itemType={"group"} colCount={1} colSpan={2}>
                                                                    <Item
                                                                        dataField="law_no"
                                                                        isRequired={true}
                                                                        editorOptions={{placeholder: "A-411..."}}
                                                                    >
                                                                        <Label text="Актын дугаар"/>
                                                                        <RequiredRuleForm
                                                                            message="Актын дугаар оруулна уу"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="name"
                                                                        isRequired={true}
                                                                        editorType="dxTextArea"
                                                                        colCount={2}
                                                                        editorOptions={nameOptions}
                                                                    >
                                                                        <Label text="Актын нэр"/>
                                                                        <RequiredRuleForm
                                                                            message="Актын нэр оруулна уу"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="register_no"
                                                                        isRequired={false}
                                                                        editorOptions={{placeholder: "0221..."}}
                                                                    >
                                                                        <Label text="Бүртгэлийн дугаар"/>
                                                                        <PatternRule
                                                                            pattern="^[0-9]+$"
                                                                            message="зөвхөн тоо оруулна уу"
                                                                        />
                                                                    </Item>

                                                                    <Item
                                                                        dataField="submitted_date"
                                                                        editorType="dxDateBox"
                                                                        isRequired={false}
                                                                        editorOptions={dateOptions}
                                                                    >
                                                                        <Label text="Батлагдсан огноо"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="follow_date"
                                                                        editorType="dxDateBox"
                                                                        isRequired={false}
                                                                        editorOptions={dateOptions}
                                                                    >
                                                                        <Label text="Дагаж мөрдөх огноо"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="registration_date"
                                                                        editorType="dxDateBox"
                                                                        isRequired={false}
                                                                        editorOptions={dateOptions}
                                                                    >
                                                                        <Label text="Бүргэлийн огноо"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="law_doc_type"
                                                                        editorType="dxSelectBox"
                                                                        editorOptions={docTypeOptions}
                                                                        isRequired={true}
                                                                    >
                                                                        <Label text="Хуулийн төрөл"/>
                                                                        <RequiredRuleForm
                                                                            message="Хуулийн төрөл оруулна уу"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="org_id"
                                                                        editorType="dxSelectBox"
                                                                        editorOptions={orgListOptions}
                                                                        isRequired={true}
                                                                    >
                                                                        <Label text="Байгууллага"/>
                                                                        <RequiredRuleForm
                                                                            message="Байгууллага оруулна уу"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="legal_url"
                                                                        isRequired={false}
                                                                        editorOptions={{
                                                                            placeholder: "https://legalinfo.mn/mn",
                                                                        }}
                                                                    >
                                                                        <Label text="Мэдээлэл авах хаяг"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="enforced"
                                                                        isRequired={false}
                                                                        editorType="dxSelectBox"
                                                                        editorOptions={enforcedOptions}
                                                                    >
                                                                        <Label text="Хүчинтэй байгаа эсэх"/>
                                                                    </Item>

                                                                    <Item
                                                                        dataField="file.file_name"
                                                                        render={fileCell}
                                                                    ></Item>
                                                                </Item>
                                                            </Form>
                                                        </Editing>
                                                        <Column
                                                            caption="№"
                                                            cssClass="custom"
                                                            width={40}
                                                            height={'100%'}
                                                            allowEditing={false}
                                                            cellRender={orderRender}
                                                        />

                                                        <Column dataField="name"
                                                                caption={selectedKey === 12 ? "Нэр томъёо" : "Актын нэр"}
                                                                cssClass="custom"
                                                                minWidth={150}
                                                                allowFiltering={true}> </Column>
                                                        <Column dataField="description" caption={"Тайлбар"}
                                                                cssClass="custom"
                                                                visible={selectedKey === 12 ? true : false}
                                                                allowFiltering={true}></Column>
                                                        {/*<Column dataField="data_source" caption={"Эх сурвалж"}*/}
                                                        {/*        cssClass="custom"*/}
                                                        {/*        width={150}*/}
                                                        {/*        visible={selectedKey === 12 ? true : false}*/}
                                                        {/*        allowFiltering={true}></Column>*/}
                                                        <Column
                                                            dataField="law_no"
                                                            caption={"Актын дугаар"}
                                                            alignment="center"
                                                            visible={selectedKey === 12 ? false : selectedKey === 10 ? false : selectedKey === 6 ? false : true}
                                                            width={70}
                                                        ></Column>
                                                        <Column
                                                            dataField="submitted_date"
                                                            caption={"Батлагдсан хугацаа"}
                                                            alignment="center"
                                                            visible={selectedKey === 12 ? false : true}
                                                            width={100}
                                                        ></Column>
                                                        <Column
                                                            dataField="follow_date"
                                                            alignment="center"
                                                            caption={"Дагаж мөрдөх хугацаа"}
                                                            visible={selectedKey === 12 ? false : true}
                                                            width={80}
                                                        ></Column>
                                                        <Column
                                                            dataField="register_no"
                                                            caption={"Бүртгэлийн дугаар"}
                                                            alignment="center"
                                                            visible={false}
                                                            width={90}
                                                        ></Column>
                                                        <Column
                                                            dataField="law_doc_type"
                                                            visible={false}
                                                        ></Column>
                                                        <Column dataField="org_id" visible={false}></Column>
                                                        <Column
                                                            dataField="legal_url"
                                                            caption="Хуулийн холбоос"
                                                            cellTemplate="cctemp"
                                                            width={65}
                                                            alignment="center"
                                                            allowFiltering={false}
                                                        >
                                                        </Column>
                                                        <Column
                                                            dataField="file_name"
                                                            caption="Файлын холбоос"
                                                            // editCellTemplate={"file_name"}
                                                            alignment="center"
                                                            width={65}
                                                            cellRender={renderGridFile}
                                                        />
                                                        {/*<Column*/}
                                                        {/*  cellTemplate="download"*/}
                                                        {/*  caption="Файл"*/}
                                                        {/*  dataField="file.file_name"*/}
                                                        {/*  width={80}*/}
                                                        {/*  visible={selectedKey[0] === 12 ? false : true}*/}
                                                        {/*  alignment="center"*/}
                                                        {/*></Column>*/}
                                                        <Template name={"download"} render={downloadCell}/>
                                                        <Template name="cctemp" render={renderCell}/>
                                                        <Paging enabled={true} pageIndex={pageIndex}/>
                                                    </DataGrid>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{
                                        display: "flex",
                                        width: "100%",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        family: "'Montserrat', sans-serif",
                                    }}>
                                        <EmptyData/>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    );
};

export default UpdatedLawForIntro;
