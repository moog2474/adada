import React, { useState, useEffect } from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import { formatBudgetChange, numberWithCommas } from "../../../../util";
import { useHistory } from "react-router-dom";
import { useContext } from "react";
import _ from "lodash";
import { UserContext } from "../../../../hooks/UserContext";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import OrganizationService from "../../../../services/api/organization";
import { Tooltip } from "devextreme-react/tooltip";
import info1 from "../../../../assets/imgs/icon/iconInfo1.png";

const ZarlagaHeaderInfo = (props) => {
    const history = useHistory();
    const [horizontalData, setHorizontalData] = useState({});
    const [loader, setLoader] = useState(false);
    const [sumVal, setSumVal] = useState(0);
    const { user } = useContext(UserContext)
    const [orgBudgetWorker, setOrgBudgetWorker] = useState([]);

    const loadHorizontalData = async () => {
        try {
            setLoader(true);
            await Promise.all([
                BudgetService.getExpenseMiniData(props.year, props.filterOrgText, props.chosenMinistry ? props.chosenMinistry : "ALL", props.orgId),
                OrganizationService.getOrgBudgetByWorker(props.year, props.filterOrgText, props.orgId)
            ]).then((res) => {
                setOrgBudgetWorker(res[1].data[0]);
                setHorizontalData(res[0][0]);
                if (typeof props.rootDataSetter === 'function') {
                    if (props.filterOrgText === 'ALL') {
                        props.rootDataSetter(res[0][0], false);
                    } else {
                        props.rootDataSetter(res[0][0], true)
                    }
                }
            }).finally(() => { return setLoader(false) })
            if (user.username === "02" && (props.chosenMinistry === "ALL" || props.chosenMinistry === undefined)) {
                let s = await BudgetService.getYamsData(props.year, 1);
                let sum = _.sumBy(s, 'amount');
                setSumVal(sum);
            }
        } catch (e) {
            setLoader(false);
            notify(e.message, 'error', 2000);
        }
    }

    const calculatePercentage = () => {
        let percentage
        if (horizontalData && horizontalData.todotgoson2 !== 0 && horizontalData.guitsetgel !== 0) {
            percentage = (((100 * horizontalData.guitsetgel) / horizontalData.todotgoson2).toFixed(2))
            return `${numberWithCommas(horizontalData.guitsetgel / 1000000)} (${percentage}%)`;

        } else if (horizontalData && horizontalData.todotgoson !== 0 && horizontalData.guitsetgel !== 0) {
            percentage = (((100 * horizontalData.guitsetgel) / horizontalData.todotgoson).toFixed(2))
            return `${numberWithCommas(horizontalData.guitsetgel / 1000000)} (${percentage}%)`;

        } else if (horizontalData && horizontalData.batlagdsan !== 0 && horizontalData.guitsetgel !== 0) {
            percentage = (((100 * horizontalData.guitsetgel) / horizontalData.batlagdsan).toFixed(2))
            return `${numberWithCommas(horizontalData.guitsetgel / 1000000)} (${percentage}%)`;
        }
        else {
            return '-';
        }
    }

    const locationHandler = () => {
        if (props.locationZarlaga) {
            history.push(props.locationZarlaga)
        }
    }

    useEffect(() => {
        loadHorizontalData();
    }, [props.year, props.filterOrgText, props.chosenMinistry, props.type, props.orgId]);

    console.log(props);


    return (
        <div id="load5" className="row" style={{ display: 'flex', flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', width: "100%", minHeight: 106 }}>
            <LoadPanelComponent position={{ of: '#load5' }} visible={loader} />
            {!loader &&
                <>
                    {(horizontalData && horizontalData.batlagdsan_date !== null) &&
                        <Tooltip
                            target="#dateBudget1z"
                            position="bottom"
                            showEvent="mouseenter"
                            hideEvent="mouseleave"
                            hideOnOutsideClick={true}
                        >
                            <div style={{ padding: 10, width: orgBudgetWorker === undefined || orgBudgetWorker.batlagdsan_approved_worker_date === null ? '16rem' : '23rem', fontFamily: 'Segoe UI', backgroundColor: '#555', color: '#fff', borderBottom: '1px solid #fff', borderRadius: 10 }}>
                                <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                    <b style={{ margin: 0, width: '40%', textAlign: 'end' }}>Шинэчлэгдсэн:</b>
                                    <div style={{ display: 'flex', width: '60%' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                        style={{ fontWeight: 'Bold' }}>{horizontalData.batlagdsan_date}</label></div>
                                </div>
                                <hr />
                                {orgBudgetWorker && orgBudgetWorker?.batlagdsan_worker_name !== null &&
                                    <div style={{ display: 'flex', flexDirection: 'row', gap: 5, justifyContent: 'center' }}>
                                        <div style={{ fontWeight: 'Bold', width: '40%', textAlign: 'end' }}>Баталгаажуулсан:</div>
                                        <div style={{ width: '60%' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <div style={{ display: 'flex' }}><span className="tooltip-series-name">Овог нэр:&nbsp;</span><label
                                                    style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.batlagdsan_worker_name ? orgBudgetWorker?.batlagdsan_worker_name : '-'}</label></div>
                                            </div>
                                            <div style={{ display: 'flex' }}><span className="tooltip-series-name">Албан тушаал:&nbsp;</span><label
                                                style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.batlagdsan_position_name ? orgBudgetWorker?.batlagdsan_position_name : '-'}</label>
                                            </div>
                                            <div style={{ display: 'flex' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                                style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.batlagdsan_approved_worker_date ? orgBudgetWorker?.batlagdsan_approved_worker_date : '-'}</label>
                                            </div>
                                        </div>
                                    </div>
                                }
                            </div>
                        </Tooltip>
                    }
                    {(horizontalData && horizontalData.guitsetgel_date !== null) && <Tooltip
                        target="#dateBudget2z"
                        position="bottom"
                        showEvent="mouseenter"
                        hideEvent="mouseleave"
                        hideOnOutsideClick={true}
                    >
                        <div style={{ padding: 10, width: orgBudgetWorker === undefined || orgBudgetWorker.performance_approved_worker_date === null ? '16rem' : '23rem', fontFamily: 'Segoe UI', backgroundColor: '#555', color: '#fff', borderBottom: '1px solid #fff', borderRadius: 10 }}>
                            <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                <b style={{ margin: 0, width: '40%', textAlign: 'end' }}>Шинэчлэгдсэн:</b>
                                <div style={{ display: 'flex', width: '60%' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                    style={{ fontWeight: 'Bold' }}>{horizontalData.guitsetgel_date}</label></div>
                            </div>
                            <hr />
                            {orgBudgetWorker && orgBudgetWorker.performance_worker_name !== null &&
                                <div style={{ display: 'flex', flexDirection: 'row', gap: 5, justifyContent: 'center' }}>
                                    <div style={{ fontWeight: 'Bold', width: '40%', textAlign: 'end' }}>Баталгаажуулсан:</div>
                                    <div style={{ width: '60%' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ display: 'flex' }}><span className="tooltip-series-name">Овог нэр:&nbsp;</span><label
                                                style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.performance_worker_name ? orgBudgetWorker?.performance_worker_name : '-'}</label></div>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Албан тушаал:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.performance_position_name ? orgBudgetWorker?.performance_position_name : '-'}</label>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.performance_approved_worker_date ? orgBudgetWorker?.performance_approved_worker_date : '-'}</label>
                                        </div>
                                    </div>
                                </div>
                            }
                        </div>
                    </Tooltip>}
                    {(horizontalData && horizontalData.todotgoson_date !== null) && <Tooltip
                        target="#dateBudget3z"
                        position="bottom"
                        showEvent="mouseenter"
                        hideEvent="mouseleave"
                        hideOnOutsideClick={true}
                    >
                        <div style={{ padding: 10, width: orgBudgetWorker === undefined || orgBudgetWorker.todotgoson_approved_worker_date === null ? '16rem' : '23rem', fontFamily: 'Segoe UI', backgroundColor: '#555', color: '#fff', borderBottom: '1px solid #fff', borderRadius: 10 }}>
                            <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                <b style={{ margin: 0, width: '40%', textAlign: 'end' }}>Шинэчлэгдсэн:</b>
                                <div style={{ display: 'flex', width: '60%' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                    style={{ fontWeight: 'Bold' }}>{horizontalData.todotgoson_date}</label></div>
                            </div>
                            <hr />
                            {orgBudgetWorker && orgBudgetWorker.todotgoson_worker_name !== null &&
                                <div style={{ display: 'flex', flexDirection: 'row', gap: 5, justifyContent: 'center' }}>
                                    <div style={{ fontWeight: 'Bold', width: '40%', textAlign: 'end' }}>Баталгаажуулсан:</div>
                                    <div style={{ width: '60%' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ display: 'flex' }}><span className="tooltip-series-name">Овог нэр:&nbsp;</span><label
                                                style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson_worker_name ? orgBudgetWorker?.todotgoson_worker_name : '-'}</label></div>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Албан тушаал:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson_position_name ? orgBudgetWorker?.todotgoson_position_name : '-'}</label>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson_approved_worker_date ? orgBudgetWorker?.todotgoson_approved_worker_date : '-'}</label>
                                        </div>
                                    </div>
                                </div>}
                        </div>

                    </Tooltip>}
                    {(horizontalData && horizontalData.todotgoson2_date !== null) && <Tooltip
                        target="#dateBudget4z"
                        position="bottom"
                        showEvent="mouseenter"
                        hideEvent="mouseleave"
                        hideOnOutsideClick={true}
                    >
                        <div style={{ padding: 10, width: orgBudgetWorker === undefined || orgBudgetWorker.todotgoson2_approved_worker_date === null ? '16rem' : '23rem', fontFamily: 'Segoe UI', backgroundColor: '#555', color: '#fff', borderBottom: '1px solid #fff', borderRadius: 10 }}>
                            <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }}>
                                <b style={{ margin: 0, width: '40%', textAlign: 'end' }}>Шинэчлэгдсэн:</b>
                                <div style={{ display: 'flex', width: '60%' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                    style={{ fontWeight: 'Bold' }}>{horizontalData.todotgoson2_date}</label></div>
                            </div>
                            <hr />
                            {orgBudgetWorker && orgBudgetWorker.todotgoson2_worker_name !== null &&
                                <div style={{ display: 'flex', flexDirection: 'row', gap: 5, justifyContent: 'center' }}>
                                    <div style={{ fontWeight: 'Bold', width: '40%', textAlign: 'end' }}>Баталгаажуулсан:</div>
                                    <div style={{ width: '60%' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <div style={{ display: 'flex' }}><span className="tooltip-series-name">Овог нэр:&nbsp;</span><label
                                                style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson2_worker_name ? orgBudgetWorker?.todotgoson2_worker_name : '-'}</label></div>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Албан тушаал:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson2_position_name ? orgBudgetWorker?.todotgoson2_position_name : '-'}</label>
                                        </div>
                                        <div style={{ display: 'flex' }}><span className="tooltip-series-name">Огноо:&nbsp;</span><label
                                            style={{ fontWeight: 'Bold' }}>{orgBudgetWorker?.todotgoson2_approved_worker_date ? orgBudgetWorker?.todotgoson2_approved_worker_date : '-'}</label>
                                        </div>
                                    </div>
                                </div>
                            }
                        </div>

                    </Tooltip>}

                    {(user.username === "02" && (props.chosenMinistry === "ALL" || props.chosenMinistry === undefined)) &&
                        <div className="card" style={{ flex: 1 }} onClick={locationHandler}>
                            <div className="card-header" style={econ2Styles.textAligner}>
                                <span style={{ color: '#2f2f2f', fontSize: '1rem', textAlign: "center" }}>Батлагдсан төсөв /сая ₮/</span>
                                <div style={{ padding: '.6rem', margin: 5 }}>
                                    <label style={{ fontWeight: 'normal' }}>{horizontalData?.batlagdsan_date}</label>
                                </div>
                            </div>
                            <div className="card-body" style={{ ...econ2Styles.textAlignerSpan }}>
                                <span style={{ color: props.type === 'zarlaga' ? '#F66160' : '#003696', fontSize: '2rem' }}> {sumVal ? numberWithCommas(sumVal) : '-'}</span>
                            </div>
                        </div>
                    }
                    {(user.username !== "02") &&
                        <div className="card" style={{ flex: 1, boxShadow: props.budgetId === '4,7' && '0 0 10px #c5dafa' }} onClick={() => { props.setBudgetId('4,7'); locationHandler() }}>
                            <div style={econ2Styles.bigDivStyle}>
                                <div className="col-2" />
                                <div className="col-8">
                                    <p style={{
                                        margin: '0',
                                        color: '#2f2f2f',
                                        fontSize: '1rem',
                                        fontWeight: "700"
                                    }}>Батлагдсан төсөв /сая ₮/</p>
                                </div>
                                <div className="col-2" style={{ margin: 0, display: 'flex', justifyContent: 'end', cursor: 'default' }}>
                                    <div id="dateBudget1z" style={horizontalData?.batlagdsan_date ? dateStyle?.divStyle : {}}>
                                        <p style={dateStyle.pStyle}>{horizontalData?.batlagdsan_date}</p>
                                        {horizontalData?.batlagdsan_date ? <img style={dateStyle.iconStyle} src={info1} /> : <div />}
                                    </div>
                                </div>
                            </div>
                            <div style={{ ...econ2Styles.textAlignerSpan }}>
                                <span style={{ color: props.type === 'zarlaga' ? '#F66160' : '#003696', fontSize: '2rem', cursor: 'pointer' }}>
                                    {horizontalData?.batlagdsan ? numberWithCommas(horizontalData?.batlagdsan / 1000000) : '-'}
                                </span>
                            </div>
                        </div>
                    }
                    {(user.username !== "02" && horizontalData && horizontalData.todotgoson !== 0) &&
                        <>
                            <div className="card" style={{ flex: 1, boxShadow: props.budgetId === '4,5,7' && '0 0 10px #c5dafa' }} onClick={() => { props.setBudgetId('4,5,7'); locationHandler() }}>
                                <div style={econ2Styles.bigDivStyle}>
                                    <div className="col-2" />
                                    <div className="col-8">
                                        <p style={{
                                            margin: '0',
                                            color: '#2f2f2f',
                                            fontSize: '1rem',
                                            fontWeight: "700"
                                        }}>Төсвийн тодотгол /сая ₮/</p>
                                    </div>
                                    <div className="col-2" style={{ margin: 0, display: 'flex', justifyContent: 'end', cursor: 'default' }}>
                                        <div id="dateBudget3z" style={horizontalData?.todotgoson_date ? dateStyle.divStyle : {}}>
                                            <p style={dateStyle.pStyle}>{horizontalData?.todotgoson_date}</p>
                                            {horizontalData?.todotgoson_date ? <img style={dateStyle.iconStyle} src={info1} /> : <div />}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'baseline' }}>
                                    <span style={{ ...econ2Styles.textAlignerSpan, color: props.type === 'zarlaga' ? '#F66160' : '#003696', fontSize: '2rem', cursor: 'pointer' }}>
                                        {horizontalData?.todotgoson ? numberWithCommas(horizontalData?.todotgoson / 1000000) : '-'}
                                    </span>
                                    <span>{formatBudgetChange(horizontalData?.batlagdsan, horizontalData?.todotgoson)}</span>
                                </div>
                            </div>
                        </>
                    }
                    {(((props.chosenMinistry !== undefined && props.chosenMinistry !== "ALL") || user.username !== "02") && horizontalData && horizontalData.todotgoson2 !== 0) &&
                        <div className="card" style={{ flex: 1, boxShadow: props.budgetId === '4,5,9,7' && '0 0 10px #c5dafa' }} onClick={() => { props.setBudgetId('4,5,9,7'); locationHandler() }}>
                            <div style={econ2Styles.bigDivStyle}>
                                <div className="col-2" />
                                <div className="col-8">
                                    <p style={{
                                        margin: '0',
                                        color: '#2f2f2f',
                                        fontSize: '1rem',
                                        fontWeight: "700"
                                    }}>Төсвийн тодотгол 2 /сая ₮/</p>
                                </div>
                                <div className="col-2" style={{ margin: 0, display: 'flex', justifyContent: 'end', cursor: 'default' }}>
                                    <div id="dateBudget4z" style={horizontalData?.todotgoson2_date ? dateStyle.divStyle : {}}>
                                        <p style={dateStyle.pStyle}>{horizontalData.todotgoson2_date}</p>
                                        {horizontalData?.todotgoson2_date ? <img style={dateStyle.iconStyle} src={info1} /> : <div />}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'baseline' }}>
                                <span style={{ ...econ2Styles.textAlignerSpan, color: props.type === 'zarlaga' ? '#F66160' : '#003696', fontSize: '2rem', cursor: 'pointer' }}>
                                    {horizontalData?.todotgoson2 ? numberWithCommas(horizontalData.todotgoson2 / 1000000) : '-'}
                                </span>
                                <span>{formatBudgetChange(horizontalData?.todotgoson, horizontalData?.todotgoson2)}</span>
                            </div>
                        </div>
                    }
                    <div className="card" style={{ flex: 1 }} onClick={locationHandler}>
                        <div style={econ2Styles.bigDivStyle}>
                            <div className="col-2" />
                            <div className="col-8">
                                <p style={{
                                    margin: '0',
                                    color: '#2f2f2f',
                                    fontSize: '1rem',
                                    fontWeight: "700"
                                }}>Төсвийн гүйцэтгэл /сая ₮/</p>
                            </div>

                            <div className="col-2" style={{ margin: 0, display: 'flex', justifyContent: 'end', cursor: 'default' }}>
                                <div id="dateBudget2z" style={horizontalData?.guitsetgel_date ? dateStyle.divStyle : {}} >
                                    <p style={dateStyle.pStyle}>{horizontalData?.guitsetgel_date}</p>
                                    {horizontalData?.guitsetgel_date ? <img style={dateStyle.iconStyle} src={info1} /> : <div />}
                                </div>
                            </div>
                        </div>
                        <div style={{ ...econ2Styles.textAlignerSpan }}>
                            <span style={{ color: '#003696', fontSize: '2rem', cursor: 'pointer' }}>{calculatePercentage()}</span>
                        </div>
                    </div>
                </>
            }
        </div>
    )
}

const econ2Styles = {
    bigDivStyle: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: 'center',
        width: '100%',
        height: '3rem',
        padding: 10
    },
    textAligner: {
        padding: '0',
        textAlign: 'center',
        fontWeight: 700
    },
    textAlignerSpan: {
        textAlign: 'center',
        fontWeight: "700",
        marginBottom: 10
    }
}

const dateStyle = {
    divStyle: {
        position: 'relative',
        backgroundColor: '#EBF1FF',
        padding: '5px',
        border: 'none',
        width: '6rem',
        borderRadius: '2rem'
    },
    pStyle: {
        margin: '0',
        paddingLeft: '5px',
        fontSize: '0.6rem',
        textAlign: 'start',
        fontWeight: 'bold'
    },
    iconStyle: {
        position: 'absolute',
        width: '2rem',
        height: '2rem',
        right: '-5px',
        top: '-4.5px'
    }
}

export default ZarlagaHeaderInfo
