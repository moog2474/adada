import request from '../../shared/lib/request'

const sendMessage = (body) => {
    return request({
        url: `/chatbot/message`,
        method: 'POST',
        data: body
    })
}


const ChatbotService = {
    sendMessage
}

export default ChatbotService;
