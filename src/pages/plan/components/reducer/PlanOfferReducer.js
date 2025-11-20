import { useReducer } from 'react';

const initialState = {
    count: 0,
    refAgenda: [],
    refEvent: [],
    loadMe: false,
    loading: false,
    selectedYear: null,
    yearList: [],
    selectedBudgetPlan: [],
    econCategory: [],
    autoExpandAll: true,
    dataEcon2: [],
    dataVisible: [],
    agendaEventData: [],
    fullscreen: false,
    selectedAgendaEvent: 0,
    note: null,
    allFiles: [],
    filePopupModal: false,
    currentFile: null,
    logComment: null,
    actionPopup: false,
    diffPopup: false,
    editable: false,
    currentAction: null,
    budgetProjectLog: [],
    schedule2: null,
    schedule3: null,
    debit2: null,
    debit3: null,
    visibleChart: false,
    pageIndex: 0,
    parentOrgInfo: null,
    randomNum: null,
    documentPopup: false,
    isVisible: false,
    selectedIndex: 0
}

// The reducer function
export default function reducer(state, action) {
    switch (action.type) {
        case 'setSelectedYear':
            return { ...state, selectedYear: action.payload }
        case 'setRefAgenda':
            return { ...state, refAgenda: action.payload }
        case 'setRefEvent':
            return { ...state, refEvent: action.payload }
        case 'setYearList':
            return { ...state, yearList: action.payload }
        case 'setLoadMe':
            return { ...state, loadMe: action.payload }
        case 'setLoading':
            return { ...state, loading: action.payload }
        case 'setSelectedBudgetPlan':
            return { ...state, selectedBudgetPlan: action.payload }
        case 'setEconCategory':
            return { ...state, econCategory: action.payload }
        case 'setAutoExpand':
            return { ...state, autoExpandAll: action.payload }
        case 'setDataEcon2':
            return { ...state, dataEcon2: action.payload }
        case 'setDataVisble':
            return { ...state, dataVisible: action.payload }
        case 'setAgendaEventData':
            return { ...state, agendaEventData: action.payload }
        case 'setFullscreen':
            return { ...state, fullscreen: action.payload }
        case 'setSelectedAgendaEvent':
            return { ...state, selectedAgendaEvent: action.payload }
        case 'setNote':
            return { ...state, note: action.payload }
        case 'setAllFiles':
            return { ...state, allFiles: action.payload }
        case 'setFilePopupModal':
            return { ...state, filePopupModal: action.payload }
        case 'setCurrentFile':
            return { ...state, currentFile: action.payload }
        case 'setLogComment':
            return { ...state, logComment: action.payload }
        case 'setActionPopup':
            return { ...state, actionPopup: action.payload }
        case 'setDiffPopup':
            return { ...state, diffPopup: action.payload }
        case 'setEditable':
            return { ...state, editable: action.payload }
        case 'setCurrentAction':
            return { ...state, currentAction: action.payload }
        case 'setBudgetProjectLog':
            return { ...state, budgetProjectLog: action.payload }
        case 'setSchedule2':
            return { ...state, schedule2: action.payload }
        case 'setSchedule3':
            return { ...state, schedule3: action.payload }
        case 'setDebit2':
            return { ...state, debit2: action.payload }
        case 'setDebit3':
            return { ...state, debit3: action.payload }
        case 'setVisibleChart':
            return { ...state, visibleChart: action.payload }
        case 'setPageIndex':
            return { ...state, pageIndex: action.payload }
        case 'setParentOrgInfo':
            return { ...state, parentOrgInfo: action.payload }
        case 'setRandomNum':
            return { ...state, randomNum: action.payload }
        case 'setDocumentPopup':
            return { ...state, documentPopup: action.payload }
        case 'setIsVisible':
            return { ...state, isVisible: action.payload }
        case 'setSelectedIndex':
            return { ...state, selectedIndex: action.payload }
        default:
            return { ...state, count: state.count  }
    }
}
