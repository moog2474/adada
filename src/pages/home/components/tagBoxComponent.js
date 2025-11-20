import React from 'react';
import TagBox from 'devextreme-react/tag-box';
import { Autocomplete } from 'devextreme-react/autocomplete';
import { SelectBox } from 'devextreme-react/select-box';

export default class TagBoxComponent extends React.Component {
    constructor(props) {
        super(props);
        this.onValueChanged = this.onValueChanged.bind(this);
        this.onSelectionChanged = this.onSelectionChanged.bind(this);
    }

    onValueChanged(e) {
        this.props.data.setValue(e.value);
    }

    onSelectionChanged() {
        this.props.data.component.updateDimensions();
    }

    render() {
        // return <Autocomplete
        //     dataSource={this.props.data.column.lookup.dataSource}
        //     defaultValue={this.props.data.value}
        //     valueExpr="id"
        //     displayExpr="name"
        //     showSelectionControls={true}
        //     maxDisplayedTags={1}
        //     showMultiTagOnly={false}
        //     applyValueMode="useButtons"
        //     searchEnabled={true}
        //     onValueChanged={this.onValueChanged}
        //     onSelectionChanged={this.onSelectionChanged} />;
        return <SelectBox
                  dataSource={this.props.data.column.lookup.dataSource}
                  defaultValue={this.props.data.value}
                  valueExpr="id"
                  displayExpr="name"
                  searchEnabled={true}
                  onValueChanged={this.onValueChanged}
                  onSelectionChanged={this.onSelectionChanged}
                  searchMode="contains"
                  searchExpr="name"
                />
    }
}
