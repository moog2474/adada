/*
import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import ScrollView from "devextreme-react/scroll-view";

// CUSTOM HOOKS,
import {UserContext} from "../../hooks/UserContext";

// Library functions
import moment from "moment";

//Components
import ChatFieldComponent from "./components/ChatField";
import SelectionBarComponent from "./components/SelectionBar";
import UsersListComponent from "./components/usersList";

//images
import searchImg from '../../assets/imgs/chat-search-input.svg';
import plusImg from '../../assets/imgs/chat-plus-img.svg';

//styles
import './css/chat-styles.css';
import OrganizationService from "../../services/api/organization";
import SkeletonLoading from "../../components/SkeletonLoading/SkeletonLoading";

// Importing socket custom hook
import {useSocket} from "../../hooks/SocketContextProvider";
// Socket Implementation
// const io = require('socket.io-client');
// const socket = io.connect('https://opengov.dataland.mn');
// const socket = io.connect('http://localhost:3002');
// const socket = io.connect('http://192.168.0.106:3002');

export default function ChatComponent() {

    // Socket
    const customSocket = useSocket();

    // Requiring users' informations
    const {user} = useContext(UserContext);

    // Organizations
    const [organizations, setOrganizations] = useState([]);
    const [reserveOrganizations, setReserveOrganizations] = useState([]);
    const [selectedOrg, setSelectedOrg] = useState();
    const [selectedOrgUsers, setSelectedOrgUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState();

    // Is skeleton loading visible
    const [isVisibleUsersList, setIsVisibleUsersList] = useState(false);
    const [isVisibleSelectionBar, setIsVisibleSelectionBar] = useState(false);
    const [isVisibleChatField, setIsVisibleChatField] = useState(false);

    // Is typing animation visible
    const [isTypingAnimationVisible, setIsTypingAnimationVisible] = useState(false);

    // User is active
    const [userIsActive, setUserIsActive] = useState(false);
    const [allActiveUsers, setAllActiveUsers] = useState([]);

    // Socket room
    const [prevRoom, setPrevRoom] = useState();

    // Chat history
    const [chatHistory, setChatHistory] = useState([]);
    const [messages, setMessages] = useState([])

    // Text in input field
    const [chatMessagesText, setChatMessageText] = useState('');

    // Search by org name text
    const [searchByOrgNameText, setSearchByOrgNameText] = useState('');

    // chat ping useRef
    const [chatPing, setChatPing] = useState();

    // UseEffect on Load
    // Functions:
    //  getAllOrg - gets all the relevant organizations
    //  Sockets listening event from server
    useEffect(async () => {
        const usersList = await getAllOrg();
        getOrgEmployees(usersList && usersList[0] && usersList[0].id)

        if (customSocket) {
            // Listening the active users list
            customSocket.on(`active-users-to-front-end`, (msg) => {
                // console.log('active users list', selectedUser);
                setAllActiveUsers(msg);
            });

            // Listening to incoming message from server
            customSocket.on(`chat-message-sent-server`, (msg, date) => {
                // console.log('incoming message ->', msg);
                setIsTypingAnimationVisible(false);

                setMessages(prev => {
                    return [...prev, {sent_date: moment(date).format('YYYY-MM-DD hh:mm:ss'), message: msg, sent_from: 'otherUser'}];
                })

                scrollToBottom();
            });

            // Listening whether user joined the chat with the person
            customSocket.on('user-entered-lobby', newUser => {
                // console.log('new user entering ->', newUser)
                setMessages(prev => {
                    return [...prev, {sent_date: (new moment()).format('YYYY-MM-DD hh:mm:ss'), message: newUser, sent_from: 'server'}];
                });

                setUserIsActive(true);
                scrollToBottom();
            });

            // Listening to get the chat history
            customSocket.on(`chat-history-${user && user.id}`, async chatHistory => {
                // console.log(chatHistory)
                await setChatHistory(chatHistory);
                await setMessages(chatHistory);
                // setIsVisibleChatField(false);
            });

            // Listening to writings
            customSocket.on(`connected-user-is-typing`, msg => {
                if (isTypingAnimationVisible) return;

                setIsTypingAnimationVisible(true);
                setTimeout(() => {
                    setIsTypingAnimationVisible(false);
                }, 2500);
            });

            // Listening chat notification
            customSocket.on(`chat-notification-user-${user && user.id}`, (msg) => {
                // console.log(`chat-notification`, msg);
            });

            // Requesting the active users' info
            customSocket.emit('get-active-users', 'request');
        }

        return;
    },[]);

    // User typing input field
    const typingInInputField = () => {
       setTimeout(() => {
            customSocket.emit(`user-is-typing`,`${prevRoom}`, `${(user && user.id)}`);
        }, 100);
    }

    // Send message in chat - function is only used in ChatField Component
    const sendMessage = (e) => {
        e.preventDefault();
        if (chatMessagesText.length === 0) return;  // not sending if user didn't type anything

        let date = (new moment()).format('YYYY-MM-DD hh:mm:ss');

        // Adding user's own written message to messages
        setMessages(prev => {
            return [...prev, {sent_date: date, message: chatMessagesText, sent_from: user && user.id}];
        })

        // Sending chat message to server
        customSocket.emit(`chat-message-sent-server`, chatMessagesText, user && user.id, selectedUser && selectedUser.id, `${prevRoom}`, (new Date()), );
        setChatMessageText(''); // Setting input text to empty string
    }

    // Get all the employees of specific Organization
    //  Takes organization ID
    const getOrgEmployees = async (id) => {
        try {
            const result = (await OrganizationService.getOrgEmployees(id)).data;
            // console.log('all users', result);
            setSelectedOrgUsers(result);    // setting the users
            // console.log('org employees', result);
        } catch (e) {
            console.error(e);
        }
    }

    // Get all the relevant organizations
    const getAllOrg = async () => {
        try {
            setIsVisibleSelectionBar(true);
            const result = (await OrganizationService.getOrgListForChat()).data;

            setOrganizations(result);   // setting organizations
            setReserveOrganizations(result);   // setting reserve organizations for filtering
            setIsVisibleSelectionBar(false);

            return result;
        } catch (e) {
            console.error(e);
        }
    }

    // Used in SelectionBar component
    // takes selected org and calls getAllOrg function
    const orgSelectionChanged = async (item) => {
        setMessages([]);
        setSelectedUser(null);  // Setting selected user to null to disable chat field

        await setIsVisibleUsersList(true);
        await getOrgEmployees(item && item.id);
        await setIsVisibleUsersList(false);

        // console.log('item ->', item);
        setSelectedOrg(item);
    }

    // Used in usersList component
    // takes the user details and calls startChat function
    const changeSelectedUser = async (newUser) => {
        setUserIsActive(false);
        // console.log('selected newUser', newUser, selectedUser);
        if (selectedUser && selectedUser.id === newUser.id) return;

        if (allActiveUsers.includes(newUser && String(newUser.id))) setUserIsActive(true);

        setChatMessageText('');
        await startChat(newUser);
        await setSelectedUser(newUser);
    }

    // Used upon clicking the user to chat - only in usersList component
    // Params:
    //      userToChat - Information of the user mouse clicked on
    const startChat = async (userToChat) => {
        setIsVisibleChatField(true);

        let receiverId = userToChat && userToChat.id;
        let senderId = user && user.id;

        const room = await unique(receiverId, senderId);

        let name = `${user && user.last_name.substring(0, 1)}. ${user && user.first_name}`;
        customSocket.emit('new-chat-lobby', `${room}`, `${prevRoom}`, name, senderId, receiverId);

        // Saving new room
        setPrevRoom(room);
        try {
            const chatHistory = (await OrganizationService.getChatHistory(receiverId, senderId)).data;
            setMessages(chatHistory);

            scrollToBottom();

            setIsVisibleChatField(false);
        } catch (e) {
            console.error(e);
        }
    }

    // Creating unique room number
    const unique = (a, b) => {
        return ((a + b) * (a + b + 1)) / 2 + a * b;
    }

    const searchInputOnChange = (e) => {
        if (e.target.value.length === 0) {
            setOrganizations(reserveOrganizations);
        }
        setSearchByOrgNameText(e.target.value);
    }

    // Search by org name
    const searchByOrgName = async () => {
        if (searchByOrgNameText.length === 0) return;

        const result =  reserveOrganizations.filter(item => {
            return item.name.toLowerCase().includes(searchByOrgNameText.toLowerCase());
        });
        // console.log('result after filter', result);

        setOrganizations(result);
    }

    return (
        <>
            <div className = {'row'}>
                <div className = {'col-12'}>
                    <div className = 'chat-main-layout'>
                        <div className = 'chat-search-bar' id={`testId`}>
                            <img src={searchImg} className = 'input-search-img' />

                            <input type = 'text' className = 'chat-search-input' placeholder = 'Чат, байгууллага, хүмүүс гэх мэт хайх'
                                   onChange = {searchInputOnChange}
                            />

                            <button className = 'chat-add-button'
                                    onClick={searchByOrgName}
                            >
                                {/!*<img src = {plusImg} className = 'chat-add-button-img'/>*!/}
                                Хайх
                            </button>
                            {/!*<p className = 'org-name-display'>{selectedOrg && selectedOrg.name}</p>*!/}
                        </div>

                        <div className = 'chat-message-main-layout'>
                            <div className = 'list-layout-grid'>
                                <div className = 'chat-org-list'>
                                    <SelectionBarComponent
                                        orgs = {organizations}
                                        orgSelectionChanged = {orgSelectionChanged}
                                        isVisible = {isVisibleSelectionBar}
                                    />
                                </div>
                                <div className = 'chat-users-list' id = {`usersList`}>
                                    <UsersListComponent
                                        users = {selectedOrgUsers}
                                        changeSelectedUser = {changeSelectedUser}
                                        isVisible = {isVisibleUsersList}
                                        allActiveUsers = {allActiveUsers}
                                    />
                                </div>
                            </div>

                            <div className = 'chat-message-box'>
                                <ChatFieldComponent
                                    selectedUser = {selectedUser}
                                    setChatMessageText = {setChatMessageText}
                                    messages = {messages}
                                    sendMessage = {sendMessage}
                                    chatMessagesText = {chatMessagesText}
                                    isVisible = {isVisibleChatField}
                                    userIsActive = {userIsActive}
                                    isTypingAnimationVisible = {isTypingAnimationVisible}
                                    typingInInputField = {typingInInputField}
                                    reserveOrganizations = {reserveOrganizations}
                                    allActiveUsers = {allActiveUsers}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

const autoScrollBox = document.getElementById('chat-message-display');

function scrollToBottom() {
    if (autoScrollBox) {
        let shouldScroll = autoScrollBox.scrollTop + autoScrollBox.clientHeight === autoScrollBox.scrollHeight;

        if (!shouldScroll) {
            autoScrollBox.scrollTop = autoScrollBox.scrollHeight;
        }
    }
}












*/
