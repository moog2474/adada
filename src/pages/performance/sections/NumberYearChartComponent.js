import React from 'react';
import { Chart, Series } from 'devextreme-react/chart';


function NumberYearChartComponent(props) {

    return (
        <div style={{backgroundColor: 'white', display: 'flex', flexDirection: "column", alignItems:'center'}}>
            <Chart id="chart" dataSource={props.data} style={{ width: '100%', height: 200 }}>
                <Series
                    valueField="oranges"
                    argumentField="day"
                    name="Гүйцэтгэл"
                    type="bar"
                    color="#0091D5"
                />
            </Chart>
        </div>
    )
}

export default NumberYearChartComponent;
