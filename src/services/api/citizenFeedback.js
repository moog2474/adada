import request from '../../shared/lib/request'

const getCitizenFeedbackByOrg = (year) => {
    return request({
        url: `/citizenFeedback/getCitizenFeedbackByOrg/${year}`,
        method: 'GET'
    })
}

const getBudgetProject = (year) => {
    return request({
        url: `/citizenFeedback/getBudgetProject/${year}`,
        method: 'GET'
    })
}

const createCitizenProposal = (body, arr) => {
    return request({
        url: `/citizenFeedback/createProposal?arr=${arr}`,
        method: 'POST',
        data: body
    })
}


const getCountOfLikes = (year) => {
    return request({
        url: `/citizenFeedback/getCountOfLikes/${year}`,
        method: 'GET'
    })
}

const getTopAgendas = (year) => {
    return request({
        url: `/citizenFeedback/getTop3FeedBacksOnAgenda/${year}`,
        method: 'GET'
    })
}

const getBudgetByAgenda = (budgetYear) => {
    return request({
        url: `/citizenFeedback/getBudgetByAgenda/${budgetYear}`,
        method: 'GET'
    })
}
const createdCitizenProposal = () => {
    return request({
        url: `/citizenFeedback/createdCitizenProposal`,
        method: 'GET'
    })
}

const getOtherProposals = (year) => {
    return request({
        url: `/citizenFeedback/getOtherProposals/${year}`,
        method: 'GET'
    })
}
const actionsCp = (type, body) => {
    return request({
        url: `/citizenFeedback/actionsCp/${type}`,
        method: 'POST',
        data: body
    })
}
const actionsCpFiles = (type, body) => {
    return request({
        url: `/citizenFeedback/actionsCpfiles/${type}`,
        method: 'POST',
        data: body
    })
}

const getProposalsList = (year) => {
    return request({
        url: `/citizenFeedback/getProposalsList/${year}`,
        method: 'GET'
    })
}

const getOtherFeedbacks = (year, propId) => {
    return request({
        url: `/citizenFeedback/getOtherFeedbacks/${year}/${propId}`,
        method: 'GET'
    })
}

const CitizenFeedbackService = {
    getCitizenFeedbackByOrg,
    getBudgetProject,
    createCitizenProposal,
    getCountOfLikes,
    getTopAgendas,
    getBudgetByAgenda,
    createdCitizenProposal,
    getOtherProposals,
    actionsCp,
    actionsCpFiles,
    getProposalsList,
    getOtherFeedbacks,
}

export default CitizenFeedbackService;