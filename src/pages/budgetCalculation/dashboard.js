import React, { useEffect, useState, useRef, useContext }from "react";
import {Chart, CommonSeriesSettings, Export, Format, Label, Legend, Series} from "devextreme-react/chart";
import {SelectBox} from "devextreme-react/select-box";
import budgetCalculationService from "../../services/api/budgetCalculation";
import dynamicTableService from "../../services/api/dynamicTable";
import TableWithPagination from "./TableWithPagination";

import PivotGridDataSource from 'devextreme/ui/pivot_grid/data_source';
import PivotGrid, { FieldChooser } from 'devextreme-react/pivot-grid';
import orgPositionServices from "../../services/api/orgPosition";
import {UserContext} from "../../hooks/UserContext";

const Dashboard = (props) => {
    const { user } = useContext(UserContext);
    const chartYearRef = useRef(null);
    const chartMonthRef = useRef(null);
    const pivotGridRef = useRef(null);
    const [selectedEcon, setSelectedEcon] = useState(4);
    const [staticDataList, setStaticData] = useState([]);
    const [staticLoading, setStaticLoading] = useState(false);
    const [customColumns, setCustomColumns] = useState(['tariff_type.name', 'unit_measure_obj.name', 'amount']);
    const [econCategoryList, setEconCategoryList] = useState([]);
    const [organizationList, setOrganizationList] = useState([]);
    const [selectOrg, setSelectOrg] = useState((user.organization.obt_id === 2 && user.organization.parent_id !== user.organization.parent_org_id) ? user.organization.parent_id : user.organization.id);
    const [monthData, setMonthData] = useState([]);
    const [yearData, setYearData] = useState([]);
    const [subOrgData, setSubOrgData] = useState([]);
    const [maxExpenseOrg, setMaxExpenseOrg] = useState({});
    const [minExpenseOrg, setMinExpenseOrg] = useState({});
    const [selectYear, setSelectYear] = useState(new Date().getFullYear());
    const [maxAgenda, setMaxAgenda] = useState({});
    const [minAgenda, setMinAgenda] = useState({});
    const [maxEvent, setMaxEvent] = useState({});
    const [minEvent, setMinEvent] = useState({});
    const [maxDynamicTable, setMaxDynamicTable] = useState({});
    const [minDynamicTable, setMinDynamicTable] = useState({});

    const obt_id = user.organization?.obt_id;
    const yearList = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear()+1) - i).map(v => { return { year: v, value: v-1 } });

    useEffect(() => {
        console.log('useeffect user', user.organization?.obt_id, obt_id)
    }, [user])

    const selectStaticValue = (e) => {
        setSelectedEcon(e.value);
    }

    const getEconCategoryList = async () => {
        return await budgetCalculationService.getEconCategoryList();
    }

    const getStaticList = async (econId) => {
        return await dynamicTableService.getRefTariffInfo(econId, selectOrg);
    }

    const getOrganizationList = async () => {
        return await orgPositionServices.getOrganizationList(1, 2025);
    }

    const dataSource = new PivotGridDataSource({
        fields: [
            {
                caption: 'econ_category_name_1',
                width: 120,
                dataField: 'econ_category_name_1',
                area: 'row',
                sortBySummaryField: 'Total',
            },
            {
                caption: 'econ_category_name_2',
                dataField: 'econ_category_name_2',
                width: 150,
                area: 'row',
            },
            {
                caption: 'econ_category_name_3',
                dataField: 'econ_category_name_3',
                width: 150,
                area: 'row',
            },
            {
                caption: 'econ_category_name_4',
                dataField: 'econ_category_name_4',
                width: 150,
                area: 'row',
            },
            {
                caption: 'econ_category_name',
                dataField: 'econ_category_name',
                width: 150,
                area: 'row',
            },
            {
                dataField: 'budget_year',
                dataType: 'budget_year',
                area: 'column',
            },
            {
                groupName: 'month',
                groupInterval: 'month',
                visible: false,
            },
            {
                caption: 'Total',
                dataField: 'value',
                dataType: 'number',
                summaryType: 'sum',
                format: '#,##0.00',
                area: 'data',
            },
        ],
        store: econCategoryList,
    });

    const callService = async (orgId, year) => {
        let dashboardMonthService = budgetCalculationService.getDashboardMonth(orgId, year);
        let dashboardYearService = budgetCalculationService.getDashboardYear(orgId);
        let dashboardEconCategoryService = budgetCalculationService.getEconCategory(orgId, year);
        let dashboardSubOrgService = budgetCalculationService.getDashboardOrg();
        let dashboardStatsService = budgetCalculationService.getDashboardStats(year, orgId);
        let dashboardDynamicTableService = budgetCalculationService.getDashboardDynamicTable(year, orgId);

        return await Promise.all([dashboardMonthService, dashboardYearService, dashboardEconCategoryService, dashboardSubOrgService, dashboardStatsService, dashboardDynamicTableService]);
    }

    useEffect(() => {
        getOrganizationList().then(r => {
            console.log('getOrganizationList', r);
            setOrganizationList(r.data || []);
        }).catch(e => {
            console.log('getOrganizationList error', e);
            setOrganizationList([]);
        });

        // getEconCategoryList().then(r => {
        //     console.log('getEconCategoryList', r.data)
        //     setEconCategoryList(r.data || []);
        // }).catch(e => {
        //     setEconCategoryList([]);
        // })
    }, []);

    useEffect(() => {
        // console.log('useEffect selectOrg', selectOrg);
        callService(selectOrg, selectYear).then(r => {
            let dashboardMonth = [];
            if (r[0].code === 200) {
                let md = r[0].data || [];

                md.map(v => {
                    dashboardMonth.push({
                        month: `${v['budget_month']} сар`,
                        incomeValue: 0,
                        expenseValue: v['amount']*1
                    })
                });

                setMonthData(dashboardMonth);
            } else {
                setMonthData([]);
            }

            if (r[1].code === 200) {
                // console.log('yearData', r[1].data);
                let yd = r[1].data || [];
                let dashboardYear = [];
                yd.map(v => {
                    dashboardYear.push({
                        year: `${v['budget_year']} он`,
                        incomeValue: 0,
                        expenseValue: v['amount']*1
                    });
                });

                setYearData(dashboardYear);
            } else {
                setYearData([]);
            }

            if (r[2].code === 200) {
                setEconCategoryList(r[2].data || []);
            } else {
                setEconCategoryList([]);
            }

            if (r[3].code === 200) {
                let subOrgList = r[3].data || [];
                subOrgList = subOrgList.map(obj => ({...obj, amount: +obj.amount}));
                let tmaxExpenseOrg = subOrgList.reduce((max, current) => {
                    return current.amount > max.amount ? current : max;
                }, subOrgList[0])

                let tminExpenseOrg = subOrgList.reduce((min, current) => {
                    return current.amount < min.amount ? current : min
                }, subOrgList[0])

                // console.log('org list', subOrgList, maxExpenseOrg, minExpenseOrg);
                setMaxExpenseOrg(tmaxExpenseOrg);
                setMinExpenseOrg(tminExpenseOrg);
                setSubOrgData(subOrgList);
            }

            if (r[4].code === 200) {
                let dashboardStats = r[4].data || [];
                let dashboardAgenda = dashboardStats[0] || [];
                let dashboardEvent = dashboardStats[1] || [];

                dashboardAgenda = dashboardAgenda.map(obj => ({...obj, amount: +obj.amount}));
                dashboardEvent = dashboardEvent.map(obj => ({...obj, amount: +obj.amount}));

                let dMaxAgenda = dashboardAgenda.reduce((max, current) => {
                    return current.amount > max.amount ? current : max;
                }, dashboardAgenda[0])
                setMaxAgenda(dMaxAgenda || {});

                let dMinAgenda = dashboardAgenda.reduce((min, current) => {
                    return current.amount < min.amount ? current : min;
                }, dashboardAgenda[0]);
                setMinAgenda(dMinAgenda || {});

                let dMaxEvent = dashboardEvent.reduce((max, current) => {
                    return current.amount > max.amount ? current : max;
                }, dashboardEvent[0]);
                setMaxEvent(dMaxEvent || {});

                let dMinEvent = dashboardEvent.reduce((min, current) => {
                    return current.amount < min.amount ? current : min;
                }, dashboardEvent[0]);
                setMinEvent(dMinEvent || {});
            }

            if (r[5].code === 200) {
                let dashboardDynamicTable = r[5].data || [];

                dashboardDynamicTable = dashboardDynamicTable.map(obj => ({...obj, amount: +obj.amount}));

                let dMaxDT = dashboardDynamicTable.reduce((max, current) => {
                    return current.amount > max.amount ? current : max;
                }, dashboardDynamicTable[0]);
                setMaxDynamicTable(dMaxDT || {})

                let dMinDT = dashboardDynamicTable.reduce((min, current) => {
                    return current.amount < min.amount ? current : min
                }, dashboardDynamicTable[0]);
                setMinDynamicTable(dMinDT || {});
                // console.log('dashboardDynamicTable', dashboardDynamicTable)
            }
            // console.log("callService response", r)
        }).catch(e => {
            console.log("callService error", e)
        })
    }, [selectOrg, selectYear]);

    useEffect(() => {
        // console.log('useEffect selectedEcon', selectedEcon);
        if (selectedEcon) {
            setCustomColumns(['tariff_type.name', 'unit_measure_obj.name', 'amount']);
            setStaticData([]);
            setStaticLoading(true);
            getStaticList(selectedEcon)
                .then(r => {
                    if (r.code === 200) {
                        // console.log("return static data list", r.data);
                        if (r.data.length > 0 && r.data[0].value) {
                            let columns = customColumns;
                            let value = r.data[0].value;
                            Object.keys(value).map(key => {
                                columns.push(`value.${key}`);
                            });
                            // console.log('columns', columns)
                            setCustomColumns(columns);
                        }
                        setStaticData(r.data);
                        setStaticLoading(false)
                    } else {
                        setStaticData([]);
                        setStaticLoading(false)
                    }
                }).catch(e => {
                    setStaticData([]);
                    setStaticLoading(false)
                });
        }
    }, [selectedEcon]);

    useEffect(() => {
        // console.log('useEffect loadAll', props.loadAll);
        if (props.loadAll) {
            chartYearRef.current.instance.showLoadingIndicator();
            chartMonthRef.current.instance.showLoadingIndicator();
        } else {
            chartYearRef.current.instance.hideLoadingIndicator();
            chartMonthRef.current.instance.hideLoadingIndicator();
        }
    }, [props.loadAll]);

  return <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{display: 'flex', flexDirection: 'row', gap: 10}}>
          <SelectBox
              label={'Төсвийн он'}
              labelMode={'floating'}
              placeholder={'сонгох'}
              items={yearList}
              displayExpr={"year"}
              valueExpr={"value"}
              value={selectYear}
              onValueChanged={e => setSelectYear(e.value)}
              width={150}/>
          <SelectBox
              label={'Байгууллага'}
              labelMode={'floating'}
              items={organizationList}
              disabled={organizationList.length === 1}
              placeholder={"сонгох"}
              displayExpr={"organization_name"}
              valueExpr={"id"}
              value={selectOrg}
              onValueChanged={e => setSelectOrg(e.value)}
              width={400}/>
      </div>
      {/*<div style={{flex: 1, flexDirection: 'row', gap: 10}} className={'d-flex responsive-flex'}>*/}
      {/*    <div style={{marginBottom: 10, flex: 1}} className={"col-6"}>*/}
      {/*        <div className={'budgetPanel'}>*/}
      {/*            <div className={'panelTitle'}>*/}
      {/*                <span>Хамгийн их дүнтэй зарлагын маягт</span>*/}
      {/*            </div>*/}
      {/*            <div className={'panelBody'}>*/}
      {/*                <span style={{textAlign: 'center'}}>{maxExpenseOrg.org_name}</span>*/}
      {/*                <span style={{textAlign: 'center', fontSize: 12}}>{(maxExpenseOrg.amount || 0).toLocaleString()}</span>*/}
      {/*            </div>*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*    <div style={{marginBottom: 10, flex: 1}} className={"col-6"}>*/}
      {/*        <div className={'budgetPanel'}>*/}
      {/*            <div className={'panelTitle'}>*/}
      {/*                <span>Хамгийн бага дүнтэй зарлагын маягт</span>*/}
      {/*            </div>*/}
      {/*            <div className={'panelBody'}>*/}
      {/*                <span style={{textAlign: 'center'}}>{minExpenseOrg.org_name}</span>*/}
      {/*                <span style={{textAlign: 'center', fontSize: 12}}>{(minExpenseOrg.amount || 0).toLocaleString()}</span>*/}
      {/*            </div>*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*    <div style={{marginBottom: 10, flex: 1}} className={"col-6"}>*/}
      {/*        <div className={'budgetPanel'}>*/}
      {/*            <div className={'panelTitle'}>*/}
      {/*                <span>Хамгийн их дүнтэй зарлагын маягт</span>*/}
      {/*            </div>*/}
      {/*            <div className={'panelBody'}>*/}
      {/*                <span style={{textAlign: 'center'}}>Говь-Алтай аймгийн мал эмнэлэгийн газар</span>*/}
      {/*                <span style={{textAlign: 'center', fontSize: 12}}>2,000,000</span>*/}
      {/*            </div>*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*</div>*/}
      <div style={{flex: 1, flexDirection: 'row', gap: 10}} className={'d-flex responsive-flex'}>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн их дүнтэй маягт</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{maxDynamicTable.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(maxDynamicTable.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн бага дүнтэй маягт</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{minDynamicTable.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(minDynamicTable.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
      </div>
      <div style={{flex: 1, flexDirection: 'row', gap: 10}} className={'d-flex responsive-flex'}>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн их дүнтэй хөтөлбөр</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{maxAgenda.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(maxAgenda.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн бага дүнтэй хөтөлбөр</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{minAgenda.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(minAgenda.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн их дүнтэй арга, хэмжээ</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{maxEvent.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(maxEvent.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
          <div style={{marginBottom: 10, display: 'flex', flex: 1}} className={'col-6'}>
              <div className={'budgetPanel'}>
                  <div className={'panelTitle'}>
                      <span>Хамгийн бага дүнтэй арга, хэмжээ</span>
                  </div>
                  <div className={'panelBody'}>
                      <span style={{textAlign: 'center'}}>{minEvent.name}</span>
                      <span style={{textAlign: 'center', fontSize: 12}}>{(minEvent.amount || 0).toLocaleString()}</span>
                  </div>
              </div>
          </div>
      </div>
      {/*<div style={{flex: 1, flexDirection: 'row', gap: 10}} className={'d-flex responsive-flex'}>*/}
      {/*    <div style={{marginBottom: 10, flex: 1}} className={'col-6'}>*/}
      {/*        <div className={'budgetPanel'}>*/}
      {/*            <div className={'panelTitle'}>*/}
      {/*                <span>Хамгийн их дүнтэй зарлагын маягт</span>*/}
      {/*            </div>*/}
      {/*            <div className={'panelBody'}>*/}
      {/*                <span style={{textAlign: 'center'}}>eza ner</span>*/}
      {/*                <span style={{textAlign: 'center', fontSize: 12}}>12,000</span>*/}
      {/*            </div>*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*</div>*/}
      {/*<div>*/}
      {/*    <span style={{fontWeight: 500}}>1. Тооцоолол</span>*/}
      {/*</div>*/}

      {/*<div style={{flex: 1, flexDirection: 'row'}} className={'d-flex responsive-flex'}>*/}
      {/*    <div style={{marginBottom: 10, flex: 1}} className={"col-6"}>*/}
      {/*        <div className={"card"}>*/}
      {/*            <div className={"card-header"}>*/}
      {/*                <div style={{flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row'}}>*/}
      {/*                    <span style={{fontWeight: 700}}>Төсвийн тооцоолол татсан жил салбар байгууллагаар /сая ₮/</span>*/}
      {/*                </div>*/}
      {/*            </div>*/}
      {/*            <div className={"card-body"}>*/}

      {/*            </div>*/}
      {/*        </div>*/}
      {/*    </div>*/}
      {/*</div>*/}
      <div style={{ flex: 1, flexDirection: "row" }} className="d-flex responsive-flex">
          <div style={{ "marginBottom": 10, flex: 1 }} className="col-6 responsive-col">
              <div className={"card"}>
                  <div className={"card-header"}>
                      <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                          <span style={{fontWeight: 700}}>1.Төсвийн тооцоолол татсан жилээр /сая ₮/</span>
                      </div>
                  </div>
                  <div className={"card-body"}>
                      <Chart
                          ref={chartYearRef}
                          id="chart"
                          dataSource={yearData}
                          loadingIndicator={{
                              enabled: true,
                              text: 'Түр хүлээнэ үү...',
                              backgroundColor: 'rgba(0,0,0,0.5)'
                          }}
                      >
                          <CommonSeriesSettings
                              argumentField="year"
                              type="bar"
                              hoverMode="allArgumentPoints"
                              selectionMode="allArgumentPoints"
                          >
                              <Label visible={true}>
                                  <Format
                                      type="fixedPoint"
                                      precision={2}
                                  />
                              </Label>
                          </CommonSeriesSettings>
                          <Series
                              argumentField="year"
                              valueField="incomeValue"
                              color={'#34B771'}
                              name="Орлого"
                          />
                          <Series
                              valueField="expenseValue"
                              color={'#F93A3A'}
                              name="Зарлага"
                          />
                          <Legend
                              verticalAlignment="bottom"
                              horizontalAlignment="center"
                          ></Legend>
                          <Export enabled={true} />
                      </Chart>
                  </div>
              </div>
          </div>
          <div style={{ "marginBottom": 10, flex: 1 }} className="col-6 responsive-col">
              <div className={"card"}>
                  <div className={"card-header"}>
                      <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', flexDirection: 'row' }}>
                          <span style={{fontWeight: 700}}>1.Төсвийн тооцоолол татсан сараар /сая ₮/</span>
                      </div>
                  </div>
                  <div className={"card-body"}>
                      <Chart
                          ref={chartMonthRef}
                          id="chart"
                          dataSource={monthData}
                          loadingIndicator={{
                              enabled: true,
                              text: 'Түр хүлээнэ үү...',
                              backgroundColor: 'rgba(0,0,0,0.5)'
                          }}
                      >
                          <CommonSeriesSettings
                              argumentField="month"
                              type="bar"
                              hoverMode="allArgumentPoints"
                              selectionMode="allArgumentPoints"
                              overlappingBehavior={"none"}
                          >
                              <Label
                                  visible={true}
                              >
                                  <Format
                                      type="fixedPoint"
                                      precision={2}
                                  />
                              </Label>
                          </CommonSeriesSettings>
                          <Series
                              argumentField="month"
                              valueField="incomeValue"
                              color={'#34B771'}
                              name="Орлого"
                          />
                          <Series
                              valueField="expenseValue"
                              color={'#F93A3A'}
                              name="Зарлага"
                          />
                          <Legend
                              verticalAlignment="bottom"
                              horizontalAlignment="center"
                          ></Legend>
                          <Export enabled={true} />
                      </Chart>
                  </div>
              </div>
          </div>
      </div>
      <div style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
          <span style={{fontWeight: 500}}>2. Тогтмол утгаар</span>
          <SelectBox
              width={300}
              items={props.budgetCalculationTable}
              valueExpr={"econ_category_id"}
              value={selectedEcon}
              onValueChanged={selectStaticValue}
              displayExpr={"econ_category_name"}
              placeholder={"Тогтмол утга сонгох"}
          />
      </div>
      <div style={{ flex: 1, flexDirection: "row" }} className="d-flex responsive-flex">
          <TableWithPagination data={staticDataList} customColumns={customColumns} loading={staticLoading}/>
      </div>
      <div style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
          <span style={{fontWeight: 500}}>3. Эдийн засгийн ангиллаар /сая ₮/</span>
          <span style={{fontSize: 11, color: '#00000091'}}>Тооцооллын дүнг ТТ болон ХС-руу татсан дүн</span>
      </div>
      <div style={{ flex: 1, flexDirection: "row" }} className="d-flex responsive-flex">
          <PivotGrid
              id="pivotgrid"
              dataSource={dataSource}
              allowSortingBySummary={true}
              allowFiltering={true}
              showBorders={true}
              showColumnTotals={false}
              showColumnGrandTotals={false}
              showRowTotals={false}
              showRowGrandTotals={false}
              // onCellPrepared={onCellPrepared}
              ref={pivotGridRef}
          >
              <FieldChooser
                  enabled={true}
                  height={400}
              />
          </PivotGrid>
          {/*<table className={'resultTableHistory'}>*/}
          {/*    <thead>*/}
          {/*        <tr key={0}>*/}
          {/*            <th rowSpan="2">ЭЗА</th>*/}
          {/*            <th colSpan="2">2023</th>*/}
          {/*            <th colSpan="2">2024</th>*/}
          {/*            <th colSpan="2">2025</th>*/}
          {/*        </tr>*/}
          {/*        <tr key={1}>*/}
          {/*            <th>Төсөв</th>*/}
          {/*            <th>Тооцоолол</th>*/}
          {/*            <th>Төсөв</th>*/}
          {/*            <th>Тооцоолол</th>*/}
          {/*            <th>Төсөв</th>*/}
          {/*            <th>Тооцоолол</th>*/}
          {/*        </tr>*/}
          {/*    </thead>*/}
          {/*    <tbody>*/}
          {/*      <tr>*/}
          {/*          <td>2 Нийт орлого ба зээлийн цэвэр дүн</td>*/}
          {/*          <td>300,000₮</td>*/}
          {/*          <td>250,000₮</td>*/}
          {/*          <td>300,000₮</td>*/}
          {/*          <td>300,000₮</td>*/}
          {/*          <td>300,000₮</td>*/}
          {/*          <td>300,000₮</td>*/}
          {/*      </tr>*/}
          {/*    </tbody>*/}
          {/*</table>*/}
      </div>
  </div>
}

export default Dashboard;
