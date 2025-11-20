import React, {useState, useEffect} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import {numberWithCommas} from "../../../../util";

const OrlogoDun = (props) => {
    const [incomeData, setIncomeData] = useState([]);

    const loadIncomeData = async () => {
        try {
            let r = await BudgetService.getIncomeAmount(props.year);
            setIncomeData(r);
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadIncomeData();
    }, [props.year])

    return (
        <div style={{ marginLeft: '20px',border: '2px solid green', borderRadius: '15px', padding: '5px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
            <h3 style={{ color: 'green' }}>Дүн</h3>
            <span style={{ color: 'green', fontSize: '40px' }}>{incomeData && incomeData.length != 0 && numberWithCommas(incomeData[0].amount * 1)} ₮</span>
        </div>
    )
}

export default OrlogoDun
