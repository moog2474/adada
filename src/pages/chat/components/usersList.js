import React, {useEffect, useState} from 'react';

// Styles
import '../css/UsersList.css';

// Components
import SkeletonLoading from "../../../components/SkeletonLoading/SkeletonLoading";

export default function UsersListComponent({users, changeSelectedUser, isVisible, allActiveUsers}) {
    const [selectedUserIndex, setSelectedUserIndex] = useState();
    const [usersList, setUsersList] = useState(users);

    const orgList = [{id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'},
        {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}]

    // Clearing the selected user index upon new org
    useEffect(() => {
        setSelectedUserIndex();
    },[isVisible])

    const changeSelected = (index) => {
        setSelectedUserIndex(index)
    }

    return (
        <div>

            <div className = 'selection-bar-header'>
                <h4>Бүх мессежүүд</h4>
            </div>
            <div className = 'selection-bar-org-list' id={`usersList`}>
                <SkeletonLoading positionId={`usersList`} isVisible = {isVisible}/>

                {users && users.length > 0 ? users.map((user, index) => {
                        return (
                            <div key = {index} className ={`selection-bar-specific-org ${index === selectedUserIndex && 'selection-bar-active'}`} onClick = {() => {
                                changeSelected(index);
                                changeSelectedUser(user);
                            }}>
                                <div className = 'users-flex-display'>
                                    {/*Add class = "user-is-active" for users in chat*/}
                                    <div className = {`user-profile-pic ${index === selectedUserIndex && 'user-profile-pic-selected'} 
                                    ${allActiveUsers.includes(user && String(user.id)) && "user-is-active"}`}>

                                    </div>
                                    <div className = 'name-and-last-message'>
                                        <div className = 'name-of-user'>
                                            {user && user.last_name.substring(0, 1)}. {user && user.first_name}
                                        </div>
                                        <div className = 'last-message'>
                                            {user && user.user_position}
                                        </div>
                                    </div>
                                    <div className = {`date-and-seen ${index === selectedUserIndex && 'date-and-seen-selected'}`} >
                                        <div style = {{textAlign: 'right'}}>10:58 AM</div>
                                        <div style = {{textAlign: 'right'}}>илгээгдсэн</div>
                                    </div>
                                </div>
                            </div>
                        )})
                    :
                    <div className = 'empty-users-list'>Албан хаагчдын хоосон</div>
                }
                {/*{isVisible ?*/}
                {/*    <SkeletonLoading positionId={`usersList`} />*/}
                {/*:*/}
                {/*    {...users && users.length > 0 ? users.map((item, index) => {*/}
                {/*        return (*/}
                {/*            <div key = {index} className ={`selection-bar-specific-org ${index === selectedUserIndex && 'selection-bar-active'}`} onClick = {() => {*/}
                {/*                changeSelected(index);*/}
                {/*                changeSelectedUser(item);*/}
                {/*            }}>*/}
                {/*                <div className = 'users-flex-display'>*/}
                {/*                    <div className = {`user-profile-pic user-is-active ${index === selectedUserIndex && 'user-profile-pic-selected'}`}>*/}

                {/*                    </div>*/}
                {/*                    <div className = 'name-and-last-message'>*/}
                {/*                        <div className = 'name-of-user'>*/}
                {/*                            {item && item.last_name.substring(0, 1)}. {item && item.first_name}*/}
                {/*                        </div>*/}
                {/*                        <div className = 'last-message'>*/}
                {/*                            {item && item.user_position}*/}
                {/*                        </div>*/}
                {/*                    </div>*/}
                {/*                    <div className = {`date-and-seen ${index === selectedUserIndex && 'date-and-seen-selected'}`} >*/}
                {/*                        <div style = {{textAlign: 'right'}}>10:58 AM</div>*/}
                {/*                        <div style = {{textAlign: 'right'}}>илгээгдсэн</div>*/}
                {/*                    </div>*/}
                {/*                </div>*/}
                {/*            </div>*/}
                {/*        )*/}
                {/*        })*/}
                {/*    :*/}
                {/*        <div style={{textAlign: 'center', marginTop: '10rem'}}>Please select organization</div>*/}
                {/*    }*/}
                {/*}*/}
            </div>
        </div>
    )
}