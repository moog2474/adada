import React, {Component} from "react";

import PermissionSection from "./sections/PermissionSection";
import UserSettings from "./sections/userSettings";
import ProfileSection from "./sections/ProfileSection";
import User from "./sections/User";
import UserLogs from "./sections/UserLogs";
import OrgFormsManager from "../organization/components/orgFormsManager";
import List from "devextreme-react/list";
import styles from './settings.module.css';
import {UserContext} from "../../hooks/UserContext";
import ReferenceManager from "./sections/referenceManager";
import OrgPosition from "./sections/OrgPosition";
function ItemTemplate(data) {
    return (
        <div style={{borderRadius: '7px'}}>
            <div className="dx-list-item-icon-container" >
                <i className={"listIcon dx-list-item-icon dx-icon-" + data.icon} />
            </div>
            <span>{data.text}</span>
        </div>
    );
}

class Settings extends Component {
    static contextType = UserContext

    constructor(props) {
        super(props);
        this.state = {tabId: 1, userInfo: Number, menuList: [], selectedItemKeys: [1]};
        this.handleListSelectionChange = this.handleListSelectionChange.bind(this);
    }

    componentDidMount() {
        const {user} = this.context;
        let menuList = [
            {id: 1, text: "Байгууллага", icon: "home"},
        ];

        if (user.roles[0].role_id === 0) {
            menuList.push({id: 2, text: "Хэрэглэгч", icon: "user"},
                {id: 3, text: 'Системийн эрхүүд', icon: 'cellproperties'},
                {id: 4, text: 'Хэрэглэгчдийн тохиргоо', icon: 'menu'},
                {id: 5, text: "Байгууллага бүтэц, форм удирдах", icon: "menu"},
                {id: 6, text: "Хэрэглэгчийн лог хандалт ", icon: "user"},
                {id: 7, text: "Тогтмол мэдээлэл удирдах", icon: "menu"},
                {id: 8, text: "Байгууллагын албан тушаал", icon: "menu"}

                );
        } else if (user.roles[0].role_id === 1) {
            menuList.push(
                {id: 2, text: "Хэрэглэгч", icon: "user"},
                {id: 3, text: 'Системийн эрхүүд', icon: 'cellproperties'},
                {id: 4, text: 'Хэрэглэгчдийн тохиргоо', icon: 'menu'},
                {id: 5, text: "Байгууллага бүтэц, форм удирдах", icon: "menu"},
                {id: 7, text: "Тогтмол мэдээлэл удирдах", icon: "menu"},
                {id: 8, text: "Байгууллагын албан тушаал", icon: "menu"});
        }

        return this.setState({
            menuList
        })
    }

    onHandleTab = (tabId) => this.setState({tabId})
    choosePanel = () => {
        switch (this.state.tabId) {
            case 1:
                return ProfileSection;
            case 2:
                return User;
            case 3:
                return PermissionSection;
            case 4:
                return UserSettings;
            case 5:
                return OrgFormsManager;
            case 6:
                return UserLogs;
            case 7:
                return ReferenceManager;
            case 8:
                return OrgPosition;
        }
        return ProfileSection;
    }

    render() {
        let RightPanelHTML = this.choosePanel()
        return (
            <div className={styles.wrapper}>
                <div className="card" style={{borderRadius: '8px'}}>
                    <div className="card-header">
                        <span>Төрөл</span>
                    </div>
                    <div className="card-body">
                        {this.state.menuList.length !== 0 && <List
                            dataSource={this.state.menuList}
                            selectionMode="single"
                            // height={178}
                            itemRender={ItemTemplate}
                            activeStateEnabled = {true}
                            hoverStateEnabled = {true}
                            focusStateEnabled = {true}
                            onSelectionChanged={this.handleListSelectionChange}
                            selectedItemKeys={this.state.selectedItemKeys}
                            onOptionChanged={(args, e) => {
                                if(args.name === 'selectedItem') {
                                    // console.log('args.value.id', args.value.id);
                                    this.setState({tabId: args.value.id})
                                }
                            }}
                            keyExpr="id"
                            pageLoadingText = "Loading..."
                            pageLoadMode = "scrollBottom"
                          
                        />}
                    </div>
                </div>
                <div className="card" style={{borderRadius: '8px'}}>
                    <RightPanelHTML />
                </div>
            </div>
        );
    }
    handleListSelectionChange(e) {
        const currentValue = e.addedItems[0];
        this.setState({
            selectedItemKeys: [currentValue.id]
        });
    }
}

export default Settings;
