import React, { useState, useEffect, useRef } from "react";
import SelectBox from "devextreme-react/select-box";
import { getYears } from "../../util";
import BudgetService from "../../services/api/budget";
import notify from "devextreme/ui/notify";
import BudgetOfferOne from "./components/budget_tuswiin_sanal/BudgetOfferOne";
import BudgetOfferVacancy from "./components/budget_tuswiin_sanal/BudgetOfferVacancy";
import BudgetOfferOneAndHalf from "./components/budget_tuswiin_sanal/BudgetOfferOneAndHalf";
import { useLocation } from "react-router-dom";
import BudgetOfferEconTypeOne from "./components/budget_tuswiin_sanal/BudgetOfferEconTypeOne";
import BudgetOfferEconTypeTwo from "./components/budget_tuswiin_sanal/BudgetOfferEconTypeTwo";
import BudgetOfferListMinistry from "./components/budget_tuswiin_sanal/BudgetOfferListMinistry";
import _ from "lodash";
import { useContext } from "react";
import { UserContext } from "../../hooks/UserContext";
import ProposalService from "../../services/api/proposal";
import TextBox from "devextreme-react/text-box";
import soyombo from '../../assets/imgs/soyombo.png'

const BudgetTuswiinTusul = () => {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear() + 1);
    const [organizations, setOrganizations] = useState([]);
    const location = useLocation();
    const orgId = location.state?.orgId !== undefined ? location.state?.orgId : null;
    const [chosenOrganization, setChosenOrganization] = useState(location.state?.orgId !== undefined ? location.state?.orgId : null);
    const [chosenValue, setChosenValue] = useState(location.state?.orgId !== undefined ? location.state?.orgId : null)
    const [budgetStatusName, setBudgetStatusName] = useState('батлагдсан');
    const { user } = useContext(UserContext)
    const [selectedStatus, setSelectedStatus] = useState(0);
    const [selectedStatusName, setSelectedStatusName] = useState('');
    const [statusData, setStatusData] = useState([]);
    const [ursgalType, setUrsgalType] = useState(true);
    const [hurunguType, setHurunguType] = useState(true);
    const [mainData, setMainData] = useState([]);
    // const [loader, setLoader] = useState(true)
    const [values, setValues] = useState({
        nemegdeh_oron_too: 0,
        ursgal: 0,
        hurungiin: 0,
        nemegdeh_niit_zarlaga: 0,
        niit_oron_too: 0,
        niit_tusuv: 0
    })

    const loadOrganizations = async () => {
        try {
            let r = await BudgetService.loadBudgetOfferOrgs(currentYear);
            setBudgetStatusName(r[0].budget_status_name);
            setOrganizations([
                {
                    parent_id: 'ALL',
                    org_id: 'ALL',
                    name: 'БҮГД',
                    parent_name: 'БҮГД',
                },
                ...r
            ]);
        } catch (e) {
            console.log(e.message);
        }
    }

    useEffect(() => {
        loadStatusList()
        loadOrganizations();
    }, []);

    useEffect(() => {
        if (orgId) {
            setChosenValue(orgId)
            let id = _.find(organizations, (b) => b.org_id === orgId)?.parent_id;
            setChosenOrganization(id);
        } else {
            setChosenValue("ALL")
            setChosenOrganization("ALL");
        }
    }, [orgId && organizations && statusData])

    useEffect(() => {
        loadStatusList();
    }, [chosenOrganization, currentYear])

    const handleOrganisationChooser = (e) => {
        setChosenValue(e.value)
        let orgId = _.find(organizations, (b) => b.org_id === e.value)?.parent_id;
        setChosenOrganization(orgId);
    }

    const orgIdBySoa = user.organization.obt_id === 1 ? chosenOrganization : chosenValue;

    const loadStatusList = async () => {
        try {
            let r = await ProposalService.planOfferProjectStatusList(location.state === null ? chosenOrganization : _.find(organizations, (b) => b.org_id === orgId)?.parent_id, currentYear);
            setSelectedStatus(r && r.data.length > 0 ? r.data[0].id : 0);
            setSelectedStatusName(r && r.data.length > 0 ? r.data[0].status_name : '');
            setStatusData(r.data);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }
    const selectBoxFieldRender = (data) => {
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TextBox className={data && `proposal-status-${data.id}`}
                    inputAttr={{ 'aria-label': 'name' }}
                    defaultValue={data && data.name + `\n (${data.cnt})`}
                    readOnly={true} />
            </div>
        );
    }
    const selectBoxItemRender = (data) => {
        return (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className={data && `proposal-status-${data.id}`} style={{ marginLeft: 5, marginRight: 5 }}>{data && data.name} ({data.cnt})</div>
            </div>
        );
    }

    // useEffect(() => {
    //     selectedStatus !== 0 && orgIdBySoa !== undefined && chartData();
    //     setLoader(true)
    // }, [currentYear, chosenOrganization, selectedStatus])

    // const chartData = async () => {
    //     let org_id = chosenOrganization === "ALL" ? 'null' : chosenOrganization;
    //     const { data } = await ProposalService.listDetailMinistryOffer(currentYear, org_id, selectedStatus);
    //     setMainData(data);
    //     setLoader(false)
    // }

    return (
        <div className="budgetTuswiinTusul">
            {/* <LoadPanelComponent position={{ of: '#mainLayout' }} visible={loader} /> */}
            <div style={{ paddingBottom: 10, display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <SelectBox
                        label="Төсвийн жил"
                        items={getYears(true)}
                        width="10rem"
                        defaultValue={currentYear}
                        onValueChanged={(e) => setCurrentYear(e.value)}
                        placeholder="сонгох" />
                </div>
                <div>
                    <SelectBox
                        items={organizations}
                        defaultValue={orgId || "ALL"}
                        disabled={location.state === null ? false : true}
                        label="Байгууллага"
                        width='22rem'
                        valueExpr="org_id"
                        displayExpr={user.organization.obt_id === 1 ? "parent_name" : "name"}
                        onInitialized={() => setChosenValue}
                        onValueChanged={handleOrganisationChooser}
                        placeholder={user.organization.obt_id !== 3 ? 'БҮГД' : user.organization.name}
                    />
                </div>
                <div>
                    <SelectBox
                        items={statusData}
                        label={'Төлөв'}
                        defaultValue={selectedStatus}
                        width={'16rem'}
                        value={selectedStatus}
                        valueExpr="id"
                        displayExpr="name"
                        inputAttr={{ 'aria-label': 'Templated Product' }}
                        fieldRender={selectBoxFieldRender}
                        itemRender={selectBoxItemRender}
                        noDataText={'Тухайн жил дээр төсвийн санал үүсгээгүй байна'}
                        onValueChanged={(e) => setSelectedStatus(e.value)}
                        onSelectionChanged={(e) => setSelectedStatusName(e.selectedItem.status_name)}
                        placeholder="сонгох"
                    />
                </div>
            </div>
            <div>
                <h5>{user.organization.name.toUpperCase()} - {currentYear} ОНЫ ТӨСВИЙН ТӨСЛИЙН ТАНИЛЦУУЛГА</h5>
                <div>
                    {user.start_of_ancestry === 260 &&
                        <div style={{ textAlign: 'justify' }}>
                            <p>Хууль зүй, дотоод хэргийн сайдын эрхлэх асуудлын хүрээний агентлаг, байгууллагын {currentYear} оны үр дүнд суурилсан төсвийн төлөвлөгөөг салбарт батлагдсан хууль,
                                Монгол Улсын Хөгжлийн бодлого төлөвлөлтийн баримт бичигтэй уялдуулан, Монгол Улсын тусгаар тогтнол, үндэсний аюулгүй байдлыг хамгаалах, нийтийн хэв журам,
                                олон нийтийн аюулгүй байдлыг хангах, гэмт хэрэг зөрчлөөс урьдчилан сэргийлэх, хууль боловсруулах, сахиулах, мөрдүүлэх үндсэн чиг үүргийг хэрэгжүүлэхэд шаардлагатай
                                **** орон тоо, **** тэрбум төгрөгийн урсгал зардал, шинээр эхлэх болон үргэлжилж байгаа хөрөнгө оруулалтын төсөл арга хэмжээ, тоног төхөөрөмж, их засварт шаардлагатай **** тэрбум төгрөгийн
                                хөрөнгө оруулалтын зардал, нийт **** тэрбум төгрөгийг төсвийг нэмж, Төсвийн ерөнхийлөн захирагчийн {currentYear} оны төсвийн төслийг ******* орон тоо, бүхий ***** тэрбум төгрөг байхаар нэгтгэн,
                                хянан боловсруулаад байна. ​</p>
                        </div>
                    }
                    {user.start_of_ancestry === 144 &&
                        <div style={{ textAlign: 'justify' }}>
                            <p>Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн сайдын эрхлэх асуудлын хүрээний агентлаг, байгууллагын {currentYear} оны үр дүнд суурилсан төсвийн төлөвлөгөөг салбарт батлагдсан хууль,
                                Монгол Улсын Хөгжлийн бодлого төлөвлөлтийн баримт бичигтэй уялдуулан хүн амын хүнсний хангамж, аюулгүй байдлыг хангах, мал аж ахуй, газар тариалан хөгжүүлэх,
                                таримал болон бэлчээрийн ургамлыг хамгаалах үндсэн чиг үүргийг хэрэгжүүлэхэд шаардлагатай **** орон тоо, **** тэрбум төгрөгийн урсгал зардал,
                                шинээр эхлэх болон үргэлжилж байгаа хөрөнгө оруулалтын төсөл арга хэмжээ, тоног төхөөрөмж, их засварт шаардлагатай **** тэрбум төгрөгийн хөрөнгө оруулалтын зардал,
                                нийт **** тэрбум төгрөгийг төсвийг нэмж, Төсвийн ерөнхийлөн захирагчийн {currentYear} оны төсвийн төслийг ******* орон тоо, бүхий ***** тэрбум төгрөг байхаар нэгтгэн, хянан боловсруулаад байна. ​</p>
                        </div>
                    }
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 800, margin: 'auto', textAlign: 'center' }}>
                    <div className="triangle-up">
                        <a style={{ color: '#fff', width: 400, position: 'absolute', left: '-200px', bottom: '-140px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }} href="https://legalinfo.mn/mn/detail/15406" rel="noreferrer" target="_blank">
                            <img src={soyombo} width='30' alt="" />
                            <strong>АЛСЫН ХАРАА 2050</strong>
                            <span>МОНГОЛ УЛСЫН УРТ ХУГАЦААНЫ ХӨГЖЛИЙН БОДЛОГО​</span>
                            <span>(30 жил)</span></a>
                    </div>
                    <div style={{ background: '#103087', padding: 10 }}><a style={{ color: '#fff' }} href="https://legalinfo.mn/mn/detail?lawId=16390082532431&type=3" rel="noreferrer" target="_blank">ШИНЭ СЭРГЭЛТИЙН БОДЛОГО​</a></div>
                    <div style={{ background: '#103087', padding: 10 }}><a style={{ color: '#fff' }} href="https://legalinfo.mn/mn/detail/15584" rel="noreferrer" target="_blank">МОНГОЛ УЛСЫГ 2021-2025 ОНД ХӨГЖҮҮЛЭХ ТАВАН ЖИЛИЙН ҮНДСЭН ЧИГЛЭЛ​</a></div>
                    <div style={{ background: '#103087', padding: 10 }}><a style={{ color: '#fff' }} href="https://legalinfo.mn/mn/detail?lawId=15586" rel="noreferrer" target="_blank">МОНГОЛ УЛСЫН ЗАСГИЙН ГАЗРЫН 2020-2024 ОНЫ ҮЙЛ АЖИЛЛАГААНЫ ХӨТӨЛБӨР ​</a></div>
                    {user.start_of_ancestry === 260 && <div style={{ background: '#103087', padding: 10 }}><a style={{ color: '#fff' }} href="https://legalinfo.mn/mn/detail?lawId=16759684448041&showType=1" rel="noreferrer" target="_blank">МОНГОЛ УЛСЫН ХӨГЖЛИЙН 2025 ОНЫ ТӨЛӨВЛӨГӨӨ ​</a></div>}
                    {user.start_of_ancestry === 144 && <div style={{ background: '#103087', padding: 10 }}><a style={{ color: '#fff' }} href="https://legalinfo.mn/mn/detail?lawId=16530824651591" rel="noreferrer" target="_blank">ХҮНСНИЙ ХАНГАМЖ, АЮУЛГҮЙ БАЙДЛЫГ ХАНГАХ ТАЛААР АВАХ АРГА ХЭМЖЭЭНИЙ ТУХАЙ ​УЛСЫН ИХ ХУРЛЫН  36-р ТОГТООЛЫГ ХЭРЭГЖҮҮЛЭХ АРГА ХЭМЖЭЭ-НИЙ ТӨЛӨВЛӨГӨӨ​ ​</a></div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 10 }}>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>1. НИЙТ ОРЛОГО, ЗАРЛАГА /дүн, сая₮/</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div className="card-body">
                            {selectedStatus !== 0 && orgIdBySoa !== undefined && <BudgetOfferListMinistry year={currentYear} chosenOrganization={orgIdBySoa} type={'eza'} budgetStatusName={budgetStatusName.toLowerCase()} status={selectedStatus} />}
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>2. НИЙТ ОРЛОГО /дүн, сая₮/</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div className="card-body">
                            {/* <BudgetOfferListMinistry mainData={mainData} year={currentYear} type={'orlogo'} chosenOrganization={orgIdBySoa} /> */}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                        <div className="card" style={{ flex: 1 }}>
                            <div className="card-header" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontWeight: 700 }}>3. {currentYear - 1} ОНЫ {budgetStatusName.toUpperCase()} ТӨСӨВ /дүн, сая₮/</span>
                            </div>
                            <div className="card-body">
                                {
                                    orgIdBySoa !== undefined && <BudgetOfferEconTypeOne year={currentYear - 1} chosenOrganization={orgIdBySoa} />
                                }
                            </div>
                        </div>
                        <div className="card" style={{ flex: 1 }}>
                            <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                                <div style={{ fontWeight: "bold", paddingTop: 10 }}>4. {currentYear} ОНЫ ТӨСВИЙН ТӨСӨЛ /дүн, сая₮/</div>
                                <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                            </div>
                            <div className="card-body">
                                {
                                    selectedStatus !== 0 && orgIdBySoa !== undefined && <BudgetOfferEconTypeTwo year={currentYear} chosenOrganization={orgIdBySoa} status={selectedStatus} />
                                }
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>5. УРСГАЛ ЗАРДАЛ /Агентлаг, байгууллага/ /дүн, сая₮/</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '3rem', backgroundColor: '#EEF0F4', padding: 10, margin: '10px 10px 0 10px' }}>
                            <div style={{ display: 'flex', gap: 5 }}>
                                <input type="radio" id="ursgal_salbar" name="ursgal_salbar"
                                    checked={ursgalType} onChange={() => setUrsgalType(true)}
                                />
                                <label for="ursgal_salbar" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Салбараар</label>
                            </div>
                            <div style={{ display: 'flex', gap: 5 }}>
                                <input type="radio" id="ursgal_org" name="ursgal_org"
                                    checked={!ursgalType} onChange={() => setUrsgalType(false)}
                                />
                                <label for="ursgal_org" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Байгууллагаар</label>
                            </div>
                        </div>
                        <div className="card-body">
                            {selectedStatus !== 0 && orgIdBySoa !== undefined && <BudgetOfferOne year={currentYear} chosenOrganization={user.organization.obt_id === 1 ? chosenOrganization : chosenValue} budgetStatusName={budgetStatusName.toLowerCase()} status={selectedStatus} />}
                            {/* {<BudgetOfferListMinistry mainData={mainData} year={currentYear} type={ursgalType ? 'ursgal_salbar' : 'ursgal_org'} chosenOrganization={orgIdBySoa} />} */}
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>6. ХӨРӨНГИЙН ЗАРДАЛ /Агентлаг, байгууллага/ /дүн, сая₮/</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '3rem', backgroundColor: '#EEF0F4', padding: 10, margin: '10px 10px 0 10px' }}>
                            <div style={{ display: 'flex', gap: 5 }}>
                                <input type="radio" id="hurungu_salbar" name="hurungu_salbar"
                                    checked={hurunguType} onChange={() => setHurunguType(true)}
                                />
                                <label for="hurungu_salbar" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Салбараар</label>
                            </div>
                            <div style={{ display: 'flex', gap: 5 }}>
                                <input type="radio" id="hurungu_org" name="hurungu_org"
                                    checked={!hurunguType} onChange={() => setHurunguType(false)}
                                />
                                <label for="hurungu_org" style={{ color: '#15186A', fontWeight: 'bold', fontSize: 12 }}>Байгууллагаар</label>
                            </div>
                        </div>
                            {/* {<BudgetOfferListMinistry mainData={mainData} year={currentYear} type={hurunguType ? 'hurungu_salbar' : 'hurungu_org'} chosenOrganization={orgIdBySoa} />} */}
                        <div className="card-body">
                            {
                                selectedStatus !== 0 && orgIdBySoa !== undefined &&
                                <BudgetOfferOneAndHalf year={currentYear} chosenOrganization={orgIdBySoa} budgetStatusName={budgetStatusName.toLowerCase()} status={selectedStatus} />
                            }
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>7. ОРОН ТОО</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div className="card-body">
                            {
                                selectedStatus !== 0 && orgIdBySoa !== undefined &&
                                <BudgetOfferVacancy year={currentYear}
                                    chosenOrganization={orgIdBySoa}
                                    budgetStatusName={budgetStatusName.toLowerCase()}
                                    status={selectedStatus} />
                            }
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-header" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: "bold", paddingTop: 10 }}>8. ХӨТӨЛБӨР, АРГА ХЭМЖЭЭ</div>
                            <div className={`proposal-status-${selectedStatus}`}>{selectedStatusName}</div>
                        </div>
                        <div className="card-body">
                            {selectedStatus !== 0 && orgIdBySoa !== undefined && <BudgetOfferListMinistry year={currentYear} chosenOrganization={orgIdBySoa} type={'agendaEvent'} budgetStatusName={budgetStatusName.toLowerCase()} status={selectedStatus} />}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BudgetTuswiinTusul;



// Байгууллагаар {selectedStatus !== 0 && orgIdBySoa !== undefined && <BudgetOfferListMinistry year={currentYear} chosenOrganization={orgIdBySoa} type={'org'} budgetStatusName={budgetStatusName.toLowerCase()} status={selectedStatus} />}
