import request from '../../shared/lib/request'

const getAgendaQualityIndicData = (year) => {
    return request({
        url: `/agendaQuality/getAgendaQualityIndicData?year=${year}`,
        method: 'GET',
    })
}
const getAgendaQualityIndicDataByOrgYear = (year,agendaId,orgId) => {
    return request({
        url: `/agendaQuality/getAgendaQualityIndicDataByOrgYear?year=${year}&agendaId=${agendaId}&orgId=${orgId}`,
        method: 'GET',
    })
}
const getAgendaQualityIndicator = (agendaId) => {
    return request({
        url: `/agendaQuality/getAgendaQualityIndicator?agendaId=${agendaId}`,
        method: 'GET',
    })
}
const addAgendaQualityIndicator = (body) => {
    return request({
        url: '/agendaQuality/addAgendaQualityIndicator',
        method: 'POST',
        data: body,
    })
}
const updateAgendaQualityIndicator = (body) => {
    return request({
        url: `/agendaQuality/updateAgendaQualityIndicator`,
        method: 'POST',
        data: body,
    })
}
const removeAgendaQualityIndicator = (id) => {
    return request({
        url: `/agendaQuality/removeAgendaQualityIndicator/`+id,
        method: 'POST',
    })
}
const addAgendaQualityIndicData = (body) => {
    return request({
        url: '/agendaQuality/addAgendaQualityIndicData',
        method: 'POST',
        data: body,
    })
}
const updateAgendaQualityIndicData = (body) => {
    return request({
        url: `/agendaQuality/updateAgendaQualityIndicData`,
        method: 'POST',
        data: body,
    })
}
const removeAgendaQualityIndicData = (id) => {
    return request({
        url: `/agendaQuality/removeAgendaQualityIndicData/`+id,
        method: 'POST',
    })
}
const mergeAgendaQualityIndicData = (body) => {
    return request({
        url: '/agendaQuality/mergeAgendaQualityIndicData',
        method: 'POST',
        data: body,
    })
}
const getAgenda = (year,orgId) => {
    return request({
        url: `/agendaQuality/getAgenda?year=${year}&orgId=${orgId}`,
        method: 'GET',
    })
}
const getOrgList = (year) => {
    return request({
        url: `/agendaQuality/getOrgList?year=${year}`,
        method: 'GET',
    })
}
const mergeRefAgendaQuality = (body) => {
    return request({
        url: '/agendaQuality/mergeRefAgendaQuality',
        method: 'POST',
        data: body,
    })
}
const getRefAgendaQuality = () => {
    return request({
        url: `/agendaQuality/getRefAgendaQuality`,
        method: 'GET',
    })
}
const agendaQualityServices = {
    getAgendaQualityIndicData,
    getAgendaQualityIndicDataByOrgYear,
    getAgendaQualityIndicator,
    addAgendaQualityIndicator,
    updateAgendaQualityIndicator,
    removeAgendaQualityIndicator,
    addAgendaQualityIndicData,
    updateAgendaQualityIndicData,
    removeAgendaQualityIndicData,
    mergeAgendaQualityIndicData,
    getAgenda,
    getOrgList,
    mergeRefAgendaQuality,
    getRefAgendaQuality
}

export default agendaQualityServices;