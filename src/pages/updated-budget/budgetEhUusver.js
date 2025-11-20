import React, {useState, useEffect} from "react";
import SelectBox from "devextreme-react/select-box";
import {getYears} from "../../util";
import EhUusverHeadInfo from "./components/eh-uusver/EhUusverHeadInfo";
import BudgetService from "../../services/api/budget";
import notify from "devextreme/ui/notify";
import EhUusverDataGrid from "./components/eh-uusver/EhUusverDataGrid";
import EhUusverJileer from "./components/eh-uusver/EhUusverJileer";
import EhUusverPieEza from "./components/eh-uusver/EhUusverPieEza";
import EhUusverMonthly from "./components/eh-uusver/EhUusverMonthly";

const BudgetEhUusver = (props) => {
    const [rootData, setRootData] = useState([]);
    const [calculatedPercentage, setCalculatedPercentage] = useState(null);
    const [calculatedGuitestgelPercentage, setCalculatedGuitsetgelPercentage] = useState(null);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [orgs, setOrgs] = useState([]);
    const [chosenValue, setChosenValue] = useState('ALL');

    const rootDataSetter = (root, handler) => {
        if (handler) {
            if (root && rootData && ( (root.todotgoson2 && rootData.todotgoson2) || (root.todotgoson && rootData.todotgoson) || (root.batlagdsan && rootData.batlagdsan) )) {
                if (root.guitsetgel && rootData.guitsetgel) {
                    setCalculatedGuitsetgelPercentage(root.guitsetgel * 100 / rootData.guitsetgel);
                } else {
                    setCalculatedGuitsetgelPercentage(null);
                }
                let a = root.todotgoson2 ? root.todotgoson2 : (root.todotgoson ? root.todotgoson : root.batlagdsan);
                let b = rootData.todotgoson2 ? rootData.todotgoson2 : (rootData.todotgoson ? rootData.todotgoson : rootData.batlagdsan);
                setCalculatedPercentage(a * 100 / b);
            } else {
                setCalculatedPercentage('')
                setCalculatedGuitsetgelPercentage('')
            }
        } else {
            setCalculatedPercentage(null);
            setCalculatedGuitsetgelPercentage(null);
            setRootData(root);
        }
    }

    const loadOrgs = async () => {
        try {
            let r = await BudgetService.getFilteredOrganizations(currentYear);
            setOrgs([
                {
                    budget_year: currentYear,
                    text_name: 'БҮГД',
                    value_name: 'ALL',
                },
                ...r
            ])
        } catch (e) {
            notify(e.message, "error", 2000)
        }
    }

    useEffect(() => {
        loadOrgs();
    }, [currentYear])

    return (
        <div>
            <div className={'card'} style={{padding: 10, marginBottom: 10, display: 'flex', flexDirection: 'row'}}>
                <div style={{display: 'flex'}}>
                    <div style={{display: 'flex', alignItems: 'center', padding: '0 10px 0 10px'}}>Төсвийн жил:</div>
                    <div>
                        <SelectBox
                            items={getYears(true)}
                            defaultValue={currentYear}
                            width={100}
                            onValueChanged={(e) => setCurrentYear(e.value)}
                            placeholder="сонгох"/>
                    </div>
                </div>
                <div style={{display: 'flex'}}>
                    <div style={{display: 'flex', alignItems: 'center', padding: '0 10px 0 10px'}}>Байгууллага:</div>
                    <div>
                        {orgs && orgs.length != 0 && <SelectBox
                            items={orgs}
                            defaultValue={chosenValue}
                            width={350}
                            valueExpr="value_name"
                            displayExpr="text_name"
                            onValueChanged={(e) => setChosenValue(e.value)}
                            placeholder="сонгох"/>}
                    </div>
                </div>
                <div style={{display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'flex-end'}}>
                    {chosenValue !== 'ALL' && <span>Сонгосон байгууллага: <span style={{fontWeight: 'bold'}}>{chosenValue} </span></span>}
                    {calculatedPercentage && <span> | Нийт төсвийн: <span style={{fontWeight: 'bold'}}>{calculatedPercentage.toFixed(2)}%</span></span>}
                    {calculatedGuitestgelPercentage && <span> | Нийт гүйцэтгэлийн: <span style={{fontWeight: 'bold'}}>{calculatedGuitestgelPercentage.toFixed(2)}%</span></span>}
                </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <EhUusverHeadInfo year={currentYear} rootDataSetter={rootDataSetter} chosenValue={chosenValue}/>
                <div style={{ display: 'flex', flexDirection: 'row',flex: 1 }}>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР БАЙГУУЛЛАГААР /сая ₮/</span>
                            </div>
                            <div className="card-body" style={{paddingTop: "4rem", paddingBottom: "5.5rem"}}>
                                <EhUusverDataGrid year={currentYear} chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5 , width: "50%"}}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР ЖИЛЭЭР /сая ₮/</span>
                            </div>
                            <div className="card-body">
                                <EhUusverJileer chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'row',flex: 1 }}>
                    <div style={{ flex: 0.5 , width: "50%"}}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. ЭДИЙН ЗАСГИЙН АНГИЛЛААР</span>
                            </div>
                            <div className="card-body">
                                <EhUusverPieEza year={currentYear} chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. ТӨСӨВ ГҮЙЦЭТГЭЛ /сараар, сая ₮/33</span>
                            </div>
                            <div className="card-body">
                                <EhUusverMonthly year={currentYear} chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BudgetEhUusver;
