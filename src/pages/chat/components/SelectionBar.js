import React, {useState} from 'react';

//Styles
import '../css/SelectionBar.css';
import SkeletonLoading from "../../../components/SkeletonLoading/SkeletonLoading";

export default function SelectionBarComponent({orgs, orgSelectionChanged, isVisible}) {
    const [selectedOrg, setSelectedOrg] = useState(0);

    const orgList = [{id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'},
        {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}, {id: '###', name: 'Байгууллагын нэр', type: 'Улсын төсөв'}]

    const changeOrg = (index) => {
        setSelectedOrg(index);
    }

    return (
        <div style = {{height: 'inherit'}}>
            <div className = 'selection-bar-header'>
                <h4>Байгууллагууд</h4>
            </div>
            <div className = 'selection-bar-org-list' id = {`selection-bar-org`}>
                <SkeletonLoading positionId={`selection-bar-org`} isVisible = {isVisible}/>

                {orgs && orgs.length > 0 && orgs.map((item, index) => {
                    return (
                        <div key = {index} className ={`selection-bar-specific-org ${index === selectedOrg && 'selection-bar-active'}`} onClick={() => {
                            changeOrg(index);
                            orgSelectionChanged(item);
                        }}>
                            <div>
                                <div style={{fontWeight: 500, fontSize: '0.9rem', display: 'flex', flexDirection: 'row'}}>
                                    <div>{item.code}</div>
                                    <div style = {{marginLeft: '2rem'}}>{item.name}</div>
                                </div>
                                <span style={{marginTop: '1rem', fontSize: '0.75rem', color: `${index === selectedOrg ? 'white' : '#9A9A9A'}`}}>{item.type}</span>
                            </div>
                        </div>
                    )
                })
                }
            </div>
        </div>
    )
}