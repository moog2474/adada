import React, {useState, useEffect} from "react";
import DataGrid, {
    Column,
    Selection
} from "devextreme-react/data-grid";
import PlanService from "../../../services/api/plan";
import notify from "devextreme/ui/notify";
import {Popup} from "devextreme-react/popup";
import ExpenseEditRequestDetail from "./ExpenseEditRequestDetail";

const PlanExpenseEditRequest = () => {
    const [reqOrg, setReqOrg] = useState([]);
    const [selectedData, setSelectedData] = useState(null);
    const [detailModal, setDetailModal] = useState(false);

    const loadRequestOrgs = async () => {
        try {
            let r = await PlanService.getExpenseRequestSentOrganizations();
            setReqOrg(r);
        } catch (e) {
            notify(e.response.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadRequestOrgs()
    }, [])

    const onSelectionChanged = (e) => {
        setSelectedData(e.selectedRowsData[0]);
        setDetailModal(true);
    }

    const handlePopup = () => {
        setDetailModal(false);
    }

    return(
        <div>
            <DataGrid
                dataSource={reqOrg}
                onSelectionChanged={onSelectionChanged}
            >
                <Selection mode="single"/>
                <Column dataField="name" caption="Байгууллага"/>
                <Column dataField="aimag.name" caption="Харьяа"/>
                {/*<Column dataField="createdAt" caption="Илгээсэн огноо" dataType="date" format="yyyy-MM-dd hh:mm:ss"/>*/}
            </DataGrid>
            <Popup
                visible={detailModal}
                onHiding={() => { setDetailModal(false) }}
                hideOnOutsideClick={true}
                showCloseButton={true}
                showTitle={true}
                title="Деталь"
            >
                <ExpenseEditRequestDetail selectedData={selectedData} onModalCallBack={handlePopup}/>
            </Popup>
        </div>
    )
}

export default PlanExpenseEditRequest
