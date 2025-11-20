import React, {useContext} from 'react';
import {UserContext} from "../hooks/UserContext";
import moment from "moment";
import ScrollView from 'devextreme-react/scroll-view';
import senderImg from '../assets/imgs/userGreyProfile.svg';
import noti from '../assets/imgs/noti.svg';
import sent from '../assets/imgs/sent.svg';
import rejected from '../assets/imgs/reject.svg';
import accepted from '../assets/imgs/accept.svg';
import conversation from '../assets/imgs/conversation.svg';
import boxImage from '../assets/imgs/openBox.svg';
import excelLogo from '../assets/imgs/excel_logo.svg';

import {Link} from "react-router-dom";

export default function NotificationComponent(props) {
    const {user} = useContext(UserContext);

    const backImage = boxImage;

    // useEffect(() => {
    //   if(user.notifications && user.notifications.length > 1) {
    //     setNotifications(user.notifications);
    //     props.count(user.notifications);
    //   }
    // },[])

    const images = [sent, accepted, rejected, conversation, excelLogo];
    const notificationMessages = [
        {
            text1: 'Төслийн санал',
            text2: 'илгээсэн',
            color: '#1453B5'
        },
        {
            text1: 'Төслийг ',
            text2: 'зөвшөөрсөн',
            color: '#008E00'
        },
        {
            text1: 'Төсөлд',
            text2: 'татгалзсан хариу өгсөн',
            color: '#CE2A1F'
        },
        {
            text1: 'Төслийн хэлэлцүүлэг рүү',
            text2: 'шинэ зурвас илгээсэн байна',
            color: '#B42B51'
        },
        {
            text1: 'Гүйцэтгэлийн мэдээлэл',
            text2: 'шинээр оруулсан байна',
            color: '#4B3869'
        },
    ]

    const date = new moment(new Date()).format("YYYY-MM-DD");

    const deleteNotification = (index) => {
        props.socketReadNotification(index);

        // props.deleteNotification(user.id, index);
    }

    return (
        <div className='notificationBox' style = {{visibility: props.visible ? 'visible' : 'hidden', marginTop:20}}>
            <div className='notificationBoxHeader'>
                <img src = {noti} alt = 'noti-img' style={{height: '1.2rem', margin: 'auto 0.4rem auto 2rem'}}/>
                <div style={{margin: 'auto auto auto 1rem', fontSize: '1.1rem'}}>Мэдэгдлүүд</div>
                {/*<div style={{margin: 'auto 1rem 0 auto'}}>{date}</div>*/}
            </div>

            <div className='mainNotificationField'>
                {(props.nofiticationsData && props.nofiticationsData.length > 0) ?
                    <ScrollView
                        scrollByContent={true}
                        showScrollbar='onHover'
                        height = {540}
                    >
                        <div style = {{height: 'auto'}} >
                            {props.nofiticationsData.map((item, index) => {
                                return (
                                    <Link key = {index} to = {item.actionType != 0 && item.actionType !== 4 ? '/project' : (item.actionType === 4 ? '/performance' : "/projectsMinistry")} style = {{textDecoration: 'none'}} >
                                        <div className='notificationContent1' onClick = {(e) => {
                                            props.hideNotificationBox();
                                            // e.preventDefault();
                                            deleteNotification(index);
                                        }}>
                                            <div className='notificationContent'>
                                                <div className='notificationImage'>
                                                    <div className = 'senderImg' style = {{borderRadius: '0 1rem 0 1rem', margin: '0.4rem 0 0 0.rem'}} >
                                                        <img src={senderImg} alt='sender img ' style={{height: '2.4rem', margin: '0.6rem 0.5rem 0 0.7rem'}}/>
                                                    </div>
                                                    <img src = {images[item.actionType % 5]} alt='nav-icon'
                                                         style={{
                                                             height: '1.8rem', width: '1.8rem', padding: '0.4rem'
                                                             , borderRadius: '50%', marginRight: '0.4rem',
                                                             position: 'absolute', bottom: '0.8rem', right: '0.2rem',
                                                             borderColor: '#1453B5', borderWidth: '0', borderStyle: 'solid',
                                                             backgroundColor: 'white'
                                                         }}
                                                    />
                                                    <p style = {{fontWeight: 200, margin: '0.6rem 0.6rem'}} > {item.name} </p>
                                                </div>
                                                <div className='notificationText'>
                                                    {/*<div style = {{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>*/}
                                                    {/*    <h4> {notificationMessages[item.actionType]} </h4>*/}
                                                    {/*</div>*/}
                                                    <div style = {{paddingRight: '0.2rem'}} >
                                                        <div style = {{textAlign: 'center', color: '#11052C', fontWeight: '500'}} > <span> {item.org_name} </span> </div>

                                                        {item.actionType != 3 ?
                                                            <span>
                                                                <span style ={{fontWeight: '500', color: '#082032'}} >{item.role_name}</span> нь {item.actionType != 0 ? (item.actionType !== 4 && "таны илгээсэн") : 'шинэ'}
                                                            </span>
                                                            :
                                                            <span>
                                                                <span style ={{fontWeight: '500', color: '#082032'}} >{item.role_name}</span> нь
                                                            </span>

                                                        }

                                                        <span> {notificationMessages[item.actionType % 5].text1}
                                                            <span style = {{color: notificationMessages[item.actionType % 5].color, fontWeight: '500'}} > {notificationMessages[item.actionType % 5].text2} </span> байна.
                                                        </span>
                                                    </div>
                                                </div>
                                                {/*<div style = {{margin: '2rem'}} >*/}
                                                {/*    <i className = {`dx-icon-${logos[index % 2]}`} style = {{fontSize: '1.4rem'}} ></i>*/}
                                                {/*</div>*/}
                                            </div>
                                            <div style = {{textAlign: 'right', color: 'grey', fontSize: 13, marginRight: '0.8rem'}}>{moment(item.date).format("YYYY-MM-DD HH:mm:ss")}</div>
                                            <div style = {{height: '0.05rem', backgroundColor: '#B2B1B9'}} ></div>
                                        </div>
                                    </Link>
                                )
                            })}
                        </div>
                    </ScrollView>
                    :
                    <div style={{color: 'black', height: '8rem', backgroundImage: {backImage}, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <img alt='empty-image' src={backImage} style = {{height: '4rem', margin: '0.4rem 0 0 0.5rem'}}/>
                        <div style={{textAlign: 'center'}}>
                            <h4 style = {{fontWeight: 400, color: '#B2B1B9', padding: '0.4rem'}}>Танд одоогоор шинэ мэдэгдэл ирээгүй байна.</h4>
                        </div>
                    </div>
                }
            </div>
        </div>
    )
}
