import React from 'react';
import {DropDownBox} from 'devextreme-react/drop-down-box';
import {SearchEditorOptions, TreeView} from 'devextreme-react/tree-view';

export default class SingleTreeListAgendaQuality extends React.Component {
    constructor(props) {
        super(props);
        this.treeView = null;
        this.treeDataSource = this.props.data.column.lookup.dataSource;
        this.selectedRelations = this.props.data.value;
        this.state = {treeBoxValue: [], value: 'contain',isGridBoxOpened: false};
        this.treeViewItemSelectionChanged = this.treeViewItemSelectionChanged.bind(this);
        this.syncTreeViewSelection = this.syncTreeViewSelection.bind(this);
        this.treeViewRender = this.treeViewRender.bind(this);
        this.onGridBoxOpened = this.onGridBoxOpened.bind(this);
        this.onItemClick = this.onItemClick.bind(this);
    }

    componentDidMount() {
        this.sortDataList();
    }

     sortDataList() {
        this.setState({
            treeBoxValue: this.selectedRelations
        });

         this.treeDataSource.forEach(el => {
            if (el.id === this.selectedRelations) {
                el["selected"] = true
            } else {
                el["selected"] = false
            }

        })
    }
    onItemClick (e){
        // check if node has children
        if (!e.itemData.parent_id) {
            // disable parent click (prevent expand/collapse)
            e.event.preventDefault();
            e.event.stopPropagation();
        } else {
            this.setState({
                isGridBoxOpened: false
            });
        }
    }
    onItemExpanded (e){
        // optional: prevent expansion programmatically
        if (!e.itemData.parent_id) {
            e.cancel = true;
        }
    }
    onGridBoxOpened(e){
        if (e.name === 'opened') {
            this.setState({isGridBoxOpened: e.value});
        }
    }
    render() {
        return (
            <DropDownBox
                opened={this.state.isGridBoxOpened}
                value={this.state.treeBoxValue}
                valueExpr="id"
                displayExpr={'name'}
                placeholder="Сонголт хийх..."
                showClearButton={false}
                dataSource={this.treeDataSource}
                onValueChanged={this.syncTreeViewSelection}
                onOptionChanged={this.onGridBoxOpened}
                contentRender={this.treeViewRender}
                dropDownOptions={{enableBodyScroll: true,resizeEnabled: true,minWidth: 800}}

            />

        );
    }

    treeViewRender() {
        return (
            <React.Fragment>
                <TreeView dataSource={this.treeDataSource}
                          ref={(ref) => {
                              this.treeView = ref;
                          }}
                          dataStructure="plain"
                          keyExpr="id"
                          parentIdExpr="parent_id"
                          selectionMode="single"
                          showCheckBoxesMode="none"
                          selectNodesRecursive={false}
                          displayExpr="name"
                          searchEnabled={false}
                          selectByClick={true}
                          onContentReady={this.syncTreeViewSelection}
                          onItemSelectionChanged={this.treeViewItemSelectionChanged}
                          onItemClick={this.onItemClick}
                          onItemExpanded={this.onItemExpanded}

                    //defaultFocusedRowKey={this.props.data.value}
                >
                    <SearchEditorOptions
                        placeholder="Байгууллага хайх утга энд оруулна уу"
                    />
                </TreeView>
            </React.Fragment>

        );
    }

    syncTreeViewSelection(e) {
        const treeView = (e.component.selectItem && e.component)
            || (this.treeView && this.treeView.instance);

        if (treeView) {
            if (e.value === null) {
                treeView.unselectAll();
            } else {
                const values = e.value || this.state.treeBoxValue;
                treeView.selectItem(values);
            }
        }
        if (e.value !== undefined) {
            this.setState({
                treeBoxValue: e.value
            });
        }
        this.props.data.setValue(this.state.treeBoxValue);

    }

    treeViewItemSelectionChanged(e) {
        this.setState({
            treeBoxValue: e.component.getSelectedNodeKeys(),
        });
    }
}
