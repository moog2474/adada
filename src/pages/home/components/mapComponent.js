import React from 'react';
import VectorMap, {
    Layer,
    Tooltip,
    Border,
    Font,
    Label
} from 'devextreme-react/vector-map';

import {AIMAG_DS} from "../../../shared/constants";
// import * as mapsData from 'devextreme/dist/js/vectormap-data/world.js';

const bounds = [86, 53, 121, 41];

export default function MapComponent({ onClick }) {

    const mapClick = ({ target }) => {
        if (target && target.index) {
            const code = AIMAG_DS.features[target.index].properties.code;
            if (onClick && code) {
                onClick({target, code});
            }
        }
    }

    /*function customizeLayerSoum(elements) {
        elements.forEach((element) => {
            const attrs = element.attribute();
            if (attrs) {
                element.applySettings({
                    color: '#337ab7',
                    hoveredColor: '#fff',
                    selectedColor: '#fff'
                });
            }
        })
    }*/
    function customizeLayerProvince(elements) {
        elements.forEach((element) => {
            const attrs = element.attribute();
            if (attrs) {
                element.applySettings({
                    color: '#337ab7',
                    hoveredColor: '#fff',
                    selectedColor: '#fff'
                });
            }
        })
    }
    function customizeTooltip(arg) {
        const name = arg.attribute('name');

        // const country = countries['name'];
        const country = {totalArea: 4455666}
        if (country) {
            return {
                text: `${name}: ${country.totalArea}M km&#178`,
                color: country.color,
            };
        }
    }
    const colorGroups = [0, 0.5, 0.8, 1, 2, 3, 100];
    return (
        <VectorMap
            style={{width: '100%', height: "100%"}}
            id="vector-map"
            palette="Violet"
            bounds={bounds}
            background={{borderColor: '#ffffff'}}
            onClick={mapClick}
        >
           
            <Layer
                dataSource={AIMAG_DS}
                palette="Violet"
                opacity={1}
                colorGroups={colorGroups}
                colorGroupingField="area_m2"
                customize={customizeLayerProvince}
            >
                <Label
                    enabled={true}
                    dataField={"name"}
                />
            </Layer>
           
            <Tooltip enabled={true}
                     customizeTooltip={customizeTooltip}
            >
                <Border visible={true}/>
                <Font color='#337ab7'/>
            </Tooltip>
        </VectorMap>
    );
}

