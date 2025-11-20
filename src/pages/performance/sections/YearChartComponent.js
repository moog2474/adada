import React from 'react';
import { Chart, Series } from 'devextreme-react/chart';


function YearChartComponent(props) {

    return (
        <div style={{display: 'flex', flexDirection: "column", alignItems:'center'}}>
            <Chart id="chart" dataSource={props.data} style={{ width: '100%', height: 200 }}>
                <Series
                    valueField="oranges"
                    argumentField="day"
                    name="Гүйцэтгэл"
                    type="bar"
                    color="#1C4E80"
                />
            </Chart>
        </div>
    )
}

export default YearChartComponent;

