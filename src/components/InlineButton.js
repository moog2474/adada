import React from 'react'; 

export default function InlineButton (props) {
    return(

        <button className="inlineBtn" type={props.type} onClick={props.handleClick}>
            {props.name} 
        </button>
    )
}
