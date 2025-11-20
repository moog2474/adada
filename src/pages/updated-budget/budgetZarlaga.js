import React, {useState, useEffect} from "react";

import SelectBox from "devextreme-react/select-box";
import {getYears} from "../../util";
import ZarlagaHeaderInfo from "./components/zarlaga/ZarlagaHeaderInfo";
import ZarlagaZadgaiChart from "./components/zarlaga/ZarlagaZadgaiChart";
import ZarlagaZadgaiGrid from "./components/zarlaga/ZarlagaZadgaiGrid";
import ExpensePivotGrid from "./components/zarlaga/ExpensePivotGrid";
import ZarlagaLastChart from "./components/zarlaga/ZarlagaLastChart";
import {Button} from "devextreme-react/button";
import UpdatedBudgetDoughnutChart from "./components/UpdatedBudgetDoughnutChart";
import {Popup} from "devextreme-react/popup";
import ExpenseOnlyPivotGrid from "./components/zarlaga/ExpenseOnlyPivotGrid";
import notify from "devextreme/ui/notify";
import BudgetService from "../../services/api/budget";

const BudgetZarlaga = (props) => {
    const [rootData, setRootData] = useState([]);
    const [calculatedPercentage, setCalculatedPercentage] = useState(null);
    const [calculatedGuitestgelPercentage, setCalculatedGuitsetgelPercentage] = useState(null);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [chosenValue, setChosenValue] = useState('ALL');
    const [firstChartVisible, setFirstChartVisible] = useState(false);
    const [orgs, setOrgs] = useState([]);
    const [chosenDataGridFilter, setChosenDataGridFilter] = useState({
        monthField: 'ALL',
        valueField: 'Батлагдсан'
    });
    const [pivotGridVisible, setPivotGridVisible] = useState(false);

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

    const globalFilterHandler = (value) => {
        if (value === chosenValue) {
            setChosenValue('ALL')
        } else {
            setChosenValue(value);
        }
    }

    const pivotGridToggler = () => {
        setPivotGridVisible(!pivotGridVisible);
    }

    const dataGridFilterHandler = (value) => {
        if (value.monthField === chosenDataGridFilter.monthField && value.valueField === chosenDataGridFilter.valueField) {
            setChosenDataGridFilter({
                monthField: 'ALL',
                valueField: 'Батлагдсан'
            })
        } else {
            setChosenDataGridFilter(value)
        }
    }

    return (
        <React.Fragment>
            <Popup
                visible={firstChartVisible}
                onHiding={() => setFirstChartVisible(false)}
                hideOnOutsideClick={true}
                height={550}
                // title={`2. УЛСЫН ТӨСВИЙН ${_.find(incomeOutcome, { 'id': selectedType }).text.toUpperCase()} ЕРӨНХИЙЛӨН ЗАХИРАГЧААР`}
                showTitle={false}
            >
                <UpdatedBudgetDoughnutChart currentYear={currentYear} currentType={1} callFunc={2} visibleLegend={true}/>
            </Popup>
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
                            width={350}
                            defaultValue={chosenValue}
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
                <ZarlagaHeaderInfo year={currentYear} filterOrgText={chosenValue} rootDataSetter={rootDataSetter}/>
                <div style={{ display: 'flex', flexDirection: 'row',flex: 1 }}>
                    <div style={{ flex: 0.5 }}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. БАЙГУУЛЛАГААР /{chosenDataGridFilter.monthField === 'ALL' ? '' : chosenDataGridFilter.monthField+'-р сар'+ ', ' +chosenDataGridFilter.valueField}сая ₮/</span>
                                <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px', float:'right', paddingTop:'10px',paddingRight:'5px'}} icon={'<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>'} onClick={() => setFirstChartVisible(true)}/>
                            </div>
                            <div className="card-body" style={{paddingTop: ".25rem", paddingBottom: "0rem"}}>
                                <ZarlagaZadgaiGrid year={currentYear} orgFilterText={chosenValue} callFunc={globalFilterHandler} chosenValue={chosenDataGridFilter}/>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card" style={{ height: "98%"}}>
                            <div className="card-header">
                                {/*<span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. БҮТЭЦ БАЙГУУЛЛАГААР /{chosenDataGridFilter.monthField === 'ALL' ? 'Жилээр' : chosenDataGridFilter.monthField+'-р сар'+ ', ' +chosenDataGridFilter.valueField}/</span>*/}
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. ТӨСӨВ ГҮЙЦЭТГЭЛ /сая ₮/</span>
                            </div>
                            <div className="card-body" style={{paddingBottom: "1.6rem"}}>
                                {/*<ZarlagaZadgaiSalbar year={currentYear} filterMonthObject={chosenDataGridFilter} filterOrgText={chosenValue}/>*/}
                                <ZarlagaLastChart filterOrgText={chosenValue}/>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'row',flex: 1 }}>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div style={{ flex: 0.5 }}>
                            <div className="card" >
                                <div className="card-header">
                                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. ЭДИЙН ЗАСГИЙН АНГИЛЛААР</span>
                                </div>
                                <div className="card-body">
                                    <ExpensePivotGrid year={currentYear} pivotGridHanlder={pivotGridToggler} chosenValue={chosenValue}/>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. ТӨСӨВ ГҮЙЦЭТГЭЛ /сараар, сая ₮/ {chosenValue === 'ALL' ? '' : chosenValue}</span>
                            </div>
                            <div className="card-body" style={{paddingBottom: "2.87rem"}}>
                                <ZarlagaZadgaiChart year={currentYear} chosenValue={chosenValue} callFunc={dataGridFilterHandler}/>
                            </div>
                        </div>
                    </div>
                </div>
           <div style={{display: 'flex', flexDirection: 'column'}}>
                    <div className="card">
                        <div className="card-header">
                            <span style={{fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold'}}>5. ЭДИЙН ЗАСГИЙН АНГИЛЛААР /сая ₮/</span>
                        </div>
                        <div className="card-body">
                            <ExpenseOnlyPivotGrid year={currentYear} chosenValue={chosenValue}/>
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default BudgetZarlaga;
