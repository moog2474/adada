import React, {useState, useEffect, useRef} from "react";
import BudgetService from "../../../../services/api/budget";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import {numberWithCommas} from "../../../../util";
import notify from "devextreme/ui/notify";
import {PivotGrid} from "devextreme-react";
import {Export} from "devextreme-react/pivot-grid";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import EmptyData from "../../../budget/components/empty";

const OnlyOrlogoPivotGird = (props) => {
    const [pivotSource, setPivotSource] = useState([]);
    const [data, setData]= useState()
    let _pivotRef = useRef(null);
    const [loader, setLoader] = useState(false);

    const loadPivotData = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.getOrlogoPivotData(props.year, props.chosenValue, props.type);
            setData(r)
            const dataSource = new PivotGridDataSource({
                fields: [{
                    caption: 'econ_1',
                    dataField: 'econ_category_name_1',
                    width: 500,
                    area: 'row',
                    expanded: true,
                    sortBy:'displayText',
                    sortOrder: 'asc'
                }, {
                    caption: 'econ_2',
                    dataField: 'econ_category_name_2',
                    area: 'row',
                    expanded: true,
                    width: 500,
                    sortBy:'displayText',
                    sortOrder: 'asc'
                }, {
                    caption: 'econ_3',
                    dataField: 'econ_category_name_3',
                    area: 'row',
                    width: 500,
                    sortBy:'displayText',
                    sortOrder: 'asc'
                }, {
                    caption: 'econ_4',
                    dataField: 'econ_category_name_4',
                    area: 'row',
                    width: 500,
                    sortBy:'displayText',
                    sortOrder: 'asc'
                }, {
                    caption: 'econ_6',
                    dataField: 'econ_category_name',
                    width: 500,
                    area: 'row',
                    sortBy:'displayText',
                    sortOrder: 'asc'
                },{
                    caption: 'Төсөв',
                    dataField: 'amount',
                    dataType: 'number',
                    summaryType: 'sum',
                    customizeText: function (e) {
                        return `${numberWithCommas(e.value / 1000000)} ₮`
                    },
                    area: 'data',
                }, {
                    caption: 'Эзлэх %',
                    dataField: 'amount',
                    dataType: 'number',
                    width: 30,
                    summaryType: 'sum',
                    summaryDisplayMode: 'percentOfColumnGrandTotal',
                    area: 'data',
                }],
                store: r
            });
            // console.log("datasource is", r)
            setPivotSource(dataSource);
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadPivotData();
    }, [props.year, props.chosenValue])

    return (
        <div id="pivotLoader">
            <LoadPanelComponent position={{of: '#pivotLoader'}} visible={loader} />
            {data && data.length > 0 ? (
            <PivotGrid
                ref={_pivotRef}
                style={{ fontFamily: "'Montserrat', sans-serif" }}
                dataSource={pivotSource}
                allowSorting={true}
                texts={{ grandTotal: 'Нийт /сая ₮/' }}
                rowHeaderLayout={'tree'}
            >
                <Export enabled={true}/>
            </PivotGrid>
            ):
            <div style={{display: "flex", justifyContent: "center", alignItems: "center", family: "'Montserrat', sans-serif" }}>
                <EmptyData/>
            </div>
            }
        </div>
    )
}

export default OnlyOrlogoPivotGird;
