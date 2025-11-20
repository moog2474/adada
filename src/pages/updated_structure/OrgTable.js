import "./updatedStructures.css";
import TreeList, { Column, SearchPanel } from 'devextreme-react/tree-list';
import OrganizationService from "../../services/api/organization";
import Popup from "devextreme-react/cjs/popup";
import ReactDOM from 'react-dom'
import { urlServer } from "../../shared/lib/request";
import ButtonGroup from "devextreme-react/cjs/button-group";

function OrgTable(props) {

    const onCellPrepared = (e) => {
        const style = e.cellElement.style;
        style.verticalAlign = "middle"
        style.color = "#09090B"
        if (e.rowType === "header") {
            style.height = '50px'
            style.fontWeight = 600
            style.backgroundColor = "#CBD5E1"
        }
    }

    const employeeCell = ({ data }) => {
        return data.worker_id && (
            <div style={{display: 'flex', alignItems: 'center' }}>
                <img src={encodeURI(data.img)} alt='' width={40} height={40} style={{ borderRadius: "50%", objectFit: "cover", margin: "0 10px" }} />
                &nbsp;
                <span className="treelist-name">{data.full_name}</span>
            </div>
        );
    };

    const onRowClick = (e) => {
        if (e.isExpanded)
            e.component.collapseRow(e.key);
        else
            e.component.expandRow(e.key);
    }

    const showOrgAttrPopup = async (data) => {
        try {
            let res = await OrganizationService.getOrgStructureAttribute(data?.org_id);

            const container = document.createElement("div");
            document.body.appendChild(container);

            ReactDOM.render(
                <Popup
                    visible={true}
                    enableBodyScroll={true}
                    width={600}
                    height={600}
                    showTitle={true}
                    title={`Алба, хэлтэс [${data?.department}]`}
                    contentRender={() => {
                        if (res.data.length === 0) return <span>Мэдээлэл байхгүй байна.</span>;
                        return (
                            <div style={{ padding: 10, overflowY: "auto", height: "100%", }}>
                                {res.data.map((data, index) => (
                                    <div key={index} style={{ marginBottom: 15 }}>
                                        <div style={{ fontWeight: "bold", marginBottom: 5 }}>{data.d_name}</div>
                                        <div dangerouslySetInnerHTML={{ __html: data.description }} />
                                    </div>
                                ))}
                            </div>
                        );
                    }}
                    dragEnabled={true}
                    hideOnOutsideClick={true}
                    onHiding={() => {
                        ReactDOM.unmountComponentAtNode(container);
                        document.body.removeChild(container);
                    }}
                />,
                container
            );
        } catch (error) {
            console.error("Error fetching org structure attribute", error);
        }
    };

    const showPositionDesc = async (data) => {
        const container = document.createElement("div");
        document.body.appendChild(container);
        ReactDOM.render(
            <Popup
                visible={true}
                enableBodyScroll={true}
                width={600}
                height={600}
                showTitle={true}
                title={`Албан тушаалын тодорхойлолт [${data?.full_name + '-' + data?.position_name}]`}
                contentRender={() => {
                    return (
                        <object width="100%" height="100%"
                            data={urlServer + '/api/file/documents/' + data?.position_file_name}
                            type="application/pdf" />
                    );
                }}
                dragEnabled={true}
                hideOnOutsideClick={true}
                onHiding={() => {
                    ReactDOM.unmountComponentAtNode(container);
                    document.body.removeChild(container);
                }}
            />,
            container
        );
    };

    const emailIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M464 64H48C21.49 64 0 85.49 0 112v288c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V112c0-26.51-21.49-48-48-48zm0 48v40.805c-22.422 18.259-58.168 46.651-134.587 106.49-16.841 13.247-50.201 45.072-73.413 44.701-23.208.375-56.579-31.459-73.413-44.701C106.18 199.465 70.425 171.067 48 152.805V112h416zM48 400V214.398c22.914 18.251 55.409 43.862 104.938 82.646 21.857 17.205 60.134 55.186 103.062 54.955 42.717.231 80.509-37.199 103.053-54.947 49.528-38.783 82.032-64.401 104.947-82.653V400H48z"/></svg>`
    const telIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style="transform: scaleX(-1);"><path d="M476.5 22.9L382.3 1.2c-21.6-5-43.6 6.2-52.3 26.6l-43.5 101.5c-8 18.6-2.6 40.6 13.1 53.4l40 32.7C311 267.8 267.8 311 215.4 339.5l-32.7-40c-12.8-15.7-34.8-21.1-53.4-13.1L27.7 329.9c-20.4 8.7-31.5 30.7-26.6 52.3l21.7 94.2c4.8 20.9 23.2 35.5 44.6 35.5C312.3 512 512 313.7 512 67.5c0-21.4-14.6-39.8-35.5-44.6zM69.3 464l-20.9-90.7 98.2-42.1 55.7 68.1c98.8-46.4 150.6-98 197-197l-68.1-55.7 42.1-98.2L464 69.3C463 286.9 286.9 463 69.3 464z"/></svg>`

    const infoCell = ({ data }) => {
        return (
            <ButtonGroup stylingMode="text" visible={!data.child_count} className="list-button-group" selectionMode="none"
                elementAttr={{ style: { fontSize: '12px', padding: '2px 6px' } }}
                items={[
                    data.department && { id: 1, icon: 'info', hint: 'Чиг үүрэг, үйл ажиллагаа' },
                    data.department && (data.position_file_name || data.email || data.phone) && { id: 'sep1', text: '|', disabled: true, cssClass: 'separator-btn', },
                    data.position_file_name && { id: 2, icon: 'accountbox', hint: 'Ажлын байрны тодорхойлолт' },
                    data.email && { id: 3, icon: emailIcon, hint: `Имэйл: ${data.email}` },
                    data.phone && { id: 4, icon: telIcon, hint: `Ажлын утас: ${data.phone}` },
                ].filter(Boolean)}
                onItemClick={(e) => {
                    switch (e.itemData?.id) {
                        case 1:
                            showOrgAttrPopup(data)
                            break;
                        case 2:
                            showPositionDesc(data)
                            break;
                        default:
                            break;
                    }
                }
                }
            />
        )
    }

    return (<div style={{ width: "100%" }}>
        <TreeList
            dataSource={props.data}
            id="org_structure_tree_list"
            keyExpr="org_exp"
            parentIdExpr="parent_exp"
            dataStructure="plain"
            wordWrapEnabled={true}
            showRowLines={true}
            showColumnLines={false}
            onCellPrepared={onCellPrepared}
            defaultExpandedRowKeys={[1, 2]}
        >
            <SearchPanel visible={true} placeholder="Хайх..." />
            <Column dataField="department" caption="Алба хэлтэс" />
            <Column dataField="full_name" caption="Овог нэр" width={220} cellRender={employeeCell} />
            <Column dataField="position_name" caption="Албан тушаал" />
            <Column cellRender={infoCell} alignment='center' width={150} name='btn-cell' />
        </TreeList>

    </div >)
}

export default OrgTable;




