import React, {useContext, useState, useEffect} from 'react';
import { Link } from 'react-router-dom';
import List from 'devextreme-react/list';
import { Tooltip } from 'devextreme-react/tooltip';
import _ from "lodash";
import './nav-style.css';

const Navigation = (props) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [selectedLink, setSelectedLink] = useState();

    useEffect(() => {

        let index = _.findIndex(props.menu, (v, i) => {
            return `/${v.path}` === props.path
        });
        setSelectedIndex(index);
    }, [props.path]);

    const GroupTemplate = (item) => {
        return (
                <div>
                    <div className="dx-list-item-icon-container">
                        <i style={{ padding: "0"}} className={"dx-icon dx-list-item-icon dx-icon-" + item.parentIcon} />
                    </div>
                    <span className={`og-menu-title ${props.dToggle ? 'show' : ''} ${props.toggle ? '' : 'hide'}`}>{item.parentMenu}</span>
                </div>
        )
    }

    const EachGroupTemplate = (data) => {
        return (
            <div
                id={'menu'+data.id}
            >
                <Tooltip
                    target={'#menu'+data.id}
                    showEvent="dxhoverstart"
                    hideEvent="dxhoverend"
                    position="right"
                >
                    <div>{data.text}</div>
                </Tooltip>
                <Link to={'/' + data.path}
                      className="og-menu-link"
                      style={{ display: 'block',padding: 5, opacity: 0.8,  backgroundColor: selectedLink === data.id ? '#000787' : '3775de', borderLeft: selectedLink === data.id ? '4px solid #fff' : 'none'}}
                      onClick={()=>{
                          setSelectedLink(data.id);
                      }}
                >
                    <div style = {{ marginLeft: props.toggle ? '0.8rem' : "0.2rem"}}>
                        <div className="dx-list-item-icon-container">
                            <i className={"dx-icon dx-list-item-icon dx-icon-" + data.icon} />
                        </div>
                        {props.toggle ? <span>{data.text}</span>
                            :
                            null
                        }
                    </div>
                </Link>
            </div>
        )
    }

    const formatAndReturn = (val) => {
            return props.toggle ? _.chain(val)
            .groupBy("parent_name")
            .map((value, key) => ({ parentMenu: key, items: value, parentIcon: value[0].parent_menu_icon })) //
            .value() : _.chain(val)
                .groupBy('parent_name')
                .map((value, key) => ({ parentMenu: key, parentIcon: value[0].parent_menu_icon}))
                .value();
    }


    return (
        <div className="list-container">
            <List
                className="nav-bar og"
                selectionMode="single"
                dataSource={formatAndReturn(props.menu)}
                grouped={true}
                collapsed={true}
                collapsibleGroups={props.dToggle}
                groupRender={GroupTemplate}
                itemRender={EachGroupTemplate}
                // selectedItemKeys={selectedItemKeys}
                style={{width: props.toggle ? '200px' : '40px', minHeight: "0"}}
            />
        </div>
    );
    };

export default Navigation;
