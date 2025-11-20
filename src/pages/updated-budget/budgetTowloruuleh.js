import React, {useState, useEffect} from "react";
import SelectBox from "devextreme-react/select-box";
import {getYears} from "../../util";
import TowloruulehHeaderInfo from "./components/towloruuleh/TowloruulehHeaderInfo";
import TowloruulehZadgaiGrid from "./components/towloruuleh/TowloruulehZadgaiGrid";
import TowloruulehZadgaiSalbar from "./components/towloruuleh/TowloruulehZadgaiSalbar";
import TowloruulehTenYears from "./components/towloruuleh/TowloruulehTenYears";
import {Popup} from "devextreme-react/popup";
import {Button} from "devextreme-react/button";
import TowloruulehMonthly from "./components/towloruuleh/TowloruulehMonthly";
import notify from "devextreme/ui/notify";
import BudgetService from "../../services/api/budget";

const BudgetTowloruuleh = (props) => {
    const [rootData, setRootData] = useState([]);
    const [calculatedPercentage, setCalculatedPercentage] = useState(null);
    const [calculatedGuitestgelPercentage, setCalculatedGuitsetgelPercentage] = useState(null);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [chosenValue, setChosenValue] = useState('ALL');
    const [orgs, setOrgs] = useState([]);
    const [firstChartVisible, setFirstChartVisible] = useState(false);
    const [whichComponentMaxmized, setWhichComponentMaximized] = useState(null);
    const [chosenDataGridFilter, setChosenDataGridFilter] = useState({
        monthField: 'ALL',
        valueField: 'Батлагдсан'
    });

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

    const rootDataSetter = (root, handler) => {
        if (handler) {
            if (root && rootData && root.amount && rootData.amount) {
                if (root.guitsetgel && rootData.guitsetgel) {
                    setCalculatedGuitsetgelPercentage(root.guitsetgel * 100 / rootData.guitsetgel);
                } else {
                    setCalculatedGuitsetgelPercentage(null);
                }
                setCalculatedPercentage(root.amount * 100 / rootData.amount);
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

    useEffect(() => {
        loadOrgs()
    }, [currentYear])

    const popUpHandler = (trueFalser, value) => {
        setFirstChartVisible(trueFalser);
        setWhichComponentMaximized(value)
    }

    let maximizeIcon = '<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>';

    return (
        <React.Fragment>
            <Popup
                visible={firstChartVisible}
                onHiding={() => setFirstChartVisible(false)}
                hideOnOutsideClick={true}
                height={550}
                title={whichComponentMaxmized && whichComponentMaxmized === 1 ? 'НИЙТ ОРЛОГО' : ( whichComponentMaxmized === 2 ? 'ОРЛОГО ТӨРЛӨӨР' : ( whichComponentMaxmized === 3 ? 'ТӨСӨВ, ГҮЙЦЭТГЭЛ /жилээр, сая ₮/' : 'ТӨСӨВ, ГҮЙЦЭТГЭЛ /сараар, сая ₮/'))}
                showTitle={true}
            >
                    {whichComponentMaxmized === 1 && <TowloruulehZadgaiGrid year={currentYear} chosenValue={chosenValue}/>}
                    {whichComponentMaxmized === 2 && <TowloruulehZadgaiSalbar year={currentYear} filterMonthObject={chosenDataGridFilter} filterOrgText={chosenValue} legendVisible={true}/>}
                    {whichComponentMaxmized === 3 && <TowloruulehTenYears chosenValue={chosenValue}/>}
                    {whichComponentMaxmized === 4 && <TowloruulehMonthly year={currentYear} filterOrgText={chosenValue}/>}
            </Popup>
            <div className={'card'} style={{padding: 10, marginBottom: 10, display: 'flex', flexDirection: 'row'}}>
                <div style={{display: 'flex'}}>
                    <div style={{display: 'flex', alignItems: 'center', padding: '0 10px 0 10px'}}>Төсвийн жил:</div>
                    <div>
                        <SelectBox
                            items={getYears(true)}
                            width={100}
                            defaultValue={currentYear}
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
                <TowloruulehHeaderInfo year={currentYear} orlogoType="Бүгд" chosenValue={chosenValue} rootDataSetter={rootDataSetter}/>
                <div style={{ display: 'flex', flexDirection: 'row', flex: 1 }}>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1.БАЙГУУЛЛАГААР /сая ₮/</span>
                                    <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={maximizeIcon} onClick={() => popUpHandler(true, 1)}/>
                                </div>
                            </div>
                            <div className="card-body" style={{padding: "1.8rem 0"}}>
                                <TowloruulehZadgaiGrid year={currentYear} chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2.НИЙТ ОРЛОГЫН ТӨСӨВ /жилээр, сая ₮/</span>
                                    <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={maximizeIcon} onClick={() => popUpHandler(true, 3)}/>
                                </div>
                            </div>
                            <div className="card-body">
                                <TowloruulehTenYears chosenValue={chosenValue}/>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'row',flex: 1 }}>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3.ЭДИЙН ЗАСГИЙН АНГИЛЛААР /нэр төрөл, сая ₮/</span>
                                    <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={maximizeIcon} onClick={() => popUpHandler(true, 2)}/>
                                </div>
                            </div>
                            <div className="card-body">
                                <TowloruulehZadgaiSalbar year={currentYear} filterMonthObject={chosenDataGridFilter} filterOrgText={chosenValue} legendVisible={false}/>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: 0.5, width: "50%" }}>
                        <div className="card">
                            <div className="card-header">
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                    <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4.ТӨСӨВ, ГҮЙЦЭТГЭЛ /сараар, сая ₮/</span>
                                    <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={maximizeIcon} onClick={() => popUpHandler(true, 4)}/>
                                </div>
                            </div>
                            <div className="card-body">
                                <TowloruulehMonthly year={currentYear} filterOrgText={chosenValue}/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default BudgetTowloruuleh;
