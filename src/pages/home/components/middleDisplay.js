import React, {useState} from "react";
import { Link } from 'react-router-dom';
import Button from "devextreme-react/button";

function MiddleDisplayComponent(props) {


    return (
        <div>
            <div className={props.colorType}>
                <span>{props.title}</span>
                <Link to={`/organization/detail?orgTypeId=${props.orgTypeId}`}>
                    <Button
                        // onClick = {props.navigateToOrgDetail}
                        icon = 'detailslayout'
                        className = {props.buttonProps}
                    />
                </Link>
            </div>
            <div className='card-body' style={{textAlign: 'center'}}>
                <span className={props.textColor} style={{fontSize: '2rem', fontWeight: '450', textAlign:'center'}}>{props.mainContent}</span>
            </div>
        </div>
    )
}

export default MiddleDisplayComponent;
