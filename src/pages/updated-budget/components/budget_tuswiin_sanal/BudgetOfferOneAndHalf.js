import React, {useState, useEffect, useContext} from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import DataGrid, {Column, Paging, Summary, TotalItem} from "devextreme-react/data-grid";
import {numberWithCommas} from "../../../../util";
import _ from "lodash";
import {UserContext} from "../../../../hooks/UserContext";

const BudgetOfferOneAndHalf = (props) => {
    const [mainData, setMainData] = useState([]);
    const [sumOf, setSumOf] = useState(0);
    const {user} = useContext(UserContext);

    const loadMainData = async () => {
        try {
            let r = await BudgetService.getBudgetOfferOneAndHalfData(props.year, props.chosenOrganization,props.status);
            let a = _.sumBy(r, 'prev_year_amt');
            let b = _.sumBy(r, 'budget_project_amt');
            setSumOf(b-a);
            setMainData(r);
        } catch (e) {
            console.log('error  getBudgetOfferOneAndHalfData', e);
           // notify(e.message, 'error', 2000);
        }
    }

    useEffect(() => {
        if (props.chosenOrganization){
            loadMainData();

        }
    }, [props.year, props.chosenOrganization,props.status]);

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
    const renderTitleHeader = (data) => {
        return <p style={{ color: "#2E4765", fontWeight: "700", textAlign: "center" }}>{data.column.caption}</p>;
    }

    const renderCell = (data) => {
        return <p style={{ color: "#2E4765"}}>{data.cell.caption}</p>;
    }
    return (
        <div>
            <DataGrid
                rowAlternationEnabled={true}
                style={{ fontFamily: "Segoe UI", fontWeight: 'bold' }}
                dataSource={mainData}
                wordWrapEnabled={true}
                showBorders={true}
                showColumnLines={true}
                showRowLines={true}
                noDataText="Дата байхгүй байна."

            >
                <Paging defaultPageSize={8} enabled={true}/>
                <Column caption="№" allowSorting={false} width={30} headerCellRender={renderTitleHeader} cellTemplate={cellTemp} alignment="center"/>
                <Column minWidth={300} headerCellRender={renderTitleHeader}  dataField={props.chosenOrganization === 'ALL' && user.organization.obt_id === 1 ? 'parent_org_name' : props.chosenOrganization !== 'ALL' ? 'org_name' : 'org_name'} caption="Байгууллага"/>
                <Column caption="Өмнөх жилийн төсөв" alignment={'center'}>
                <Column dataField="prev_prev_amt" headerCellRender={renderTitleHeader} minWidth={80} alignment="center" cellRender={cellFractionColumn} caption={props.year - 2 + ' он ' + props.budgetStatusName2}/>
                <Column dataField="prev_year_amt" headerCellRender={renderTitleHeader}  minWidth={80} alignment="center" cellRender={cellFractionColumn} caption={props.year - 1 + ' он ' + props.budgetStatusName}/>
                <Column caption={'Өөрчлөлт /%/'} minWidth={80} headerCellRender={renderTitleHeader} alignment="center" cellRender={customizedTwo} allowSorting={false}/>
                </Column>
                <Column caption={props.year + ' оны төсвийн төсөл'} alignment={'center'}>
                <Column dataField="hyazgaar_amt" minWidth={90} headerCellRender={renderTitleHeader} cellRender={cellFractionColumn} caption="Батлагдсан хязгаар"/>
                <Column cellRender={customizedOne} minWidth={90}  headerCellRender={renderTitleHeader} alignment="right" caption="Нэмэх төсөв" allowSorting={false}/>
                <Column dataField="budget_project_amt" headerCellRender={renderTitleHeader} minWidth={90} cellRender={cellFractionColumn} caption="Төсвийн төсөл" defaultSortOrder="desc"/><Column caption={'Өөрчлөлт /%/'} headerCellRender={renderTitleHeader} alignment="center" cellRender={customizedThree} allowSorting={false}/>
                </Column>
                <Summary>
                    <TotalItem
                        column="prev_prev_amt"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(data.value / 1000000)}`}}
                    />
                    <TotalItem
                        column="prev_year_amt"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(data.value / 1000000)}`}}
                    />
                    <TotalItem
                        column="Нэмэх төсөв"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(sumOf / 1000000)}`}}
                    />
                    <TotalItem
                        column="hyazgaar_amt"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(data.value / 1000000)}`}}
                    />
                    <TotalItem
                        column="budget_project_amt"
                        summaryType="sum"
                        customizeText={(data) => {return `${numberWithCommas(data.value / 1000000)}`}}
                    />
                </Summary>
            </DataGrid>
        </div>
    )
}

export default BudgetOfferOneAndHalf
