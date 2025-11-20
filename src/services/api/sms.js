import request from '../../shared/lib/request'

function getSMSList(year, month, phoneNumber, workerName) {
    return request({
        url:    `/sms/sent/list?year=${year}&month=${month}&phoneNumber=${phoneNumber}&workerName=${workerName}`,
        method: `GET`
    })
}

function addSMS(data) {
    return request({
        url:    `/sms/sent`,
        method: `POST`,
        data: data
    })
}

function getTemplateList() {
    return request({
        url:    `/sms/template/list`,
        method: `GET`
    })
}

function getAutoList() {
    return request({
        url:    `/sms/auto/list`,
        method: `GET`
    })
}

function stopAuto(id) {
    return request({
        url:    `/sms/auto/stop`,
        method: `POST`,
        data:   { id }
    });
}

function startAuto(id, frequency) {
    return request({
        url:    `/sms/auto/start`,
        method: `POST`,
        data:   { id, frequency }
    });
}

function deleteAuto(id) {
    return request({
        url:    `/sms/auto/delete`,
        method: `POST`,
        data:   { id }
    });
}

function getWorkerList() {
    return request({
        url:    `/sms/worker/list`,
        method: `GET`
    })
}

const ChatService = {
    getSMSList,
    addSMS,
    getTemplateList,
    getAutoList,
    stopAuto,
    startAuto,
    deleteAuto,
    getWorkerList
}

export default ChatService;

