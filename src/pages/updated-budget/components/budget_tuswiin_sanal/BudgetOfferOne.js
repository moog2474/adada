import React, { useState, useEffect, useContext } from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import DataGrid, { Column, Paging, Summary, TotalItem } from "devextreme-react/data-grid";
import { numberWithCommas } from "../../../../util";
import _ from "lodash";
import { UserContext } from "../../../../hooks/UserContext";

const BudgetOfferOne = (props) => {
    const [mainData, setMainData] = useState([]);
    const [sumOf, setSumOf] = useState(0);
    const { user } = useContext(UserContext);

    useEffect(() => {
        loadMainData();
    }, [props.year, props.chosenOrganization, props.status]);

    const loadMainData = async () => {
        try {
            let r = await BudgetService.getBudgetOfferOneData(props.year, props.chosenOrganization, props.status);
            // console.log('rrrrrrrrrr', r);
            let a = _.sumBy(r, 'prev_year_amt');
            let b = _.sumBy(r, 'budget_project_amt');
            setSumOf(b - a);
            setMainData(r);
        } catch (e) {
            console.log('error  getBudgetOfferOneData', e);
            //notify(e.message, 'error', 2000);
        }
    }

    const cellFractionColumn = (e) => {
        return `${numberWithCommas(e.value / 1000000)}`
    }

    const customizedOne = (e) => {
        return numberWithCommas((e.data.budget_project_amt - e.data.prev_year_amt) / 1000000);
    }

    const customizedTwo = (e) => {
        return <span style={{ color: e.data.prev_prev_amt === 0 ? '#3DAA75' : e.data.prev_year_amt / e.data.prev_prev_amt < 1 ? '#3DAA75' : '#f66160' }}>{e.data.prev_prev_amt ? (e.data.prev_year_amt * 100 / e.data.prev_prev_amt).toFixed(2) : '0.00'}</span>;
    }

    const customizedThree = (e) => {
        return <span style={{ color: e.data.prev_year_amt === 0 ? '#3DAA75' : e.data.budget_project_amt / e.data.prev_year_amt < 1 ? '#3DAA75' : '#f66160' }}>{e.data.prev_year_amt ? (e.data.budget_project_amt * 100 / e.data.prev_year_amt).toFixed(2) : '0.00'}</span>;
    }

    const cellTemp = (cellElement, cellInfo) => {
        return cellElement.append(cellInfo.row.loadIndex + 1);
    }

    return (
        <div>
            <DataGrid
                dataSource={mainData}
                rowAlternationEnabled={true}
                noDataText='Дата байхгүй байна.'
                wordWrapEnabled={true}
                showBorders={true}
                showColumnLines={true}
                showRowLines={true}
                loadPanel={{enabled: true}}
            >
                <Paging enabled={true} defaultPageSize={8} />
                <Column caption="№" allowSorting={false} width={40} cellTemplate={cellTemp} alignment="center" />
                <Column minWidth={300} dataField={props.chosenOrganization === 'ALL' && user.organization.obt_id === 1 ? 'parent_org_name' : props.chosenOrganization !== 'ALL' ? 'org_name' : 'org_name'} caption="Байгууллага" />

                <Column caption={props.year - 3}>
                    <Column caption="Батлагдсан төсөв" dataField="" />
                    <Column caption="Гүйцэтгэл" dataField="" />
                </Column>
                <Column caption={props.year - 2}>
                    <Column caption="Батлагдсан төсөв" dataField="prev_prev_amt" cellRender={cellFractionColumn} />
                    <Column caption="Гүйцэтгэл" dataField="" />
                </Column>
                <Column caption={props.year - 1}>
                    <Column caption="Батлагдсан төсөв" dataField="prev_year_amt" cellRender={cellFractionColumn} />
                    <Column caption="Гүйцэтгэл" dataField="" />
                    <Column caption="Өөрчлөлт /%/" dataField="" />
                </Column>
                <Column caption={props.year + 'оны төсвийн төсөл'}>
                    <Column dataField="hyazgaar_amt" minWidth={90} cellRender={cellFractionColumn} caption="Батлагдсан хязгаар" />
                    <Column cellRender={customizedOne} alignment="right" minWidth={80} caption="Нэмэх төсөв" allowSorting={false} />
                    <Column dataField="budget_project_amt" minWidth={80} cellRender={cellFractionColumn} caption="Төсвийн төсөл" defaultSortOrder="desc" />
                    <Column caption="ТШЗ"/>
                    <Column caption="ТТЗ"/>
                    <Column caption="ТЕЗ"/>
                    <Column caption={'Өөрчлөлт /%/'} alignment="center" cellRender={customizedThree} allowSorting={false} />
                    
                </Column>


                    {/* <Column caption={'Өөрчлөлт /%/'} alignment="center" cellRender={customizedTwo} allowSorting={false} /> */}
                
                <Summary>
                    <TotalItem
                        column="prev_prev_amt"
                        summaryType="sum"
                        customizeText={(data) => { return `${numberWithCommas(data.value / 1000000)}` }}
                    />
                    <TotalItem
                        column="prev_year_amt"
                        summaryType="sum"
                        customizeText={(data) => { return `${numberWithCommas(data.value / 1000000)}` }}
                    />
                    <TotalItem
                        column="Нэмэх төсөв"
                        summaryType="sum"
                        customizeText={(data) => { return `${numberWithCommas(sumOf / 1000000)}` }}
                    />
                    <TotalItem
                        column="hyazgaar_amt"
                        summaryType="sum"
                        customizeText={(data) => { return `${numberWithCommas(data.value / 1000000)}` }}
                    />
                    <TotalItem
                        column="budget_project_amt"
                        summaryType="sum"
                        customizeText={(data) => { return `${numberWithCommas(data.value / 1000000)}` }}
                    />
                </Summary>
            </DataGrid>
        </div>
    )
}

export default BudgetOfferOne;