import React, {useState, useEffect} from "react";
import PlanService from "../../../services/api/plan";
import notify from "devextreme/ui/notify";
import DataGrid, {Column, Paging} from "devextreme-react/data-grid";
import {numberWithCommas} from "../../../util";

const HamaaguiShiljuuldegCom = (props) => {

    const [formData, setFormData] = useState([]);
    const [months, setMonths] = useState(Array.from(Array(12), (v, index) => index + 1));

    const loadFormData = async () => {
        try {
            let r = await PlanService.getHamaaguiEditRequest(props.selectedBudgetPlan.id);
            setFormData(r);
        } catch (e) {
            return notify(e.message, "warning", 3000);
        }
    }

    const customRender = (e) => {
        return <span>{numberWithCommas(e.text)} ₮</span>;
    }

    useEffect(() => {
        if (props.deps) {
            loadFormData();
        }
    }, [props.deps])

    return (
        <div>
            <DataGrid
                dataSource={formData}
                rowAlternationEnabled={true}
                showBorders={true}
                allowColumnResizing={true}
                noDataText = 'Дата байхгүй байна.'
            >
                <Paging defaultPageSize={20}/>
                <Column dataField="name" caption="Эдийн засгийн ангилал"/>
                {months.map((item, index) => (
                    <Column key={index} dataField={`${item}`} caption={item+'-р сар'} cellRender={customRender}/>
                ))}
            </DataGrid>
        </div>
    )
}

export default HamaaguiShiljuuldegCom
