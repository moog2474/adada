import React, { useState, useRef, useEffect } from 'react';
import ChatbotService from "../../services/api/chatbot";
import './Chatbot.css'; // Updated CSS styles for modern look
import ChatbotIcon from './bot-avatar.png'

const Chatbot = (props) => {
    const messagesEndRef = useRef(null);
    const [messages, setMessages] = useState([
        {
            type: 'bot',
            content: "Сайн байна уу?<br/> Би бол OpenGov системийн хөгжүүлсэн ухаалаг бот. <br/>Хууль зүй дотоод хэргийн яам түүний харьяа байгууллагуудын талаарх мэдээллийг танд хүргэх болно."
        }
    ]);
    const [userInput, setUserInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [initialTags, setInitialTags] = useState(['Төсөв гэж юу вэ?', 'Хууль зүй, дотоод хэргийн яамны түүх', 'Хууль зүй, дотоод хэргийн яам юу хийдэг вэ?']);
    const [darkMode, setDarkMode] = useState(false);

    const sendMessage = async (user_input) => {
        if (!user_input.trim()) return;
        await setMessages(prev => [...prev, { type: 'user', content: user_input }]);
        setUserInput('');
        setIsTyping(true);

        setTimeout(async () => {
            try {
                const response = await ChatbotService.sendMessage({ user_input });
                setIsTyping(false);

                if (response.data.recommendations) {
                    await setMessages(prev => [...prev, { type: 'recommendation', content: response.data.recommendations }]);
                } else {
                    if (isHTML(response.data.response)) {
                        typeHTMLResponse(response.data.response);
                    } else {
                        typePlainResponse(response.data.response);
                    }
                }
            } catch (e) {
                setIsTyping(false);
                setMessages(prev => [...prev, { type: 'bot', content: 'Something went wrong, try again.' }]);
            }
        }, 1500); // Reduced typing delay for quicker interaction
    };

    const isHTML = (str) => {
        const doc = new DOMParser().parseFromString(str, 'text/html');
        return Array.from(doc.body.childNodes).some(node => node.nodeType === 1);
    };

    const typeHTMLResponse = (htmlResponse) => {
        const parser = new DOMParser();
        const parsedHTML = parser.parseFromString(htmlResponse, 'text/html');
        const elements = Array.from(parsedHTML.body.childNodes);

        let typedResponse = '';
        let currentNodeIndex = 0;

        // Function to type a text node word by word
        const typeTextNode = (textNode, callback) => {
            const words = textNode.textContent.split(' ');
            let wordIndex = 0;

            const wordInterval = setInterval(() => {
                if (wordIndex < words.length) {
                    typedResponse += (typedResponse ? ' ' : '') + words[wordIndex];
                    setMessages((prev) => [...prev.slice(0, -1), { type: 'bot', content: typedResponse }]);
                    wordIndex++;
                } else {
                    clearInterval(wordInterval);
                    callback();
                }
            }, 200);  // Speed of typing effect
        };

        // Function to type an element node tag by tag
        const typeElementNode = (elementNode, callback) => {
            // Start with the opening tag
            if (elementNode.nodeName.toLowerCase() === 'table') {
                typedResponse += `<${elementNode.nodeName.toLowerCase()} class="chat-table">`;
            } else {
                typedResponse += `<${elementNode.nodeName.toLowerCase()}>`;
            }
            setMessages((prev) => [...prev.slice(0, -1), { type: 'bot', content: typedResponse }]);

            // Process all child nodes
            const childNodes = Array.from(elementNode.childNodes);
            let childNodeIndex = 0;

            const processChildNode = () => {
                if (childNodeIndex < childNodes.length) {
                    typeNextNode(childNodes[childNodeIndex], () => {
                        childNodeIndex++;
                        processChildNode();
                    });
                } else {
                    // After processing all children, add the closing tag
                    typedResponse += `</${elementNode.nodeName.toLowerCase()}>`;
                    setMessages((prev) => [...prev.slice(0, -1), { type: 'bot', content: typedResponse }]);
                    callback();
                }
            };

            processChildNode();
        };

        // Function to determine the type of node and type it out
        const typeNextNode = (node, callback) => {
            if (node.nodeType === Node.TEXT_NODE) {
                typeTextNode(node, callback);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                typeElementNode(node, callback);
            }
        };

        // Function to process the next sibling node
        const processNextNode = () => {
            if (currentNodeIndex < elements.length) {
                typeNextNode(elements[currentNodeIndex], () => {
                    currentNodeIndex++;
                    processNextNode();
                });
            }
        };

        // Start typing the first node
        setMessages((prev) => [...prev, { type: 'bot', content: '' }]);
        processNextNode();
    };

    const typePlainResponse = (plainText) => {
        const words = plainText.split(' ');
        let wordIndex = 0;
        let typedResponse = '';

        const intervalId = setInterval(() => {
            if (wordIndex < words.length) {
                typedResponse += (typedResponse ? ' ' : '') + words[wordIndex];
                setMessages(prev => [...prev.slice(0, -1), { type: 'bot', content: typedResponse }]);
                wordIndex++;
            } else {
                clearInterval(intervalId);
            }
        }, 200); // Faster typing speed

        setMessages(prev => [...prev, { type: 'bot', content: '' }]);
    };

    const handleRecommendationClick = (recommendation) => {
        sendMessage(recommendation);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isTyping) {
            scrollToBottom();
        }
    }, [isTyping])

    return (
        <div className={`chatbot ${darkMode ? 'dark-mode' : ''}`}>
            {/*/!* Header with bot avatar *!/*/}
            {/*<div className="chatbot-header">*/}
            {/*    <img src={ChatbotIcon} alt="Chatbot Avatar" className="chatbot-avatar" />*/}
            {/*    <h2>Chatbot</h2>*/}
            {/*    <button onClick={() => setDarkMode(!darkMode)} className="dark-mode-toggle">*/}
            {/*        {darkMode ? 'Light Mode' : 'Dark Mode'}*/}
            {/*    </button>*/}
            {/*</div>*/}

            {/* Messages Area */}
            <div className="messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message ${msg.type}`}>
                        {msg.type === 'recommendation' ? (
                            <div className="recommendations">
                                {msg.content.map((rec, idx) => (
                                    <button key={idx} onClick={() => handleRecommendationClick(rec)}>
                                        {rec}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p dangerouslySetInnerHTML={{ __html: msg.content }} />
                        )}
                    </div>
                ))}
                {isTyping && (
                    <div className="typing-indicator">
                        <img src={ChatbotIcon} alt="Typing" className="typing-avatar" />
                        <span className="dot"></span><span className="dot"></span><span className="dot"></span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Quick reply tags */}
            <div className="tag-area">
                {initialTags.map((tag, index) => (
                    <div key={index} className="tag" onClick={() => sendMessage(tag)}>{tag}</div>
                ))}
            </div>

            {/* Input Area */}
            <div className="input-area">
                <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="мессежээ бичнэ үү..."
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage(userInput)}
                />
                <button onClick={() => sendMessage(userInput)}>илгээх</button>
            </div>
        </div>
    );
};

export default Chatbot;
