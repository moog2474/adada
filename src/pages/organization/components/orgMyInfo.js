import React, {useState, useEffect, useContext} from "react";
import { Popup } from 'devextreme-react/popup';
import styled from "styled-components";
import pattern1 from "../../../assets/imgs/patternIdea2.jpg"
import pattern from "../../../assets/imgs/patternIdea1.jpg"
import pattern2 from "../../../assets/imgs/patternIdea3.jpg"
import Button from "devextreme-react/button";

const FlexRowContainer = styled.div `
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 100%
`

const OrgMyInfo = () => {

    const [popupVisible, setPopupVisible] = useState(false);

    function visible (isVisible) {
        if( isVisible === "true") {
        } else {
            setPopupVisible(false)
        }
    }

    return (
        <>
            <div className="" style={{height: "87vh", display: "flex", alignItems: "center"}}>
                    <div className="row">
                        <div className="col-12" style={{display: "flex", alignItems: "center"}}>
                            <div  className='col-12' style={{display: 'flex', flexDirection:'row'}}>
                                <div className="col-4" style={{padding: 20}}>
                                    <div style={{height:'550px',background:'white',borderRadius:25}}>
                                        <img src={pattern1} style={{width:'100%',borderRadius:25,height:'45%'}}/>
                                        <p style={{fontSize:26,fontWeight:600,color:'black',marginLeft:'25px',padding: 10}}>
                                            Энд гарчиг байна
                                        </p>
                                        <div>
                                            <p style={{marginLeft:'25px',padding: 5}}>
                                                Мэдээний талаарх товч мэдээлэл энд байрлана.
                                            </p>
                                            <p style={{padding:10}}>
                                                "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                                            </p>
                                        </div>
                                        <div style={{marginLeft:'215px',marginTop:'10px'}}>
                                            <Button
                                                width={200}
                                                onClick={() => {setPopupVisible(true)}}
                                                text="Дэлгэрэнгүй"
                                                stylingMode="text"
                                                icon="chevrondoubleright"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-4" style={{padding: 20}}>
                                    <div style={{height:'550px',background:'white',borderRadius:25}}>
                                        <img src={pattern} style={{width:'100%',borderRadius:25,height:'45%'}}/>
                                        <p style={{fontSize:26,fontWeight:600,color:'black',marginLeft:'25px',padding: 10}}>
                                            Энд гарчиг байна
                                        </p>
                                        <div>
                                            <p style={{marginLeft:'25px',padding: 5}}>
                                                Мэдээний талаарх товч мэдээлэл энд байрлана.
                                            </p>
                                            <p style={{padding:10}}>
                                                "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                                            </p>
                                        </div>
                                        <div style={{marginLeft:'215px',marginTop:'10px'}}>
                                            <Button
                                                width={200}
                                                onClick={() => {setPopupVisible(true)}}
                                                text="Дэлгэрэнгүй"
                                                stylingMode="text"
                                                icon="chevrondoubleright"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-4" style={{padding: 20}}>
                                    <div style={{height:'550px',background:'white',borderRadius:25}}>
                                        <img src={pattern2} style={{width:'100%',borderRadius:25,height:'45%'}}/>
                                        <p style={{fontSize:26,fontWeight:600,color:'black',marginLeft:'25px',padding: 10}}>
                                            Энд гарчиг байна
                                        </p>
                                        <div>
                                            <p style={{marginLeft:'25px',padding: 5 }}>
                                                Мэдээний талаарх товч мэдээлэл энд байрлана.
                                            </p>
                                            <p style={{padding:10}}>
                                                "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                                            </p>
                                        </div>
                                        <div style={{marginLeft:'215px',marginTop:'10px'}}>
                                            <Button
                                                width={200}
                                                onClick={() => {setPopupVisible(true)}}
                                                text="Дэлгэрэнгүй"
                                                stylingMode="text"
                                                icon="chevrondoubleright"

                                            />
                                        </div>
                                    </div>
                                </div>
                                <Popup
                                    visible = {popupVisible}
                                    onHiding = {() => {
                                        // console.log('form: ')
                                        visible("false");
                                    }}
                                    dragEnabled={false}
                                    hideOnOutsideClick={true}
                                    showTitle={true}
                                    title="Мэдээний товчхон гарчиг энд байнаа"
                                    width={1200}
                                    height={800}
                                />
                            </div>
                        </div>
                    </div>
            </div>
        </>
    )
}
export  default  OrgMyInfo;
