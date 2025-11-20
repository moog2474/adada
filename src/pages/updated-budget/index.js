import React, {useEffect, useState} from "react";
import UpdatedBudgetBarChart from "./components/UpdatedBudgetBarChart";
import UpdatedBudgetDoughnutChart from "./components/UpdatedBudgetDoughnutChart";
import UpdatedBudgetDoughnutList from "./components/UpdatedBudgetDoughnutList";
import UpdatedBudgetListWithOrgs from "./components/UpdatedBudgetListWithOrgs";
import SelectBox from "devextreme-react/select-box";
import {getYears} from "../../util";
import BudgetService from "../../services/api/budget";
import notify from "devextreme/ui/notify";
import {Popup} from "devextreme-react/popup";
import {Button} from "devextreme-react/button";
import lawIcon from "../../assets/imgs/laaawIcon.svg";
import _ from "lodash";
import EhUusverHeadInfo from "./components/eh-uusver/EhUusverHeadInfo";

const UpdatedBudget = (props) => {
    const repayment = props.repayment;
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
    const [law, setLaw] = useState([])
    const [showLawModal, setShowLawModal] = useState(false);
    const [selectedOrg, setSelectedOrg] = useState('БҮГД');
    const [thirdChartVisible, setThirdChartVisible] = useState(false);
    const [secondChartVisible, setSecondChartVisible] = useState(false);
    const [firstChartVisible, setFirstChartVisible] = useState(false);
    const [fourthChartVisible, setFourthChartVisible] = useState(false);
    const [incomeOutcome, setIncomeOutcome] = useState([
        {id: 2, text: 'Нийт орлого'},
        {id: 1, text: 'Нийт зардал'},
        {id: 4, text: 'Зардлыг санхүүжүүлэх эх үүсвэр'},
        {id: 3, text: 'Эргэн төлөгдөх төлбөр'},
    ])
    const [selectedType, setSelectedType] = useState( repayment===undefined ? 2 : repayment);
    const loadLaw = async () => {
        try {
            let r = await BudgetService.getBudgetLawByYear(currentYear - 1);
            setLaw(r)
        } catch (e) {
            notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        loadLaw()
    }, [currentYear])

    const numberThreeClicker = (e) => {
        if (e === selectedOrg) {
            setSelectedOrg('БҮГД')
        } else {
            setSelectedOrg(e);
        }
    }

    return (
        <div className="updatedBudget">
            <Popup
                visible={showLawModal}
                onHiding={() => setShowLawModal(false)}
                hideOnOutsideClick={true}
                showTitle={false}
            >
                <div style={{ height: '100%' }}>
                    {law && law.length != 0 && showLawModal && <iframe id="lawForBudget" width="100%" height="100%" src={law[0].legal_url}></iframe>}
                </div>
            </Popup>
            <Popup
                visible={thirdChartVisible}
                onHiding={() => setThirdChartVisible(false)}
                hideOnOutsideClick={true}
                height={550}
                title={`3. Нэгдсэн төсвийн ${_.find(incomeOutcome, { 'id': selectedType }).text.toLowerCase()} бүтэц байгууллагаар /%/ тэрбум ₮`}
                showTitle={false}
            >
                <UpdatedBudgetDoughnutChart currentYear={currentYear} currentType={selectedType} callFunc={numberThreeClicker} visibleLegend={true}/>
            </Popup>
            <Popup
                visible={firstChartVisible}
                onHiding={() => setFirstChartVisible(false)}
                hideOnOutsideClick={true}
                height={550}
                title={`1. УЛСЫН ТӨСВИЙН ${_.find(incomeOutcome, { 'id': selectedType }).text.toUpperCase()} ЕРӨНХИЙЛӨН ЗАХИРАГЧААР`}
                showTitle={false}
            >
                <UpdatedBudgetListWithOrgs currentYear={currentYear} currentType={selectedType}/>
            </Popup>
            <Popup
                visible={secondChartVisible}
                onHiding={() => setSecondChartVisible(false)}
                hideOnOutsideClick={true}
                height={600}
                title={`2. ТӨСӨВ /жилээр тэрбум ₮/`}
                showTitle={false}
            >
                <UpdatedBudgetBarChart currentType={selectedType}/>
            </Popup>
            <Popup
                visible={fourthChartVisible}
                onHiding={() => setFourthChartVisible(false)}
                hideOnOutsideClick={true}
                height={500}
                title={selectedType === 3 ? `4. Нэгдсэн төсвийн ${_.find(incomeOutcome, { 'id': selectedType }).text.toLowerCase() + 'ийн'} бүтэц арга хэмжээгээр /жилээр тэрбум ₮/` : `4. Нэгдсэн төсвийн ${_.find(incomeOutcome, { 'id': selectedType }).text.toLowerCase().substring(0, _.find(incomeOutcome, { 'id': selectedType }).text.length - 1) + 'ын'} бүтэц эдийн засгийн ангилаллаар /%/ тэрбум ₮`}
                showTitle={false}
            >
                <UpdatedBudgetDoughnutList currentYear={currentYear} currentType={selectedType} currentOrg={selectedOrg}/>
            </Popup>
            <div className={'card'} style={{padding: 10, marginBottom: 10}}>
                <div style={{display: 'flex'}}>
                    <div style={{display: 'flex', alignItems: 'center', padding: '0 10px 0 10px'}}>Төсвийн жил:</div>
                    <div style={{width: 100}}>
                        <SelectBox
                            items={getYears(true)}
                            defaultValue={currentYear}
                            onValueChanged={(e) => setCurrentYear(e.value)}
                            placeholder="сонгох"/>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '20px' }}>
                        {law && law.length != 0 && <Button style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }} icon={lawIcon} onClick={() => setShowLawModal(true)} text={law[0].name}/>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '20px' }}>
                        <SelectBox
                            items={incomeOutcome}
                            valueExpr="id"
                            displayExpr="text"
                            defaultValue={selectedType}
                            visible={repayment===undefined ? true : false}
                            onValueChanged={(e) => setSelectedType(e.value)}
                        />
                    </div>
                </div>
            </div>
            {repayment && <div style={{ display: 'flex', flexDirection: 'column' }}>
                <EhUusverHeadInfo year={currentYear}/>
            </div>}
            <div style={{ display: 'flex', flexDirection: 'row' }}>
                <div style={{ flex: 1 }}>
                    <div className="card">
                        <div className="card-header">
                            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                {selectedType === 2 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. НИЙТ ТӨВЛӨРҮҮЛЭХ ОРЛОГО ЕРӨНХИЙЛӨН ЗАХИРАГЧААР</span>}
                                {selectedType === 1 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. УЛСЫН ТӨСВИЙН ЗАРЦУУЛАХ ЗАРДАЛ ЕРӨНХИЙЛӨН ЗАХИРАГЧААР</span>}
                                {selectedType === 4 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. НИЙТ ЗАРДЛЫГ САНХҮҮЖҮҮЛЭХ ЭХ ҮҮСВЭР</span>}
                                {selectedType === 3 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>1. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР</span>}
                                <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={'<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>'} onClick={() => setFirstChartVisible(true)}/>
                            </div>
                        </div>
                        <div className="card-body" style={{ height: selectedType === 3 && '474px' }}>
                            <UpdatedBudgetListWithOrgs currentYear={currentYear} currentType={selectedType}/>
                        </div>
                    </div>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ flex: 1 }}>
                        <div className="card">
                            <div className="card-header">
                                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                    {selectedType === 2 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. НИЙТ ТӨВЛӨРҮҮЛЭХ ОРЛОГО /жилээр, тэрбум ₮/</span>}
                                    {selectedType === 1 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. НИЙТ ЗАРДЛЫН ТӨСӨВ, ГҮЙЦЭТГЭЛ /жилээр, тэрбум ₮/</span>}
                                    {selectedType === 4 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. НИЙТ ЗАРДЛЫГ САНХҮҮЖҮҮЛЭХ ЭХ ҮҮСВЭРИЙН ТӨСӨВ ГҮЙЦЭТГЭЛ /жилээр, тэрбум ₮/</span>}
                                    {selectedType === 3 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>2. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР /жилээр, тэрбум ₮/</span>}
                                    <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={'<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>'} onClick={() => setSecondChartVisible(true)}/>
                                </div>
                            </div>
                            <div className="card-body">
                                <UpdatedBudgetBarChart currentType={selectedType}/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div style={{ display: 'flex' }}>
                <div style={{ flex: 1 }}>
                    <div className="card">
                        <div className="card-header">
                            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                {selectedType === 2 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. НИЙТ ТӨВЛӨРҮҮЛЭХ ОРЛОГО БАЙГУУЛЛАГААР /%/ тэрбум ₮</span>}
                                {selectedType === 1 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. НИЙТ ЗАРДАЛ БАЙГУУЛЛАГААР /%/ тэрбум ₮</span>}
                                {selectedType === 4 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. НИЙТ ЗАРДЛЫГ САНХҮҮЖҮҮЛЭХ ЭХ ҮҮСВЭР БАЙГУУЛЛАГААР /%/ тэрбум ₮</span>}
                                {selectedType === 3 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>3. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР БАЙГУУЛЛАГААР /%/ тэрбум ₮</span>}
                                <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={'<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>'} onClick={() => setThirdChartVisible(true)}/>
                            </div>
                        </div>
                        <div className="card-body">
                            <UpdatedBudgetDoughnutChart currentYear={currentYear} currentType={selectedType} callFunc={numberThreeClicker} visibleLegend={false}/>
                        </div>
                    </div>
                </div>
                <div style={{ flex: 1 }}>
                    <div className="card">
                        <div className="card-header">
                            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                                {selectedType === 2 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. ТЕЗ ОРЛОГО АРГА ХЭМЖЭЭГЭЭР /%/ тэрбум ₮</span>}
                                {selectedType === 1 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. НИЙТ ЗАРДЛЫН БҮТЭЦ ЭДИЙН ЗАСГИЙН АНГИЛЛААР /%/ тэрбум ₮</span>}
                                {selectedType === 4 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. НИЙТ ЗАРДЛЫГ САНХҮҮЖҮҮЛЭХ ЭХ ҮҮСВЭР НЭР ТӨРЛӨӨР /%/ тэрбум ₮</span>}
                                {selectedType === 3 && <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 'bold' }}>4. ЭРГЭН ТӨЛӨГДӨХ ТӨЛБӨР АРГА ХЭМЖЭЭГЭЭР /%/ тэрбум ₮</span>}
                                <Button style={{ border: '0px solid transparent', borderTopRightRadius: '15px' }} icon={'<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>'} onClick={() => setFourthChartVisible(true)}/>
                            </div>
                        </div>
                        <div className="card-body">
                            <UpdatedBudgetDoughnutList currentYear={currentYear} currentType={selectedType} currentOrg={selectedOrg}/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UpdatedBudget;
