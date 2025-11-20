import React, { useState, useEffect, useContext } from "react";
import LoadPanelComponent from "../budget/components/loadPanel";
import OrganizationService from "../../services/api/organization";
import notify from "devextreme/ui/notify";
import { numberWithCommas11 } from "../../util";
import Button from "devextreme-react/button";
import { Popup } from "devextreme-react/popup";
import ScrollView from "devextreme-react/scroll-view";
import mediumiconslayout from "../../assets/imgs/icon/mediumiconslayout.png";
import './updatedStructures.css'
import { UserContext } from "../../hooks/UserContext";

const StructureHeaderInfo = (props) => {
    const { user } = useContext(UserContext)
    const [horizontalData, setHorizontalData] = useState({});
    const [loader, setLoader] = useState(false);
    const [orgStructureStatDetail, setOrgStructureStatDetail] = useState([]);
    const [showDetail, setShowDetail] = useState(false);
    const [isBranch, setIsBranch] = useState(null);
    let tez = user && user.organization && user.organization.obt_id === 1;

    const loadHorizontalData = async () => {
        try {
            setLoader(true);
            let r = await OrganizationService.getStructureHeadInfo(props.org_id);
            setHorizontalData(r.data[0]);
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, 'error', 2000);
        }
    }
    useEffect(() => {
        loadHorizontalData();
    }, [props.org_id]);

    const organizationStructureStatDetail = async (econ_code, branch) => {
        let result = await OrganizationService.organizationStructureStatDetail(props.org_id, econ_code);
        if (result && result.code === 200) {
            setOrgStructureStatDetail(result.data || []);
            setIsBranch(branch);
            setShowDetail(true);
        }
    }

    return (
        <div className={'row'} style={{ color: '#2f4864' }}>
            <LoadPanelComponent position={{ of: '#load5' }} visible={loader} />
            {horizontalData?.cnt_org > 0 && <div className="card" style={{ flex: 1 }}>
                <Button icon={mediumiconslayout} stylingMode={'text'} style={{ borderTopLeftRadius: 15 }} onClick={() => organizationStructureStatDetail('41', 1)} />
                <div className='emp-count-cart'>
                    <div className='emp-cart-desc'>{tez ? 'Нийт ​төсөвт байгууллага​' : 'Харьяа төсөвт байгууллага​'}</div>
                    <div className='emp-cart-num'> {numberWithCommas11(horizontalData.cnt_org)}</div>
                </div>
            </div>}
            {(horizontalData && horizontalData.cnt_worker_all !== horizontalData.cnt_worker) &&
                <div className="card" style={{ flex: 1 }}>
                    <Button icon={mediumiconslayout} stylingMode={'text'} style={{ borderTopLeftRadius: 15 }} onClick={() => organizationStructureStatDetail('45', 1)} />
                    <div className='emp-count-cart'>
                        <div className='emp-cart-desc'>{tez ? 'Салбарын нийт албан хаагчид' : 'Байгууллагын нийт албан хаагчид'}</div>
                        <div className='emp-cart-num'> {numberWithCommas11(horizontalData.cnt_worker_all)}</div>
                    </div>
                </div>}
            {(horizontalData && horizontalData.cnt_tetgever_all !== horizontalData.cnt_tetgever) &&
                <div className="card" style={{ flex: 1 }}>
                    <Button icon={mediumiconslayout} stylingMode={'text'} style={{ borderTopLeftRadius: 15 }} onClick={() => organizationStructureStatDetail('46', 1)} />
                    <div className='emp-count-cart'>
                        <div className='emp-cart-desc'>{tez ? 'Салбарын нийт тэтгэвэрт гарагч' : 'Байгууллагын нийт тэтгэвэрт гарагч'}</div>
                        <div className='emp-cart-num'> {numberWithCommas11(horizontalData.cnt_tetgever_all)}</div>
                    </div>
                </div>}
            {horizontalData?.cnt_worker > 0 &&
                <div className="card" style={{ flex: 1 }}>
                    <Button icon={mediumiconslayout} stylingMode={'text'} style={{ borderTopLeftRadius: 15 }} onClick={() => organizationStructureStatDetail('45', 0)} />
                    <div className='emp-count-cart'>
                        <div className='emp-cart-desc'> Байгууллагын албан хаагчид</div>
                        <div className='emp-cart-num'> {numberWithCommas11(horizontalData.cnt_worker)}</div>

                    </div>
                </div>}
            {horizontalData?.cnt_tetgever > 0 &&
                <div className="card" style={{ flex: 1 }}>
                    <Button icon={mediumiconslayout} stylingMode={'text'} style={{ borderTopLeftRadius: 15 }} onClick={() => organizationStructureStatDetail('46', 0)} />
                    <div className='emp-count-cart'>
                        <div className='emp-cart-desc'> Байгууллагын тэтгэвэрт гарагч</div>
                        <div className='emp-cart-num'> {numberWithCommas11(horizontalData.cnt_tetgever)}</div>
                    </div>
                </div>
            }
            <Popup
                visible={showDetail}
                title={orgStructureStatDetail[0]?.econ_category_name_2}
                hideOnOutsideClick={true}
                onHiding={() => setShowDetail(false)}
                height="auto" width={"80%"} maxHeight={'90vh'}
            >
                <ScrollView width='100%' height='100%'>
                    <div style={{ display: 'flex', padding: '20px 40px', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
                            <div style={{ flex: 1, fontWeight: 'bold' }}>Эдийн засгийн ангилал</div>
                            <div style={{ width: 160, fontWeight: 'bold', margin: '5px 10px', textAlign: 'center' }}>{orgStructureStatDetail[0]?.budget_status_name}</div>
                        </div>
                        {orgStructureStatDetail.map((data, index) => {
                            return <div key={index}
                                style={{ display: 'flex', flex: 1, margin: '5px 0', fontWeight: 500 }}>
                                <div style={{
                                    flex: 1,
                                    border: '1px solid #ddd',
                                    borderRadius: 10,
                                    padding: '5px 15px',
                                    margin: 5,
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    <div style={{
                                        border: '1px solid #ddd',
                                        borderRadius: 5,
                                        padding: '2px 10px'
                                    }}>{data.econ_category_code}</div>
                                    <div style={{ marginLeft: 10 }}>{data.econ_category_name}</div>
                                </div>
                                <div style={{
                                    width: 160,
                                    border: '1px solid #ddd',
                                    borderRadius: 10,
                                    padding: '5px 15px',
                                    margin: '5px 10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {numberWithCommas11(isBranch !== 1 ? data.cnt_own * 1 : data.cnt * 1 || 0)}
                                </div>
                            </div>
                        })}
                    </div>
                </ScrollView>
            </Popup>
        </div>
    )
}

export default StructureHeaderInfo
