import React from 'react';
import PropTypes from 'prop-types';

import PieChart, {
    Series,
    Label,
    Connector,
    Size,
    Export
} from 'devextreme-react/pie-chart';



function PieChartComponent({ data }) {

    const customizeText = (arg) => {
        return `${arg.argumentText} (${arg.percentText})`;
    }

    return (
        <div style={{ display: 'flex', flexDirection: "column", alignItems:'center'}}>
            <PieChart
                id="pie"
                dataSource={data}
                palette={['#1C4E80', '#0091D5', '#EA6A47', '#A5D8DD']}
                style={{width: '100%', height: 200}}
            >
                <Series
                    argumentField="country"
                    valueField="medals"
                >
                    <Label
                        visible={true}
                        customizeText = {customizeText}
                    >
                        <Connector visible={true} width={1} />
                    </Label>
                </Series>

                {/*<Size height = {200}/>*/}
            </PieChart>
        </div>
    )
}

PieChartComponent.propTypes = {
    data: PropTypes.array.isRequired
}

export default PieChartComponent;
