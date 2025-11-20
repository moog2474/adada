import React, {useState} from "react";
import Button from "devextreme-react/button";
import Chart, {
    ArgumentAxis,
    CommonSeriesSettings,
    Legend,
    Series,
    Tooltip,
    ValueAxis,
    ConstantLine,
    Label
} from 'devextreme-react/chart';
import { Link } from 'react-router-dom';


function BottomDisplayComponent(props) {
    // console.log('CHARTDATA',props.data)
    const customizeTooltip =(pointInfo)=> {
        return {
            text: `${pointInfo.argumentText} - ${Math.trunc(pointInfo.valueText)}`
        };
    }
    return(
        <div>
            <div className='card-header'>
                <span className={props.chartProps}>{props.title}</span>
                <Link to={`/organization/detail?orgTypeId=${props.orgTypeId}`}>
                <Button
                    icon = 'detailslayout'
                    className = {props.buttonProps}
                />
                </Link>
            </div>
            <div className='card-body' style={{fontWeight: '200', fontSize: '30px', textAlign: 'center', height: '200px'}}>
                <Chart
                    dataSource = {props.data}
                    style = {{height: '100%', width: '100%'}}
                >
                    <CommonSeriesSettings
                        argumentField="budget_year"
                        type = 'bar'
                        barWidth = {20}
                        minBarSize = {20}
                    />

                    <Series
                        name="Complaint"
                        valueField="count"
                        // axis="frequency"
                        // type="bar"
                        color={props.barProps}
                    />
                    <Tooltip
                        enabled={true}
                        customizeTooltip={customizeTooltip}
                        />

                    <Legend visible = {false}/>
                </Chart>
            </div>
        </div>
    )
}

// const complaintsData = [
//     { complaint: '2012', count: 78},
//     { complaint: '2013', count: 12},
//     { complaint: '2014', count: 52},
//     { complaint: '2015', count: 112},
//     { complaint: '2016', count: 32},
//     { complaint: '2017', count: 8},
//     { complaint: '2018', count: 22},
//     { complaint: '2019', count: 38},
//     { complaint: '2020', count: 92},
//     { complaint: '2021', count: 82},
// ];

export default BottomDisplayComponent;
