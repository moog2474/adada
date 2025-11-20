import request from '../../shared/lib/request'

function getInitialData() {
    return request({
        url:    `/budgetCalculation/initialData`,
        method: `GET`
    })
}

function getBudgetCalculationEconomyList(budgetCalcType) {
    return request({
        url:    `/budgetCalculation/getEconomyList?budgetCalcType=${budgetCalcType}`,
        method: `GET`
    })
}

function getEconomyParent() {
    return request({
        url:    `/budgetCalculation/economy/parent/get`,
        method: `GET`
    })
}

function getBudgetCalculationData(dynamicTableId, org_id, budgetCalcStatus) {
    return request({
        url:    `/budgetCalculation/data/get/${dynamicTableId}?org_id=${org_id}&budgetCalcStatus=${budgetCalcStatus}`,
        method: `GET`
    })
}

function addBudgetCalculationData(data) {
    return request({
        url:    `/budgetCalculation/data/add`,
        data:   data,
        method: `POST`
    })
}

function getBudgetCalcHistory(econ_category_id) {
    return request({
        url:    `/budgetCalculation/history/get/${econ_category_id}`,
        method: `GET`
    })
}

function getBudgetSumValues() {
    return request({
        url:    `/budgetCalculation/sumValues/get`,
        method: `GET`
    })
}

function getBudgetCalculationStat() {
    return request({
        url:    `/budgetCalculation/stats`,
        method: `GET`
    })
}

function getBudgetCalculationTable() {
    return request({
        url:    `/budgetCalculation/table/list`,
        method: `GET`
    })
}

function getBudgetCalcByMonth(year, type, orgId) {
    return request({
        url:    `/budgetCalculation/result/month?year=${year}&type=${type}&orgId=${orgId}`,
        method: `GET`
    })
}

function getBudgetCalcByYear(type, orgId) {
    return request({
        url:    `/budgetCalculation/result/year?type=${type}&orgId=${orgId}`,
        method: `GET`
    })
}

function getResultToBudgetList(year, type) {
    return request({
        url:    `/budgetCalculation/result/toBudget/list?year=${year}&type=${type}`,
        method: `GET`
    })
}

function getEconCategoryList() {
    return request({
        url:    `/budgetCalculation/econCategory/list`,
        method: `GET`
    });
}

function getBudgetCalcStatusList() {
    return request({
        url:    `/budgetCalculation/status/list`,
        method: `GET`
    })
}

function getBudgetCalcCalendar() {
    return request({
        url:    `/budgetCalculation/calendar`,
        method: `GET`
    })
}

function toBudget() {
    return request({
        url:    `/budgetCalculation/toBudget`,
        method: `POST`
    })
}

function toPlanOffer() {
    return request({
        url:    `/budgetCalculation/toPlanOffer`,
        method: `POST`
    })
}

function getDynamicTableCheckEcon() {
    return request({
        url:    `/budgetCalculation/getDynamicTableCheckEcon`,
        method: `GET`
    })
}

function getProjectCheck() {
    return request({
        url:    `/budgetCalculation/project/check`,
        method: `GET`
    })
}

function getBudgetConfirmedAmountByEcon() {
    return request({
        url:    `/budgetCalculation/budgetConfirmed/byEcon`,
        method: `GET`
    });
}

function getEconCategory(orgId, year) {
    return request({
        url:    `/budgetCalculation/econCategory?orgId=${orgId}&year=${year}`,
        method: `GET`
    })
}

function getDashboardYear(orgId) {
    return request({
        url:    `/budgetCalculation/dashboard/year?orgId=${orgId}`,
        method: `GET`
    })
}

function getDashboardMonth(orgId, year) {
    return request({
        url:    `/budgetCalculation/dashboard/month?orgId=${orgId}&year=${year}`,
        method: `GET`
    })
}

function getDashboardOrg(year) {
    return request({
        url:    `/budgetCalculation/dashboard/org?year=${year}`,
        method: `GET`
    })
}

function getDashboardStats(year, orgId) {
    return request({
        url:    `/budgetCalculation/dashboard/stats?year=${year}&orgId=${orgId}`,
        method: `GET`
    })
}

function getDashboardDynamicTable(year, orgId) {
    return request({
        url:    `/budgetCalculation/dashboard/dynamicTable?year=${year}&orgId=${orgId}`,
        method: `GET`
    })
}

const BudgetService = {
    getInitialData,
    getBudgetCalculationEconomyList,
    getEconomyParent,
    getBudgetCalculationData,
    addBudgetCalculationData,
    getBudgetCalcHistory,
    getBudgetSumValues,
    getBudgetCalculationStat,
    getBudgetCalculationTable,
    getBudgetCalcByMonth,
    getBudgetCalcByYear,
    getResultToBudgetList,
    getEconCategoryList,
    getBudgetCalcStatusList,
    getBudgetCalcCalendar,
    toBudget,
    toPlanOffer,
    getDynamicTableCheckEcon,
    getProjectCheck,
    getBudgetConfirmedAmountByEcon,
    getEconCategory,
    getDashboardYear,
    getDashboardMonth,
    getDashboardOrg,
    getDashboardStats,
    getDashboardDynamicTable
}

export default BudgetService;
