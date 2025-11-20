import React, {useState} from "react";
import Button from "devextreme-react/button";
import { Link } from 'react-router-dom';


function RightDisplayComponent(props) {


    return (
        <div>
            <div className={props.colorType}>
                <span>{props.title}</span>
                  <Link to={`/organization/detail?orgTypeId=${props.orgTypeId}`}>
                    <Button
                    icon = 'detailslayout'
                    className = {props.buttonProps}
                     />
                  </Link>
            </div>
            <div className='card-body' style={{textAlign:'center'}}>
                <span className={props.textColor} style={{fontSize: '2rem', fontWeight: '450'}}>{props.mainContent}</span>
            </div>
        </div>
    )
}





export default RightDisplayComponent;