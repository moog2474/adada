import React, {useEffect, useState} from 'react';
//style
import './css/styles.css';
import OrganizationService from "../../services/api/organization";
import UpdatedHome from "./updatedHome";

export default function Introduction() {

    const [introductionData, setIntroductionData] = useState([]);
    const [selectedId, setSelectedId] = useState(203);
    const [section2html, setSection2html] = useState(null);
    const [firstRowData, setFirstRowData] = useState([]);
    const [logo, setLogo] = useState();

    // Skeleton loading state
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        getIntroductionData();
    },[]);

    const getIntroductionData = async () => {
        try {
            setIsVisible(true);
            const data = (await OrganizationService.getOrganizationIntroductions()).data;
            // const r = await OrganizationService.retrieveOrganizationIntroduction();
            // setMainData(r);
            // setSection2html(r.section2[1].value)

            const finalData = data.filter(item => {
                if (item.id === 199) setLogo(item);
                return item.id !== 199
            });

            setFirstRowData(finalData && finalData[0]);
            setIntroductionData(finalData);
            // setLoader(false);
            setIsVisible(false);
        } catch (e) {
            console.error(e);
        }
    }

    const changeHeaderOption = (id) => {
        const data = introductionData.filter(item => item.id === id);
        setFirstRowData(data && data[0]);
    }

    const onChangeSection2 = (id, htmlText) => {
        setSelectedId(id);
        setSection2html(htmlText);
    }

    return (
        <div>
            {/*<LoadPanel*/}
            {/*    shadingColor="rgba(0,0,0,0.7)"*/}
            {/*    visible={loader}*/}
            {/*    message="Түр хүлээнэ үү..."*/}
            {/*/>*/}

            {/*{mainData && <TopHeader data = {mainData.header}/>}*/}

            <UpdatedHome/>
            {/*<div className = 'introduction-main-context'>*/}
            {/*    <div className = 'introduction-multi-choice-1'>*/}
            {/*        {mainData && mainData.section1 && mainData.section1.length > 0 && mainData.section1.map((item, index) => {*/}
            {/*            return (*/}
            {/*                <Button*/}
            {/*                    innerText={item && item.description}*/}
            {/*                    styles={`${index === selectedItemRow1 && 'intro-button-active'}`}*/}
            {/*                    onClick = {() => {*/}
            {/*                        setSelectedItemRow1(index);*/}
            {/*                        changeHeaderOption(item && item.id);*/}
            {/*                    }}*/}
            {/*                />*/}
            {/*            )*/}
            {/*        })}*/}
            {/*    </div>*/}
            {/*    <div className = 'introduction-multi-choice-1-display' id = {`introduction-multi-choice-1-display`}>*/}
            {/*        <SkeletonLoading isVisible={isVisible} positionId={`introduction-multi-choice-1-display`}/>*/}
            {/*        <img alt={'logo-img'} src={logo && logo.value} className = 'logo-img'/>*/}
            {/*        <br/>*/}
            {/*        <p className = 'introduction-multi-choice-1-display-text'>*/}
            {/*            {*/}
            {/*                firstRowData && firstRowData.value &&*/}
            {/*                    <div dangerouslySetInnerHTML={{ __html: firstRowData.value.replaceAll(';', '<br><br>') }}/>*/}
            {/*            }*/}
            {/*        </p>*/}
            {/*    </div>*/}
            {/*    <br/>*/}
            {/*    /!*<div className = 'law-types-container'>*!/*/}
            {/*    /!*    {mainData && mainData.section2 && mainData.section2.length > 0 && mainData.section2.map((item, index) => {*!/*/}
            {/*    /!*        return (*!/*/}
            {/*    /!*            <div key= {index} className={`law-type-tab ${selectedId === item.id && 'law-type-tab-selected'}`}*!/*/}
            {/*    /!*                 onClick = {() => onChangeSection2(item.id, item.value)}*!/*/}
            {/*    /!*            >*!/*/}
            {/*    /!*                <span>{item.description}</span>*!/*/}
            {/*    /!*            </div>*!/*/}
            {/*    /!*        )*!/*/}
            {/*    /!*    })}*!/*/}
            {/*    /!*</div>*!/*/}
            {/*    /!*<div className = 'introduction-multi-choice-1-display'>*!/*/}
            {/*    /!*    <p className = 'introduction-multi-choice-1-display-text'>*!/*/}
            {/*    /!*        {*!/*/}
            {/*    /!*            section2html &&*!/*/}
            {/*    /!*            <div dangerouslySetInnerHTML={{ __html: section2html.replaceAll(';', '<br><br>') }}/>*!/*/}
            {/*    /!*        }*!/*/}
            {/*    /!*    </p>*!/*/}
            {/*    /!*</div>*!/*/}
            {/*    <div className = 'introduction-multi-choice-3'>*/}

            {/*    </div>*/}
            {/*    <div className = 'introduction-multi-choice-3-display'>*/}

            {/*    </div>*/}
            {/*</div>*/}
        </div>
    )
}
