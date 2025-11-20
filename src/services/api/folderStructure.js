import request from '../../shared/lib/request'

const getFolderStructures = () => {
    return request({
        url: '/folderStructure/',
        method: 'GET'
    })
}

const getByIdFolderStructure = (id) => {
    return request({
        url: `/folderStructure/${id}`,
        method: 'GET'
    })
}

const addFolderStructure = (body) => {
    return request({
        url: '/folderStructure/',
        method: 'POST',
        data: body
    })
}

const updateFolderStructure = (id, body) => {
    return request({
        url: `/folderStructure/${id}`,
        method: 'PUT',
        data: body
    })
}

const removeFolderStructure = (id) => {
    return request({
        url: `/folderStructure/${id}`,
        method: 'DELETE'
    })
}

const folderStructureService = {
    getFolderStructures,
    getByIdFolderStructure,
    addFolderStructure,
    updateFolderStructure,
    removeFolderStructure
}

export default folderStructureService;