import React from "react";
import LawLinker from "./LawLinker";

const GeneralInformationConnector = (props) => {

    return (
        <div>
            <LawLinker chosenGeneralId={props.chosenId}/>
        </div>
    )
}

export default GeneralInformationConnector;
