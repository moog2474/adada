import request from '../../shared/lib/request'
//GET FUNCTIONS
function getPlannerCategory() {
    return request({
        url: `/task/getPlannerCategory`,
        method: 'GET'
    })
}
function postPlannerCategory(body) {
    return request({
        url: `/task/postPlannerCategory`,
        method: `POST`, 
        data: body,
    });
}
function getScheduleData() {
    return request({
        url: `/task/getScheduleData`,
        method: 'GET'
    })
}
function postPlanner(body) {
    return request({
        url: `/task/postPlanner`,
        method: `POST`,
        data: body,
    });
}
function postPlannerFiles(body) {
    return request({
        url: `/task/postPlannerFiles`,
        method: `POST`,
        data: body,
    });
}
function deletePlannerFile(id){
    return request({
        url: `/task/deletePlannerFile/${id}`,
        method: 'POST'
    })
}
function getAllTasks(year, depId) {
    return request({
        url: `/task/getAllTasks/${year}/${depId}`,
        method: `GET`
    })
}
function getOrgWorkers() {
    return request({
        url: `/task/getOrgWorkerData`,
        method: `GET`
    })
}
function getResources() {
    return request({
        url: `/task/getResources`,
        method: `GET`
    })
}

function getTaskById(id) {
    return request({
        url: `/task/getTaskById/${id}`,
        method: 'GET'
    })
}


//POST FUNCTIONS
function taskAction(type, body) {
    return request({
        url: `/task/taskAction/${type}`,
        method: `POST`,
        data: body
    })
}

function addNote(body) {
    return request({
        url: `/task/addNote`,
        method: 'POST',
        data: body
    })
}

function addTaskFile(body) {
    return request({
        url: `/task/addTaskFile`,
        method: 'POST',
        data: body
    })
}

function deleteTaskFile(id){
    return request({
        url: `/task/deleteTaskFile/${id}`,
        method: 'POST'
    })
}

function getParentTasks(id, year){
    return request({
        url: `/task/getParentTasks/${id}/${year}`,
        method: 'GET'
    })
}

const TaskService = {
    getPlannerCategory,
    postPlannerCategory,
    getScheduleData,
    postPlanner,
    postPlannerFiles,
    deletePlannerFile,
    getAllTasks,
    getOrgWorkers,
    getResources,
    taskAction,
    getTaskById,
    addNote,
    addTaskFile,
    deleteTaskFile,
    getParentTasks
}

export default TaskService;

