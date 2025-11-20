import React, {useState, useEffect,useContext} from "react";
import BudgetService from "../../../../services/api/budget";
import DataGrid, {Column, Summary, TotalItem} from "devextreme-react/data-grid";
import _ from "lodash";
import {numberWithCommas} from "../../../../util";
import ScrollView from "devextreme-react/scroll-view";
import {UserContext} from "../../../../hooks/UserContext";

const BudgetOfferVacancy = (props) => {
    //const [chartData, setChartData] = useState([]);
    const [mainData, setMainData] = useState([]);
    const [sumOf, setSumOf] = useState(0);
    const [sumOfhyz, setSumOfhyz] = useState(0);
    const {user} = useContext(UserContext);
    const loadMainData = async () => {
        try {
            let result = await BudgetService.getBudgetOfferPensionOrVacancyChart(props.year, props.chosenOrganization,props.status);
            //let a = _.sumBy(result, 'prev_year_amt');
            //let b = _.sumBy(result, 'budget_project_amt');
            let c = _.sumBy(result, 'budget_hyaz_amt');
            setSumOfhyz(c);
            //console.log('result', result);
            setMainData(result);

            /*setChartData([
                {name: '2021', amount: result[0].prev_prev_amt * 1 ,deff: result[0].prev_prev_amt * 1},
                {name: '2022', amount: result[0].prev_year_amt * 1,      deff:  result[0].prev_year_amt * 1 + result[0].prev_year_amt*1 - result[0].prev_prev_amt*1 },
                {name: '2023', amount: result[0].budget_project_amt * 1, deff:  result[0].budget_project_amt * 1 + result[0].budget_project_amt*1 - result[0].prev_year_amt*1 },
            ])*/
        } catch (e) {
            console.log('error  ', e);
            /*  notify(e.message, 'error', 2000);*/
        }
    }
    const customizeTooltip = (arg) => {
        let textD = ''
        if (arg.seriesName === 'Өсөлт') {
            textD =  arg.point.data.deff === undefined ? 'Өсөлт: Тооцох боломжгүй' : 'Өсөлт: ' + (arg.point.data.deff - arg.point.data.amount)
        }else
        {
            textD = `${numberWithCommas(arg.value)}`
        }

        return {
            text: textD
        }
    }
    const pointClickFilterHandler = (e) => {
        if (e.target.series.name === 'Өсөлт') return;
        let obj = {
            monthField: e.target.argument,
            valueField: e.target.series.name
        }
        props.callFunc(obj);
    }
    const customizeValueAxisLabel = (e) => {
        return `${e.value }`
    }

    const customizedOne = (e) => {
        let count =e.data.budget_project_amt - e.data.prev_year_amt;
        return <span style={
            {color : count === 0 ? '#3DAA75': (count > 0 ? '#3DAA75' : 'red')}}>
            {e.data.budget_project_amt - e.data.prev_year_amt} </span>;
    }

    const customizedTwo = (e) => {
        let count =  e.data.prev_year_amt - e.data.prev_prev_amt;
        return <span style={
            { color: e.data.prev_prev_amt === 0 ? '#3DAA75' : (count === 0 ? '#3DAA75' : (count > 1 ? '#3DAA75' : 'red') )}}>{ e.data.prev_prev_amt ? count : '0'}</span>;
    }

    useEffect(() => {
        loadMainData();

    }, [props.year,props.chosenOrganization,props.budgetStatusName,props.budgetStatusName2,props.status])

    return (
        <div className="budgetoffervacancy">
            <ScrollView width='100%' height='100%'>
                <DataGrid
                    rowAlternationEnabled={true}
                    style={{ fontFamily: "Segoe UI", fontWeight: 'bold'}}
                    dataSource={mainData}
                    height={props.innerWidth>1440? 570 : "100%"}
                    wordWrapEnabled={true}
                    columnAutoWidth={true}
                    showBorders={true}
                    showColumnLines={true}
                    showRowLines={true}
                >
                    {/* <Paging enabled={props.innerWidth>1440 ? false: true} pageSize={8}/> */}
                    <Column dataField={props.chosenOrganization === 'ALL' && user.organization.obt_id === 1 ? 'parent_org_name' : props.chosenOrganization !== 'ALL' ? 'org_name' : 'org_name'} caption="Үзүүлэлт" minWidth={110}/>
                    <Column caption="Өмнөх жилийн төсөв" alignment={'center'}>
                        <Column dataField="prev_prev_amt" format={"#,##0"} minWidth={50} caption={props.year - 2 + ' он ' + props.budgetStatusName2}/>
                        <Column dataField="prev_year_amt" format={"#,##0"} minWidth={60} caption={props.year - 1 + ' он ' + props.budgetStatusName}/>
                        <Column caption={'Өөрчлөлт'} minWidth={50} alignment="right" cellRender={customizedTwo} allowSorting={false}/>
                    </Column>
                    <Column caption={props.year + ' оны төсвийн төсөл'} alignment={'center'}>
                        <Column dataField="budget_hyaz_amt" format={"#,##0"} caption="Батлагдсан хязгаар"/>
                        <Column cellRender={customizedOne} format={"#,##0"} minWidth={60} alignment="right" caption="Нэмэх орон тоо" allowSorting={false}/>
                        <Column dataField="budget_project_amt" format={"#,##0"} caption="Төсвийн санал" defaultSortOrder="desc"/>
                    </Column>
                    <Summary>
                        <TotalItem
                            column="prev_prev_amt"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(data.value)}`}}
                        />
                        <TotalItem
                            column="prev_year_amt"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(data.value )}`}}
                        />
                        <TotalItem
                            column="Нэмэх төсөв"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(sumOf)}`}}
                        />
                        <TotalItem
                            column="Нэмэх орон тоо"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(sumOf)}`}}
                        />
                        {/*<TotalItem
                        column="Өөрчлөлт"
                        summaryType="sum"
                        format={"#,##0"}
                        customizeText={(data) => {return `${numberWithCommas(sumOf)}`}}
                    />*/}
                        <TotalItem
                            column="budget_hyaz_amt"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(   data.value)}`}}
                        />
                        <TotalItem
                            column="budget_project_amt"
                            summaryType="sum"
                            format={"#,##0"}
                            customizeText={(data) => {return `${numberWithCommas(   data.value)}`}}
                        />
                    </Summary>
                </DataGrid>
            </ScrollView>
            {/*   <Chart
                dataSource={chartData}
                onPointClick={pointClickFilterHandler}
            >
                <CommonSeriesSettings
                    argumentField="name"
                    type="bar"
                >
                    <Label visible={true} position="inside" customizeText={(e) => {if (e.seriesName === 'Он') return numberWithCommas(e.value)}}/>
                </CommonSeriesSettings>
                <ValueAxis>
                    <Label customizeText={customizeValueAxisLabel}/>
                </ValueAxis>
                <Series valueField="amount" name='Он'/>
                <Series valueField="deff" name="Өсөлт" color="red" type="spline" dashStyle="dash"/>
                <Legend visible={true} verticalAlignment="bottom" horizontalAlignment="center" font={{ family: "'Montserrat', sans-serif" }}/>
                <Tooltip zIndex={100000} enabled={true} customizeTooltip={customizeTooltip} font={{ family: "'Montserrat', sans-serif" }} location="edge"/>
            </Chart>*/}

        </div>
    )
}

export default BudgetOfferVacancy;