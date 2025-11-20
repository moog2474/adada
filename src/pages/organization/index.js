import React, {Component} from "react";
import VectorMap, {Layer, Tooltip, Border, Font} from 'devextreme-react/vector-map';
import * as mapsData from 'devextreme/dist/js/vectormap-data/world.js';
import { countries } from './data.js';
import organization from "../../services/api/organization";
const bounds = [-180, 85, 180, -60];
class Organization extends  Component {
    constructor() {
        super();
        this.state = {
            loadingVisible : false,
        }
    }
    organizationStart  = async () =>  {
        await this.setState({loadingVisible : true})
        // console.log(this.state.loadingVisible);
    }
    render() {
        return (
            <>
              <div className="col - 9">
                <div className="card">
                    <div className="card-header">
                        <span>Газрын зураг</span>
                    </div>
                    <div className="card-body">
                        <VectorMap
                            id = "vector-map"
                            bounds={bounds}
                            onClick = {clickHandler}
                        >
                            <Layer
                                dataSource = {mapsData.world}
                                customize={customizeLayer}
                            />
                            <Tooltip
                                enabled = {true}
                                customizeTooltip = {customizeTooltip}
                            >
                                <Border visible = {true}/>
                                <Font color = "fff"/>
                            </Tooltip>
                        </VectorMap>
                    </div>
                </div>
              </div>
              <div onClick={this.organizationStart}>
                    setTrue
              </div>
            </>
        )
    }
}
export default Organization;

function customizeLayer(elements) {
    elements.forEach((element) => {
        const country = countries[element.attribute('name')];
        if (country) {
            element.applySettings({
                color: country.color,
                hoveredColor: '#e0e000',
                selectedColor: '#008f00'
            });
        }
    });
}

function customizeTooltip(arg) {
    const name = arg.attribute('name');
    const country = countries[name];
    if (country) {
        return {
            text: `${name}: ${country.totalArea}M km&#178`,
            color: country.color
        };
    }
}
function clickHandler({ target }) {
    if (target && countries[target.attribute('name')]) {
        target.selected(!target.selected());
    }
    // console.log(target);
}
