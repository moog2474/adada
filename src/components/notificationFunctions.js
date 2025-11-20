import RemainingService from "../services/api/remainingService";


// Function that sends the notification message to main channel
// Parameters:
//      actionType: (0 - Төсөл хүргүүлэх үед)
//                  (1 - Төсөл зөвшөөрөгдөх үед)
//                  (2 - Татгалзсан үед)
const postNotification = async (orgId, user, actionType) => {
    try {
        const data = {
            actionType: actionType,
            userId: user.id,
            aimag_id: user.aimag_id,
            org_id: user.org_id,
            org_name: user.organization.name,
            position_id: user.position_id,
            name: user.last_name.substring(0, 1) + '.' + user.first_name,
            role_id: user.roles[0].role_id,
            role_name: user.roles[0].name
        }
        await RemainingService.postNotification(orgId, data);
    } catch (e) {
        console.error(e);
    }
}

const readNotification = async (userId, index) => {
    try {
        const result = await RemainingService.deleteNotification(userId, index);
        return result;
    } catch (e) {
        console.error(e);
    }
}

const notificationService = async (user, setNotifications, setCount) => {
    try {
        const result = await RemainingService.getNotifications(user.id);
        setNotifications(result.data || []);
        setCount(result.data.length);
    } catch (e) {
        console.error(e);
    }
}

const notificationFunctions = {
    postNotification,
    readNotification,
    notificationService,

}

export default notificationFunctions;