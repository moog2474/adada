import React, { useState, useRef } from "react"
import notify from "devextreme/ui/notify";
import OrganizationService from "../../services/api/organization";
import TreeView from "devextreme-react/tree-view";
import { Popup } from "devextreme-react/popup";
import structureIcon from '../../assets/imgs/structureIcon.png';
import regIcon from '../../assets/imgs/regIcon.png';
import OrgChartTest from "../home/components/orgType/orgChart/orgChartTest";
import TreeList, { Column, Lookup, FilterRow, Scrolling, Paging, Pager, Button as FormButton } from 'devextreme-react/tree-list';
import { Template } from 'devextreme-react/core/template';
import EmployeeCell from './EmployeeCell.js';
import Profile from "../../assets/imgs/profile_icon.png";
import ScrollView from "devextreme-react/scroll-view";
import { useContext } from "react";
import { UserContext } from "../../hooks/UserContext";
import LoadPanelComponent from '../../components/LoadPanelComponent'
import { urlServer } from "../../shared/lib/request";
import OrgContact from '../../pages/introduction/components/TopHeaderComponent'
import { Button } from "devextreme-react/button";
import DataGrid, { Grouping, GroupPanel, HeaderFilter } from "devextreme-react/data-grid";
import strategy_icon from "../../assets/imgs/structureIcon2.png";
import { toCapitalize } from "../../util";
import StrucrureHeaderInfo from "./StrucrureHeaderInfo";
import loader from "../../assets/imgs/loader.gif";
import { Lookup as DevLookup, DropDownOptions } from 'devextreme-react/lookup';
import ButtonGroup from "devextreme-react/button-group";
import OrgTable from "./OrgTable.js";
import orgList from '../../assets/imgs/org-list.png';
import orgChart from '../../assets/imgs/org-chart.png';
import "./updatedStructures.css";
import _ from "lodash";

