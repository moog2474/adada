import React, {useContext, useEffect, useState} from 'react';

// functions
import moment from "moment";

// styles
import '../css/ChatField.css';

// images
import searchImg from '../../../assets/imgs/chat-search-input.svg';
import optionsImg from '../../../assets/imgs/chat-field-options.svg';
import chatSendImg from '../../../assets/imgs/chat-send-button-icon.svg';
import SkeletonLoading from "../../../components/SkeletonLoading/SkeletonLoading";
import {UserContext} from "../../../hooks/UserContext";


export default function ChatFieldComponent({selectedUser, messages, setChatMessageText, sendMessage, chatMessagesText, allActiveUsers,
                                               isVisible, userIsActive, isTypingAnimationVisible, typingInInputField, reserveOrganizations}) {

    // Requiring users' informations
    const {user} = useContext(UserContext);

    // console.log(user);
    useEffect(() => {
        scrollToBottom(`chat-message-display-context`);
    },[messages]);

    const scrollToBottom = (id) => {
        let div = document.getElementById(id);
        div.scrollTop = div.scrollHeight - div.clientHeight;
    }

    const chatFunction = (e) => {
        setChatMessageText(e.target.value);
        typingInInputField();
    }

    return (
        <div id = {`chat-message-box-id`}>
            <div className = 'chat-field-grid selection-bar-header'>
                <SkeletonLoading positionId={`chat-message-box-id`} isVisible={isVisible}/>

                <div className = {`user-profile-pic ${userIsActive && allActiveUsers.includes(`${selectedUser && selectedUser.id}`) && 'user-is-active'}`}>

                </div>
                <div style = {{marginLeft: '0.2rem'}}>
                    <div className = 'name-of-user'>
                        {selectedUser && selectedUser.last_name.substring(0, 1)}. {selectedUser && selectedUser.first_name}
                        {/*<span style={{marginLeft: '1rem', color: '#A7A7A7', }} >{userIsActive ? 'Идэхвтэй' : 'Идэвхгүй'}</span>*/}
                    </div>
                    <div className = 'grey-text-color'>
                        Имэйл: {selectedUser && selectedUser.email}
                    </div>
                </div>
                <div className = 'chat-header-buttons'>
                    <div>
                        <button className = 'chat-header-button-1'>
                            <img src = {searchImg} style = {{height: '0.8rem'}} />
                        </button>
                    </div>
                    <div>
                        <button className = 'chat-header-button-2'>
                            <img src = {optionsImg} style = {{height: '0.8rem'}} />
                        </button>
                    </div>
                </div>
            </div>
            <div className = 'chat-message-display-context' id = {`chat-message-display-context`}>
                {messages && messages.length > 0 && messages.map((message, index) => {
                    return (
                        <div key={index} className = {`chat-message-display-box ${message && String(message.sent_from) === (user && String(user.id)) ? 
                            'users-own-message'
                            : (message && String(message.sent_from) === ('server') && 'server-sent')}`} key = {index}
                        >
                            <p>{message && message.message}</p>
                            <p style = {{textAlign: `${message && String(message.sent_from) === (user && String(user.id)) ? "right" : (String(message.sent_from) === ('server') && "center")}`, fontSize: '0.7rem', marginTop: '0.3rem'}}>{message && message.sent_date}</p>
                        </div>
                    )
                })}
            </div>
            <form style={{marginTop: 'auto', position: 'relative'}}>
                {isTypingAnimationVisible && <div className = 'typing-animation-context'>
                    {[1, 2, 3].map(item => {
                        return <div key = {item} className ={`dot-in-typing-animation dot-${item}`}>

                        </div>
                    })}
                </div>}
                <div className = 'send-chat-message'>
                    <input disabled={!selectedUser} className = 'chat-message-input-field' value={chatMessagesText} onChange={chatFunction}/>
                    <button className = 'chat-message-send-button' onClick={sendMessage}><img src = {chatSendImg} style = {{height: '1.2rem'}} /></button>
                </div>
            </form>
        </div>
    )
}