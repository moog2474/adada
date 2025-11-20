/*
import React, {useState, useEffect, useRef} from "react";
import {Popup, Position, ToolbarItem} from 'devextreme-react/popup';
import {Scrolling} from "devextreme-react/tree-list";
import MyChart from "./orgType/orgChart/myChart";
import OrganizationService from "../../../services/api/organization";
import StructureChart from "./orgType/orgChart/structureChart";

export default function PersonalDetail(props) {
    const temp = [{ id: 1, name: "Denny Curtis", Title: "CEO", Photo: "https://cdn.balkan.app/shared/2.jpg" },
        { id: 2, pid: 1, name: "Ashley Barnett", Title: "Sales Manager", Photo: "https://cdn.balkan.app/shared/3.jpg" },
        { id: 3, pid: 1, name: "Caden Ellison", Title: "Dev Manager", Photo: "https://cdn.balkan.app/shared/4.jpg" },
        { id: 4, pid: 2, name: "Elliot Patel", Title: "Sales", Photo: "https://cdn.balkan.app/shared/5.jpg" },
        { id: 5, pid: 2, name: "Lynn Hussain", Title: "Sales", Photo: "https://cdn.balkan.app/shared/6.jpg" },
        { id: 6, pid: 3, name: "Tanner May", Title: "Developer", Photo: "https://cdn.balkan.app/shared/7.jpg" },
        { id: 7, pid: 3, name: "Fran Parsons", Title: "Developer", Photo: "https://cdn.balkan.app/shared/8.jpg" }]

    const [popupVisible, setPopupVisible] = useState(true);
    const [nodesList, setNodesList] = useState([]);

    const emailButtonOptions = {
        icon: 'email',
        text: 'Илгээх',
    };

    useEffect(() => {
        // setNodesList(temp)
        getData();
    }, []);

    const getData = async () => {
        console.log("res data nodeId: ", props.nodeId);
        const res = await OrganizationService.getOrgStructure(props.nodeId);
        console.log("res data 1324: ", res.data);
        res.data.forEach(element => {
            element['pid'] = element.parent_id
            element['img'] = 'https://icons-for-free.com/iconfiles/png/512/user+icon-1320184287928049364.png'
            element['tags'] = ["company"]
        });

        setNodesList(res.data);
    }

    const hideInfo = () => {
        setPopupVisible(false);
        if(props.setHide && typeof props.setHide === 'function'){
            props.setHide(false);
        }
    }

    const sendEmail = () => {

    }

    useEffect(() => {
        if (props.nodeId) {
            getData();
        }
    }, [props.nodeId]);

    return (
        <div>
            {
                props.userType === 1 &&
                <div>
                    <Popup
                        visible={props.popupVisible}
                        onHiding={hideInfo}
                        dragEnabled={false}
                        hideOnOutsideClick={true}
                        showCloseButton={false}
                        showTitle={true}
                        title="Дэлгэрэнгүй мэдээлэл"
                        container=".dx-viewport"
                        width={'50%'}
                        height={'80%'}
                    >
                        <Position
                            at="center"
                            my="center"
                        />
                        <ToolbarItem
                            widget="dxButton"
                            toolbar="bottom"
                            location="before"
                            options={emailButtonOptions}
                        />
                        {/!*<ToolbarItem*!/}
                        {/!*    widget="dxButton"*!/}
                        {/!*    toolbar="bottom"*!/}
                        {/!*    location="after"*!/}
                        {/!*    options={closeButtonOptions}*!/}
                        {/!*!/>*!/}
                        <div className="row" style={{ position: 'relative', padding: '15px', marginRight: '-15px', marginLeft: '-15px' }}>
                            <div className="col-4" style={{ width: '33%', textAlign: 'end' }}>
                                <img src="https://mofa.gov.mn/exp/images/uploads/structure/mendsaihan.jpg" style={{height: '65%', width: '100%'}}/>
                                <p style={{ marginTop: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}>Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн сайд</p>
                                <p style={{ fontStyle: 'italic', paddingTop: 10 }}>Загджавын Мэндсайхан</p>
                            </div>
                            <div className="col-8" style={{ width: '67%' }}>
                                <div style={{ paddingLeft: '45px', textAlign: 'flex-start' }}>
                                    <div style={{ marginBottom: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}>ХОЛБОО БАРИХ МЭДЭЭЛЭЛ</div>
                                    <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>
                                        <p style={{ width: '30%' }}>
                                            <span >Овог, нэр</span>
                                        </p>
                                        <p style={{ width: '70%'}}>
                                            <span >Загджавын Мэндсайхан</span>
                                        </p>
                                    </div>
                                    <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>
                                        <p style={{ width: '30%' }}>
                                            <span>Албан тушаал</span>
                                        </p>
                                        <p style={{ width: '70%'}}>
                                            <span >Сайд</span>
                                        </p>
                                    </div>
                                    <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>
                                        <p style={{ width: '30%' }}>
                                            <span>Утас</span>
                                        </p>
                                        <p style={{ width: '70%'}}>
                                            <span >262204</span>
                                        </p>
                                    </div>
                                    <div style={{ marginTop: '15px', marginBottom: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}>
                                        ХҮНС, ХӨДӨӨ АЖ АХУЙ, ХӨНГӨН ҮЙЛДВЭРИЙН САЙДЫН ТУХАЙ
                                    </div>
                                    <div style={{ maxHeight: '400px', overflowY: 'scroll' }}>
                                        <p style={{ textAlign: 'flex-start', paddingBottom: 10, paddingTop: 10}}>
                                            <strong>Төгссөн сургууль:</strong>
                                        </p>
                                        <p>
                                            1986 - 1996 онд Ховд аймгийн Мянгад сумын 10 жилийн дунд сургууль
                                            <br/>
                                            1996 - 2001 онд СЭЗДС, Эдийн засагч, бизнес судлаач"
                                            <br/>
                                            2006 - 2008 онд Удирдлагын академи, Удирдахуйн ухааны магистр
                                        </p>
                                        <p style={{ textAlign: 'flex-start', paddingBottom: 10, paddingTop: 10 }}>
                                            <strong>Ажлын туршлага: </strong>
                                        </p>
                                        <p>
                                            2001 - 2014 онд Хувийн хэвшилд Гүйцэтгэх захирал болон Ерөнхий захирал
                                            <br/>
                                            2015 - 2016 онд Сангийн яаманд Төсвийн Хөрөнгө Оруулалтын Газарын дарга
                                            <br/>
                                            2016 - 2019 онд Эрчим хүчний яамны Төрийн нарийн бичгийн дарга
                                            <br/>
                                            2019 - 2020 онд Төрийн өмчийн бодлого зохицуулалтын газрын Дарга
                                            <br/>
                                            2020 - оноос Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн Сайд
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Scrolling mode="virtual"/>
                    </Popup>
                </div>
            }

            {
                props.userType === 0 && nodesList.length > 0 &&
                <div>
                    <Popup
                        visible={props.popupVisible}
                        onHiding={hideInfo}
                        dragEnabled={false}
                        hideOnOutsideClick={true}
                        showCloseButton={false}
                        showTitle={true}
                        title="Дэлгэрэнгүй мэдээлэл"
                        container=".dx-viewport"
                        width={'50%'}
                        height={'80%'}
                    >
                        <Position
                            at="center"
                            my="center"
                        />
                        <div style={{ height: '100%', width: '100%' }}>
                            <MyChart nodes={nodesList} />
                        </div>
                        {/!*<div ref={divRef} />*!/}
                    </Popup>
                </div>
            }

        </div>

    )
}*/
