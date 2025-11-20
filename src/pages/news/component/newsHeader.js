/*
import React, {useEffect, useState} from 'react';

// static
import '../css/topNavStyles.css';
import PhoneIcon from "../../../assets/imgs/phone-2.png";
import WebIcon from "../../../assets/imgs/web-2.png";
import EmailIcon from "../../../assets/imgs/email-2.png";
import classes from "../../order/static/OrderHeader.module.css";

// components
import {Tooltip} from "devextreme-react/tooltip";
import OrganizationService from "../../../services/api/organization";


export default function NewsHeader ({setFormVisible}) {

    const [withAnimationVisible, setWithAnimationVisible] = useState(false);
    const [phone,setPhone] = useState(false);
    const [email, setEmail] = useState(false);
    const [website, setWebsite] = useState(false);

    useEffect( async () => {
        await getHeaderData();
        setWebsite('https://www.legalinfo.mn/');
    },[]);

    const getHeaderData = async () => {
        try {
            const result = (await OrganizationService.getOrganizationHeaderData()).data;
            for (let i = 0; i < result.length; i++) {
                if (result[i].id === 205) {}
                else if (result[i].id === 206) {
                    setPhone(`${result[i].value}`)
                } else {
                    setEmail(`${result[i].value}`)
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    return (
        <React.Fragment>
            <div className={classes.backgroundImg}>
                <div className={classes.alignSelfLeft}>
                    <span className={classes.firstSpan}>OPEN<span className={classes.govSpan}>GOV</span></span>
                </div>

                <div className={classes.alignSelfLeft}>
                    <Tooltip
                        target="#number"
                        position="left"
                        visible={withAnimationVisible}
                        hideOnOutsideClick={true}
                    >
                        <div>Утас: {phone}</div>
                    </Tooltip>
                    <a href = {`tel:+976${phone}`} id="number"
                       onMouseEnter={() => setWithAnimationVisible(!withAnimationVisible)}
                       onMouseLeave={() => setWithAnimationVisible(!withAnimationVisible)}
                    >
                        <div className="ab-button">
                            <img alt="phone-logo" className="ab-icon" style={{height: 10.93, width: 10.93}} src={PhoneIcon}/>
                        </div>
                    </a>
                    <a href={`${website}`} target="_blank" rel="noreferrer">
                        <div className="ab-button">
                            <img alt="website" className="ab-icon" style={{height: 12.89, width: 12.89}} src={WebIcon}/>
                        </div>
                    </a>
                    <a href={`mailto:${email}`}>
                        <div className="ab-button">
                            <img alt="email" className="ab-icon" style={{width: 12.89, height: 9.38}} src={EmailIcon}/>
                        </div>
                    </a>
                </div>
            </div>
        </React.Fragment>
    )
}*/