const UpdatedStructure = (props) => {
    const treeView = useRef(null);
    const [historyVisible, setHistoryVisible] = useState(false);
    const [hierarchyData, setHierarchyData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [workerData, setWorkerData] = useState([]);
    const [popWorker, setPopWorker] = useState(false);
    const [popLoader, setPopLoader] = useState(false);
    const [link, setLink] = useState(null);
    const [popUpModal, setPopUpModal] = useState(false);
    const [imagePopUpModal, setImagePopUpModal] = useState(false);
    const structure_url = '/api/uploads/documents/'
    const [selectedOrgData, setSelectedOrgData] = useState(null);
    const { user } = useContext(UserContext)
    const [fileNameData, setFileNameData] = useState(null);
    const [firstPopup, setFirstPopup] = useState(false);
    const [togglerFile, setTogglerFile] = useState(false);
    const [workerFileData, setWorkerFileData] = useState([]);
    const [filePopUpModal, setFilePopUpModal] = useState(false);
    const [fileExtention, setFileExtention] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [orgSortType, setOrgSortType] = useState(null);
    const [selectedOrgId, setSelectedOrgId] = useState(user.organization.id);
    const [lastUpdateDate, setLastUpdateDate] = useState(null);
    const [showPositionDesc, setShowPositionDesc] = useState(null);
    const [orgStructureAttribute, setOrgStructureAttribute] = useState([]);
    const [loadingOSA, setLoadingOSA] = useState(false);
    const [hidePanel, setHidePanel] = useState(false);
    const [showOSAModal, setShowOSAModal] = useState(false);
    const [orgStructureHistoryDays, setOrgStructureHistoryDays] = useState([]);
    const [selectedOrgStructureHistoryDays, setSelectedOrgStructureHistoryDays] = useState(null);
    const [showType, setShowType] = useState(1);
    const [workerListData, setWorkerListData] = useState([]);

    const animation = {
        show: {
            type: "slide",
            from: {
                left: 2000,
                opacity: 0.2
            },
            to: {
                opacity: 1
            },
            duration: 800
        }
        ,
        hide: {
            type: "slide",
            to: {
                opacity: 0,
                right: -1000
            },
            duration: 800
        }
    }
    const customItemLabel = { 'aria-label': 'Custom Item Template' };
    const openImageModal = async () => {
        if (fileNameData && fileNameData.tushaal_file_name !== null) {
            setImagePopUpModal(true);
        } else {
            notify({
                message: 'Бүтэц, орон тооны файл оруулаагүй байна!', width: 300, position: {
                    my: 'right top',
                    at: 'right top',
                    of: "#floating-div-2"
                },
                animation: animation,
            }, "warning", 2500);
        }
    }

    const hideInfo = () => {
        setLink(null);
        setPopUpModal(false);
    }

    const hideHistory = () => {
        setHistoryVisible(false);
    }

    const openRegister = (data) => {
        if (selectedOrgData && selectedOrgData.reg_number) {
            window.open(`http://opendata.burtgel.gov.mn/lesinfo/${selectedOrgData && selectedOrgData.reg_number}`, '_blank', 'noopener,noreferrer');
        } else {
            notify({
                message: 'Регистрийн дугаар оруулаагүй байна!', width: 300, position: {
                    my: 'right top',
                    at: 'right top',
                    of: "#floating-div-2"
                },
                animation: animation,
            }, "warning", 2500);
        }

    }

    const drawOrgStructure = async (id, days) => {
        let lastUpdateDateOrgAndWorker = OrganizationService.lastUpdateDateOrgAndWorker(id);
        let getOrgStructure = OrganizationService.getOrgStructure(id, days);
        let values = await Promise.all([lastUpdateDateOrgAndWorker, getOrgStructure]);
        if (values[0]['data'] && values[0]['data'].length > 0) {
            let lastUpdateDateData = values[0]['data'][0];
            setLastUpdateDate(lastUpdateDateData['lastupdatedate'])
        }

        let org_list = [];
        let worker_list = [];
        let data = values[1]['data'] || [];

        for (let i = 0; i < data.length; i++) {
            let element = data[i];
            element['pid'] = element.parent_id;
            if (element.file_name) {
                element.img = structure_url + element.file_name + `?height=100`;
            } else {
                element.img = Profile;
            }
            let fnd_org_duplicate = org_list.filter(d => d.id === 'org' + element['id']);

            if (fnd_org_duplicate.length === 0) {
                if (element['parent_id']) {
                    let fnd = data.filter(d => d.id === element.parent_id)

                    let fnd_name = fnd.length > 0 ? fnd[0].name : '';
                    let fnd_id = fnd.length > 0 ? fnd[0].id : '';

                    let array = data.filter(d => d.id === fnd_id)
                    let tag = (fnd_name.indexOf("газар") !== -1 || element['name'].indexOf("газар")) !== -1 ? 'sales-team' : 'main-team'
                    let tags = [tag, "department"];

                    if (element['level']) {
                        tags.push("level" + element['level'])
                    }
                    org_list.push({
                        id: 'org' + element['id'],
                        pid: 'org' + fnd_id,
                        tags: tags,
                        order_no: element['order_no'] || 999999,
                        name: element['name'],
                        array
                    })
                } else {
                    org_list.push({
                        id: 'org' + element['id'],
                        darga: element['worker_id'],
                        tags: ["top-management"],
                        order_no: element['order_no'] || 999999,
                        name: element['name'],
                    })
                }
            }

            if (element['worker_id']) {
                let fnd_name = element['name']
                let tag = (fnd_name.indexOf("газар") !== -1 || element['name'].indexOf("газар")) !== -1 ? 'sales-team-person' : 'main-team-person';

                if (!element['parent_id']) {
                    tag = 'top-management-person'
                }

                let first_name = toCapitalize(element['first_name']);
                let last_name = toCapitalize(element['last_name']);
                let name = (last_name || '').slice(0, 1) + '.' + first_name;

                let obj = {
                    id: element['worker_id'],
                    name: name,
                    first_name: first_name,
                    last_name: last_name,
                    img: element['img'],
                    position: element['position_name'],
                    position_file_name: element['position_file_name'],
                    order_no: element['position_rank'] || 999999,
                    phone: element['phone'],
                    mobile: element['mobile'],
                    email: element['email'],
                    tags: [tag],
                }
                if (element['worker_parent_id']) {
                    obj.pid = element['worker_parent_id']
                    obj.pexp = element['worker_parent_id']
                } else {
                    obj.stpid = 'org' + element['id']
                    obj.pexp = element['id']
                }
                worker_list.push(obj)
            }
        }

        // Treelist data
        const grouped = Object.values(
            data.reduce((acc, item) => {
                if (!acc[item.id]) {
                    acc[item.id] = {
                        department: item.name,
                        org_id: item.id,
                        org_exp: 'o' + item.id,                                     // TreeList unique id
                        parent_id: item.parent_id,
                        parent_exp: item.parent_id ? 'o' + item.parent_id : null,   // TreeList parent id
                    };
                }
                if (acc[item.id].worker_id === null || !item.worker_parent_id) {
                    acc[item.id].worker_id = item.worker_id;
                    acc[item.id].full_name = item.last_name ? item.last_name.charAt(0) + '. ' + item.first_name : item.first_name;
                    acc[item.id].img = item.img;
                    acc[item.id].position_name = item.position_name;
                    acc[item.id].phone = item.phone;
                    acc[item.id].email = item.email;
                    acc[item.id].structure_id = item.structure_id;
                    acc[item.id].position_file_name = item.position_file_name;
                }
                return acc;
            }, {})
        );

        // custom Ажилтан group
        const workerGroup = Object.values(
            data.reduce((acc, item) => {
                if (!item.worker_parent_id && !acc[item.id]) {
                    acc[item.id] = {
                        department: "Ажилтан",
                        org_id: item.id,
                        org_exp: 'w' + item.id,
                        parent_id: item.parent_id,
                        parent_exp: 'o' + item.id,
                    };
                }
                return acc;
            }, {})
        );

        const groupedWorkerIds = new Set(grouped.map(g => g.worker_id).filter(Boolean));
        const workerGroupLookup = new Map(workerGroup.map(g => [g.org_id, g.org_exp]));

        const enriched = data
            .filter(worker => !groupedWorkerIds.has(worker.worker_id) && worker.worker_id)
            .map(worker => {
                const workerGroupExp = workerGroupLookup.get(worker.id);
                if (workerGroupExp) {
                    return {
                        ...worker,
                        org_exp: worker.worker_id,
                        parent_exp: workerGroupExp,
                        full_name: worker.last_name
                            ? worker.last_name.charAt(0) + '. ' + worker.first_name
                            : worker.first_name
                    };
                }
                return worker
            })

        const workerCounts = enriched.reduce((acc, w) => {
            if (w.parent_exp) {
                acc[w.parent_exp] = (acc[w.parent_exp] || 0) + 1;
            }
            return acc;
        }, {});

        const workerGroupWithChildren = workerGroup
            .filter(g => workerCounts[g.org_exp] > 0)
            .map(g => ({
                ...g,
                child_count: workerCounts[g.org_exp],
                department: `Ажилтан (${workerCounts[g.org_exp]})`,
            }));


        const allNodes = [...grouped, ...workerGroupWithChildren, ...enriched];
        setWorkerListData(allNodes);

        setHierarchyData([...org_list, ...worker_list]);
    }

    const getOrgStructureAttribute = async (orgStructureId) => {
        setOrgStructureAttribute([])
        try {
            setLoadingOSA(true);
            let orgStructureAttribute = OrganizationService.getOrgStructureAttribute(orgStructureId);
            let orgStructureName = OrganizationService.getOrgStructureName(orgStructureId);
            let res = await Promise.all([orgStructureAttribute, orgStructureName])

            let data = res[0].data || [];
            data.push({ name: 'nameOrgStructure', description: res[1].data[0].name })
            setOrgStructureAttribute(data);
        } catch (e) {
            console.log(e)
        }

        setLoadingOSA(false)
        setShowOSAModal(true);
    };

    const selectItem = async (e) => {
        try {
            setSelectedOrgData(e.itemData);
            setSelectedOrgId(e.itemData.org_id)
            let resultImage = await OrganizationService.getFileNameStateStructure(e.itemData.org_id);
            setFileNameData(resultImage.data[0]);

            drawOrgStructure(e.itemData.id, selectedOrgStructureHistoryDays)
        } catch (e) {
            console.log('selectItem', 'catch')
            setFileNameData(null)
            setSelectedOrgData(null)
            notify(e.response.data.message, "error", 2000);
        }
    }
    const selectedItem = (e) => {
        if (e.node.selected) {
            e.itemElement.style.background = '#fff';
            e.itemElement.style.backgroundColor = '#fff';
            e.itemElement.style.color = '#000000';
            e.itemElement.style.fontWeight = '700';
        } else {
            e.itemElement.style.background = '#fff';
            e.itemElement.style.backgroundColor = '#fff';
            e.itemElement.style.color = '#000000';
            e.itemElement.style.fontWeight = 'normal';
        }
    }
    const callModal = async (id) => {
        try {
            setPopLoader(true);
            let r = await OrganizationService.getOrgWorkersByStructureId(id);
            r.forEach(element => {
                if (element.file_path === null) {
                    element.img = Profile
                } else {
                    element.img = structure_url + element.file_path + `?height=100`;
                }
            })
            setWorkerData(r);
            setPopWorker(true);
            setPopLoader(false);
        } catch (e) {
            setPopLoader(false);
            notify(e.message, 'error', 2000);
        }
    }

    const allowedPageSizes = [5, 10, 20];
    const onEditorPreparing = (e) => {
        if (e.dataField === 'id') {
            e.showAllText = 'Бүгд'
            e.editorOptions.showClearButton = true;
        }
    }
    const onFileEvent = async (e) => {
        if (e.row.data) {
            setPopLoader(true);
            let result = await OrganizationService.getOrgWorkerFile(e.row.data.id);
            setWorkerFileData(result.data);
            setTogglerFile(true);
            setPopLoader(false);
        }
    }
    //Column custom renderings
    const statusRender = (data) => {
        if (data.displayValue && data.displayValue === "Шинэ") {
            return <div style={{ backgroundColor: '#50CB93', width: '80%', color: 'white', borderRadius: '3px', cursor: 'pointer', margin: 'auto', textAlign: 'center' }}>Шинэ</div>
        } else {
            return <div style={{ backgroundColor: '#FF616D', width: '80%', color: 'white', borderRadius: '3px', cursor: 'pointer', margin: 'auto', textAlign: 'center' }}>Хуучин</div>
        }
    }
    const columnInfo = (data) => {
        setFileName(data.data.file_name);
        setFileExtention(data.data.file_extention);
        setFilePopUpModal(true);

    }
    const renderGridFile = (data) => {
        return data.text && <div style={{ textAlign: 'center' }}>
            {data.data.file_extention === 'application/pdf' || data.data.file_extention === 'image/jpeg' || data.data.file_extention === 'image/jpg' || data.data.file_extention === 'image/png'
                ?
                <Button
                    //  style={{width: "100px", height: '25px'}}
                    icon={strategy_icon}
                    stylingMode="text"
                    style={{
                        width: 'auto',
                        height: '35px',
                        opacity: 1
                    }}
                    onClick={() => {
                        columnInfo(data)
                    }}
                />
                :
                <a href={urlServer + '/api/file/documents/' + data.data.file_name} target='_blank' rel='noreferrer'>Файл татах</a>
            }

        </div>
    }

    const orgSort = (ost) => {
        setOrgSortType(ost)

        setLoading(true)
        OrganizationService.updatedStateAttributes('')
            .then((response) => {
                // console.log('orgSortType1',ost)
                if (ost === 'desc') {
                    response.sort((a, b) => {
                        return a.state_structure_name.localeCompare(b.state_structure_name)
                    })
                } else if (ost === 'asc') {
                    response.sort((a, b) => {
                        return b.state_structure_name.localeCompare(a.state_structure_name)
                    })
                } else {
                    response.sort((a, b) => {
                        return a.order_no.toString().localeCompare(b.order_no.toString(), 'en', { numeric: true })
                    })
                }

                treeView.current.instance.option("items", response);
                setLoading(false)
            })
            .catch(() => {
                console.log('orgSortException');
                treeView.current.instance.option("items", []);
                setLoading(false)
                throw new Error('Data Loading Error');
            })
    }

    const createChildren = (parent, selectedDays) => {
        const parentId = parent ? parent.itemData.id : '';

        if (!parent) {
            setLoading(true)
        }

        return OrganizationService.updatedStateAttributes(parentId, selectedDays)
            .then((response) => {

                if (orgSortType === 'desc') {
                    response.sort((a, b) => {
                        return a.state_structure_name.localeCompare(b.state_structure_name)
                    })
                } else if (orgSortType === 'asc') {
                    response.sort((a, b) => {
                        return b.state_structure_name.localeCompare(a.state_structure_name)
                    })
                } else {
                    response.sort((a, b) => {
                        return (a.order_no || 0).toString().localeCompare((b.order_no || 0).toString(), 'en', { numeric: true })
                    })
                }

                if (!parentId) {
                    let parent = response.filter((org) => org.parent === null)
                    if (parent.length > 0) {
                        //console.log('parentId', parent);
                        setSelectedOrgData(parent[0])
                        drawOrgStructure(parent[0].id, selectedDays)

                        OrganizationService.getFileNameStateStructure(parent[0].org_id)
                            .then((responseImage) => {
                                setFileNameData(responseImage.data[0]);
                            })
                            .catch(() => {
                                setFileNameData(null);
                            });
                        if (selectedDays === undefined) {
                            OrganizationService.getOrsStructureHistoryDays()
                                .then((res) => {
                                    //console.log('res', res);
                                    setOrgStructureHistoryDays(res.data);
                                })
                                .catch(() => {
                                    setOrgStructureHistoryDays([]);
                                });
                        }
                    }
                    setLoading(false)
                }
                parentId === '' && treeView.current.instance.option("items", response);
                return response
            })
            .catch(() => {
                setLoading(false)
                throw new Error('Data Loading Error');
            });
    }

    let tshz = user && user.organization && user.organization.obt_id === 3;

    //let orgStructureStat = {};
    const treeViewItemTemplate = (e) => {
        return (
            <div style={{ flex: 1, justifyContent: 'flex-start', display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                {e.icon && (
                    <div
                        style={{
                            background: "#E7E6EB",
                            minWidth: 9,
                            minHeight: 9,
                            borderRadius: "100%",
                        }}
                    />
                )}

                <div style={{ marginLeft: e.icon ? 10 : 5, }}>
                    {e.state_structure_name}
                </div>
            </div>
        )
    }
    const lookupItemRender = (e) => {
        let picture = Profile;
        if (e.file_name) {
            picture = structure_url + e.file_name;
        }
        return (
            <div className="custom-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                <img width={"80"} height={"80"} src={picture} />
                <div style={{ marginLeft: 15 }}>{e.first_name}</div>
            </div>
        )
    }

    const selectShowType = (e) => {
        setShowType(e.itemData.id);
    }

    return (
        <div>
            <LoadPanelComponent position={{ of: '#treeList' }} visible={loading} />
            <LoadPanelComponent position={{ of: '#orgChart' }} visible={popLoader} />
            <div style={{ height: 100, margin: 5, borderRadius: '15px 15px 0 0' }}>
                <OrgContact urlServer={urlServer} fileNameData={fileNameData} orgId={selectedOrgData && selectedOrgId} />
            </div>
            <div className="row">
                {
                    (hidePanel ?
                        <div style={{ display: 'flex', alignItems: 'flex-start', margin: 5 }}>
                            <Button icon='showpanel' stylingMode='text' onClick={() => { setHidePanel(false) }} />
                        </div>
                        :
                        <div className="col-3" id={'treeList'} style={{ position: 'relative', display: tshz && 'none' }} >
                            <div className="card" style={{ minHeight: 'calc(100vh - 235px)'}}>
                                <div className={'card-header'} style={{ display: 'flex', padding: "20px 10px" }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'center', flex: 1 }}>
                                        <label style={{ fontSize: 15, fontWeight: 'bold', textTransform: "uppercase" }}>Байгууллагууд</label>
                                        <div>
                                            <Button icon={orgSortType === 'desc' ? 'sortuptext' : orgSortType === 'asc' ? 'sortdowntext' : 'sorted'} stylingMode={'text'} onClick={() => orgSort(orgSortType === 'desc' ? 'asc' : orgSortType === 'asc' ? null : 'desc')} />
                                            <Button icon='hidepanel' stylingMode={'text'} onClick={() => { setHidePanel(true) }} />
                                        </div>
                                    </div>
                                </div>
                                <div className=" structureTreeList"
                                    style={{ backgroundColor: '#fff', borderRadius: '25px', overflowY: 'auto' }}>
                                    <TreeView
                                        ref={treeView}
                                        id="id"
                                        dataStructure="plain"
                                        displayExpr={'state_structure_name'}
                                        parentIdExpr={'parent'}
                                        keyExpr={'id'}
                                        rootValue=""
                                        expandedExpr={'expand'}
                                        expandNodesRecursive={false}
                                        itemRender={treeViewItemTemplate}
                                        createChildren={createChildren}
                                        noDataText='Дата байхгүй байна.'
                                        onItemClick={selectItem}
                                        selectByClick={true}
                                        selectionMode={'single'}
                                        onItemSelectionChanged={selectedItem}
                                        style={{ fontSize: 12 }}
                                    />
                                </div>
                            </div>
                        </div>
                    )
                }
                <div style={{ width: tshz ? '100%' : hidePanel ? 'calc(100% - 48px)' : '75%' }}>
                    <StrucrureHeaderInfo org_id={selectedOrgId} />
                    <div id="orgChart" style={{ display: 'flex' }}>
                        <div className="card" style={{ flex: '1 1 auto', boxSizing: 'border-box', overflowX: 'auto', minHeight: 'calc(100vh - 235px)', }}>
                            <div className="card-body" style={{ display: 'flex', flexDirection: 'column' }}>
                                <div className="dx-field" style={{ display: 'flex', alignItems: 'center', flexDirection: 'row' }}>
                                    <div style={{ display: 'flex', flex: 1, justifyContent: 'center', height: 40 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'absolute', left: 0, flex: 1, width: '100%' }}>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                {
                                                    orgStructureHistoryDays && orgStructureHistoryDays.length > 0 &&
                                                    <div className="dx-field">
                                                        <DevLookup
                                                            items={orgStructureHistoryDays}
                                                            displayExpr={"first_name"}
                                                            valueExpr="left_days"
                                                            placeholder="ТЕЗ сонгох"
                                                            itemRender={lookupItemRender}
                                                            inputAttr={customItemLabel}
                                                            showClearButton={true}
                                                            clearButtonText="Цуцлах"
                                                            label='ТЕЗ сонгох'
                                                            width="20rem"
                                                            searchPlaceholder="Хайх"
                                                            searchEnabled={false}
                                                            cancelButtonText={"Хаах"}
                                                            noDataText="Түүх олдсонгүй"
                                                            onValueChanged={(e) => {
                                                                setSelectedOrgStructureHistoryDays(e.value);
                                                                createChildren('', e.value === null ? undefined : e.value);
                                                            }}
                                                        >
                                                            <DropDownOptions title="ТЕЗ сонгох" width="20rem" />
                                                        </DevLookup>
                                                    </div>
                                                }
                                                <Button disabled={!fileNameData?.tushaal_file_name} hint="Батлагдсан бүтэц харах" icon={structureIcon} onClick={openImageModal} stylingMode="text" />
                                                <Button disabled={!selectedOrgData?.reg_number} hint="Улсын бүртгэлийн мэдээлэл" icon={regIcon} onClick={openRegister} stylingMode="text" />
                                            </div>
                                            <ButtonGroup
                                                keyExpr={"id"} defaultSelectedItemKeys={showType} stylingMode="text"
                                                items={[{ id: 1, icon: orgList, hint: 'Хүснэгтээр харах' }, { id: 2, icon: orgChart, hint: 'Бүтэц, орон тоогоор харах' }]}
                                                onItemClick={selectShowType} />
                                        </div>
                                    </div>
                                </div>
                                <div className="tf-tree"
                                    style={{ display: 'flex', justifyContent: 'center', flex: 1 }}>
                                    {hierarchyData && hierarchyData.length > 0 ?
                                        (showType === 1 ?
                                            <OrgTable
                                                data={workerListData}
                                                showOrgStructureAttributes={(orgStructureId) => getOrgStructureAttribute(orgStructureId)} />
                                            :
                                            <OrgChartTest
                                                nodes={hierarchyData}
                                                user={user}
                                                callBack={callModal}
                                                positionDesc={(data) => setShowPositionDesc(data)}
                                                showOrgStructureAttributes={(orgStructureId) => getOrgStructureAttribute(orgStructureId)}
                                                isHistory={typeof selectedOrgStructureHistoryDays === 'number' ? true : false}
                                            />) : <div style={{ padding: '40px 20px', fontSize: 14, }}>
                                            Энэхүү байгууллагын бүтэц, орон тооны мэдээлэл оруулаагүй байна! Та АДМИН эрхээрээ орж мэдээллээ оруулна уу.
                                        </div>}
                                </div>

                                <Popup
                                    visible={showOSAModal}
                                    title={"Алба, хэлтэс [" + ((orgStructureAttribute.find((osa) => osa.name === 'nameOrgStructure') || {}).description || '') + ']'}
                                    maxWidth={"800px"}
                                    hideOnOutsideClick={true}
                                    onHiding={() => setShowOSAModal(false)}
                                >
                                    <ScrollView width='100%' height='100%'>
                                        <div style={{ display: 'flex', padding: '20px 40px', flexDirection: 'column' }}>
                                            {loadingOSA && <img src={loader} width={30} height={30} style={{ alignSelf: 'center' }} />}
                                            {!loadingOSA && orgStructureAttribute.length === 0 && <span>Мэдээлэл байхгүй байна.</span>}
                                            {!loadingOSA && orgStructureAttribute.map((data) => {
                                                if (data.name !== 'nameOrgStructure') {
                                                    return <>
                                                        <div style={{ display: 'flex', flex: 1 }}>
                                                            <div style={{ flex: 1, fontWeight: 'bold', margin: 5 }}>{data.d_name}</div>
                                                        </div>
                                                        <div style={{ display: 'flex', flex: 1, margin: 5 }}>
                                                            <span dangerouslySetInnerHTML={{ __html: data.description }}></span>
                                                        </div>
                                                    </>
                                                }
                                            })}
                                        </div>
                                    </ScrollView>
                                </Popup>
                                <div className={'row'} style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    padding: 10,
                                    background: '#e8e9ff',
                                    width: 200,
                                    color: '#1c3ac2',
                                    fontSize: 11,
                                    borderRadius: 10,
                                    borderBottomRightRadius: 0,
                                    borderTopLeftRadius: 0,
                                    marginLeft: -10
                                }}>
                                    <span>Шинэчлэгдсэн: {lastUpdateDate}</span>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Popup
                visible={popUpModal}
                onHiding={hideInfo}
                dragEnabled={false}
                hideOnOutsideClick={true}
            >
                <iframe src={link} title="wot" width="100%" height="100%"></iframe>
            </Popup>
            {
                fileNameData && fileNameData.tushaal_file_name !== null &&
                <Popup
                    width={1200}
                    maxWidth={'100%'}
                    minHeight={'100%'}
                    height={'100%'}
                  /*  height="auto" width={"80%"} maxHeight={'90vh'}*/
                    title={'Батлагдсан бүтэц орон тооны тушаал, шийдвэр'}
                    visible={imagePopUpModal}
                    onHiding={() => {
                        setImagePopUpModal(false)
                    }}
                    dragEnabled={false}
                    hideOnOutsideClick={true}
                >
                    {
                        fileNameData.tushaal_extension === 'application/pdf'
                            ?
                            <object width="100%" height="100%"
                                data={urlServer + '/api/file/documents/' + fileNameData.tushaal_file_name}
                                type="application/pdf" />
                            : <img
                                alt={'doc'}
                                src={urlServer + '/api/file/documents/' + fileNameData.tushaal_file_name}
                                width={'100%'} />
                    }
                </Popup>
            }

            <Popup
                minWidth={'80%'}
                minHeight={'80%'}
                //height="auto" width={"80%"} maxHeight={'90vh'}
                visible={togglerFile}
                title={`Албан хаагчтай холбоотой файл хавсралт`}
                onHiding={() => setTogglerFile(false)}
                resizeEnabled={true}
                dragEnabled={true}
                showTitle={true}
                hideOnOutsideClick={true}
            >
                <ScrollView width='100%' height='100%'>
                    <DataGrid
                        dataSource={workerFileData}
                        keyExpr="id"
                        wordWrapEnabled={true}
                    >  <Scrolling mode="standard" />
                        <GroupPanel visible={true} emptyPanelText={"Хүссэн баганаа дээш зөөн бүлэглэх боломжтой"} />
                        <Grouping autoExpandAll={true} />
                        <HeaderFilter visible={true} allowSearch={true} />
                        <Column caption="Албан хаагчийн нэр" dataField="name" />
                        <Column caption="Төрөл" dataField="file_type_name" groupIndex={0} />
                        <Column caption="Файлын нэр" dataField="file_name" />
                        <Column
                            dataField="file_name"
                            caption="Файл"
                            editCellTemplate={"file_name"}
                            cellRender={renderGridFile}
                        />
                        <Column caption="Файлын өргөтгөл" dataField="file_extention" />
                        <Column caption="Файлын хэмжээ/MB/" dataField="file_size" />
                        <Column caption="Үүссэн огноо" dataField="createdAt" dataType="date" format="yyyy-MM-dd hh:mm:ss" />
                        <Column caption="Төлөв" dataField="statusname" cellRender={statusRender} />
                        <Paging enabled={true} />
                    </DataGrid>
                </ScrollView>

            </Popup>
            {fileName &&
                <Popup
                    width={1200}
                    maxWidth={'100%'}
                    minHeight={'100%'}
                    height={'100%'}
                    //height="auto" width={"80%"} maxHeight={'90vh'}
                    title={fileName && fileName}
                    visible={filePopUpModal}
                    onHiding={() => {
                        setFilePopUpModal(false)
                    }}
                    dragEnabled={false}
                    hideOnOutsideClick={true}
                >
                    {
                        fileExtention === 'application/pdf'
                            ?
                            <object width="100%" height="100%" data={urlServer + '/api/file/documents/' + fileName} type="application/pdf" />
                            :
                            <ScrollView>
                                <img alt={'doc'} src={urlServer + '/api/file/documents/' + fileName} width={'100%'} />
                            </ScrollView>
                    }
                </Popup>
            }
            <Popup
                width={800}
                height={500}
                minWidth={'80%'}
                maxWidth={'100%'}
                minHeight={'100%'}
                //height="auto" width={"80%"} maxHeight={'90vh'}
                title={'Түүхэн замнал'}
                visible={historyVisible}
                onHiding={hideHistory}
                resizeEnabled={true}
                dragEnabled={true}
                showTitle={true}
                hideOnOutsideClick={true}
            >
                <ScrollView height="97%" width="100%">
                    <div className="widget-container">
                        {fileNameData ? <img alt={'doc'} src={urlServer + '/api/file/documents/' + fileNameData.history_file_name}
                            width={'100%'} /> : null}
                    </div>
                </ScrollView>
            </Popup>

            <Popup
                visible={firstPopup}
                showTitle={false}
                height="80vh" width={"80%"} maxHeight={'90vh'}
                hideOnOutsideClick={true}
                onHiding={() => {
                    setFirstPopup(false);
                }}
            >
                {hierarchyData && hierarchyData[0] && hierarchyData[0].regno &&
                    <iframe title={'opendata'} width="100%" style={{ height: '100vh' }}
                        src={`https://opendata.burtgel.gov.mn/lesinfo/${hierarchyData && hierarchyData[0] && hierarchyData[0].regno.replaceAll('<p>', '').replaceAll('</p>', '')}`} />
                }

            </Popup>

            <Popup
                visible={popWorker}
                onHiding={() => setPopWorker(false)}
                hideOnOutsideClick={true}
                title={workerData && workerData.length !== 0 && workerData[0].org_structure_name ? workerData[0].org_structure_name : ''}
            >
                <ScrollView width='100%' height='100%'>
                    <TreeList
                        dataSource={workerData}
                        onEditorPreparing={onEditorPreparing}
                        wordWrapEnabled={true}
                    > <FilterRow visible={true} />
                        <Scrolling
                            mode="standard" />
                        <Paging
                            enabled={true}
                            defaultPageSize={10} />
                        <Pager
                            showPageSizeSelector={true}
                            allowedPageSizes={allowedPageSizes}
                            showInfo={true} />
                        <Column
                            dataField="id"
                            caption="Овог нэр"
                            minWidth={200}
                            cellTemplate="employeeTemplate"
                        >
                            <Lookup dataSource={workerData} displayExpr="name" valueExpr="id" />
                        </Column>
                        <Column dataField="org_position_name" caption="Албан тушаал" width={400} />
                        <Column dataField="email" caption="Имэйл" width={250} />
                        <Column dataField="phone" caption="Утас" width={100} />
                        <Column dataField="worker_status_name" caption="Албан хаагчийн төлөв" />
                        <Template name="employeeTemplate" render={EmployeeCell} />
                        <Column type="buttons" width={80} fixed={true} fixedPosition="right" caption='Үйлдэл'>
                            <FormButton hint="Файл" icon="doc" visible={true} onClick={onFileEvent} />
                        </Column>
                    </TreeList>
                </ScrollView>
            </Popup>

            <Popup
                visible={!!showPositionDesc}
                title={"Албан тушаалын тодорхойлолт [" + (showPositionDesc && showPositionDesc.name) + ' ' + (showPositionDesc && showPositionDesc.position) + "]"}
                hideOnOutsideClick={true}
                onHiding={() => setShowPositionDesc(null)}
                height="80vh" width={"80%"} maxHeight={'90vh'}
            >
                {showPositionDesc && showPositionDesc.id &&
                    <object width="100%" height="100%"
                        data={urlServer + '/api/file/documents/' + showPositionDesc.id}
                        type="application/pdf" />
                }
                {!showPositionDesc && <span>Албан тушаалын тодорхойлолт оруулаагүй байна</span>}
            </Popup>
        </div>
    )
}

export default UpdatedStructure;
