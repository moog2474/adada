/*
import React, {useEffect, useState} from 'react';
import {Link} from "react-router-dom";

import {nFormatter, numberWithCommas} from "../../../util";

import Button from "devextreme-react/button";
import PieChart, {
    Legend,
    Series,
    Tooltip,
    Format,
    Label,
    Connector,
    Export
} from 'devextreme-react/pie-chart';

function Donut1Component(props) {
    // console.log(props)
    const buttonClick = (e) => {
        console.log('Button was hit!');
    }
    const data = props.data.data
    const populationByRegions = [];
    data.map(i=>{
        populationByRegions.push(
            {
                region:i.organization_name,
                val:i.val
            }
        )
    })
    const customizeTooltip =(pointInfo)=> {
        return {
            text: `${pointInfo.argumentText} - ${Math.trunc(pointInfo.valueText)}`
        };
    }
    return (
        <div>
            <div className='card-header' style={{background:'#337AB7'}}>
                <span style={{color:'white'}}>Байгууллагуудын <span style={{fontWeight: 'bold'}}>{props.title}</span> тоо, ширхэг</span>
                <Link to={props.link(props.id)}>
                    <Button
                        icon='detailslayout'
                        className='card-header-button dark-blue-text'
                        onClick={buttonClick}
                    />

                </Link>
            </div>
            <div className='card-body' style={{padding: '20px'}}>
                {/!*{remainingData*!/}
                {/!*}*!/}

                <PieChart
                    id="pie"
                    type="doughnut"
                    palette="Soft Pastel"
                    dataSource={populationByRegions}
                >
                    <Tooltip
                        enabled={true}
                        customizeTooltip={customizeTooltip}
                    />
                    <Series
                        argumentField="region"
                        valueField='val'
                    >
                        <Label
                            visible={true}
                            format={nFormatter}
                        >
                            <Connector visible={true}/>
                        </Label>
                    </Series>

                    <Legend
                        margin={0}
                        horizontalAlignment="right"
                        verticalAlignment="top"
                    />
                </PieChart>
            </div>

        </div>
    )
}

// const populationByRegions = [{
//     region: 'Asia',
//     val: 4119626293
// }, {
//     region: 'Africa',
//     val: 1012956064
// }, {
//     region: 'Northern America',
//     val: 344124520
// }, {
//     region: 'Latin America and the Caribbean',
//     val: 590946440
// }, {
//     region: 'Europe',
//     val: 727082222
// }, {
//     region: 'Oceania',
//     val: 35104756
// }];






export default Donut1Component;*/
