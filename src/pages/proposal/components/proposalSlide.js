import React, { useContext, useRef, useEffect, useState, useCallback } from "react"
import { UserContext } from "../../../hooks/UserContext"
import ProposalService from "../../../services/api/proposal"
import _ from "lodash"
import { numberWithCommas } from "../../../util"
import LoadPanelComponent from "../../budget/components/loadPanel"
import { DataGrid, Popup, ScrollView, TabPanel } from "devextreme-react"
import { useBreakPoint } from '../../../hooks/useBreakPoint'
import notify from "devextreme/ui/notify";
import { Column, Grouping, GroupItem, GroupPanel, HeaderFilter, Scrolling, Summary, TotalItem } from "devextreme-react/data-grid"
import { CustomTabPanel } from "./proposalHome"
import { FaListOl } from "react-icons/fa"
import { ProjectButton } from ".."


export default function ProposalSlide(props) {
  const { user } = useContext(UserContext)
  const [loader, setLoader] = useState(false)
  const [budgetCalculation, setBudgetCalculation] = useState({})
  const [statusCounter, setStatusCounter] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState(0)
  const [selectedStatus, setSelectedStatus] = useState(1)
  const [sumStatus, setSumStatus] = useState(0)

  const [typePie, setTypePie] = useState(0);
  const [pieChartDataOrgList, setPieChartDataOrgList] = useState([]);
  const [showPopupPie, setShowPopupPie] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);

  const [allOrgData, setAllOrgData] = useState([])

  const dataGridPositionId = { of: "#dataGrid" }
  const budgetCalc = { of: "#budgetcalc" }
  const { width } = useBreakPoint()

  useEffect(() => {
    getStatus();
    if (allOrgData.length > 0) {
      // organizationSelection(props.selectedData, allOrgData)
    }
  }, [props.selectedData, props.year, selectedOrderId])

  const getStatus = async () => {
    const result = await ProposalService.getStatusCount(props.year)
    setStatusCounter(result.data)
    setSumStatus(result.data.reduce((total, item) => total + parseFloat(item.cnt), 0))
  }

  const loadChartDataByOrgList = async (type) => {
    try {
      setLoader(true);
      setTypePie(type);
      setPageIndex(0);
      let result = await ProposalService.getOrgListsByStatus(props.year, type);
      setPieChartDataOrgList(result.data)
      setShowPopupPie(true);
    } catch (e) {
      notify(e.response.data.message, 'error', 2000);
    } finally {
      setLoader(false)
    }
  }

  useEffect(() => {
    changeStatusId()
  }, [selectedStatus])

  const changeStatusId = async () => {
    try {
      let object = {
        type: false,
        budget_project_status_id: 1,
        selectedStatus: selectedStatus,
      }

      const res = await ProposalService.getProjectProgress(object, props.year)

      const helper = {}
      let temp = []

      if (selectedStatus === 'all') {
        res.data.forEach((data) => {
          data.amount = parseFloat(data.amount)
          if (helper.hasOwnProperty(data.econ_category_code_2)) {
            helper[data.econ_category_code_2] += data.amount
          }
          else {
            helper[data.econ_category_code_2] = data.amount
            temp.push(data)
          }
        })
        temp.forEach((data) => {
          data.amount = helper[data.econ_category_code_2]
        })
        res.data = temp
      }

      let bc = _.groupBy(res.data || [], "budget_project_status_id")
      let bois = _.groupBy(res.data || [], "econ_category_code_1")

      setAllOrgData(bois)


      let flex = _.groupBy(bc[6] || [], "econ_category_code_1")
      setBudgetCalculation(flex)
      organizationSelection(props.selectedData, bois)
    } catch (e) {
      console.error(e)
    }
  }

  const scrollViewItem = useCallback((o) => {
    return (
      <ScrollView>
        <div>
          {budgetCalculation?.[o]?.map((a, id) => {
            return (
              <div
                key={id}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  marginTop: "20px",
                }}
              >
                <span
                  style={{
                    textAlign: "right",
                    paddingRight: 30,
                    fontSize: "14px",
                    flex: 6,
                    color: "#70869E",
                  }}
                >
                  {a.econ_category_name_2}:
                </span>
                <span
                  style={{
                    fontSize: "14px",
                    flex: 3,
                    color: "#70869E",
                  }}
                >
                  {a.econ_category_code_1 === "4"
                    ? parseInt(a.amount)
                    : numberWithCommas(a.amount / 1000000) ||
                    0}
                </span>
              </div>
            )
          })}
        </div>
      </ScrollView>
    )
  }, [budgetCalculation])

  const handleOptionChange = (e) => {
    if (e.fullName === 'paging.pageIndex') {
      setPageIndex(e.value)
    }
  }

  const onCellPreparedHandler = (e) => {
    if (e.rowType === 'header') {
      e.cellElement.wordWrapEnabled = true;
      e.cellElement.style.fontFamily = 'Montserrat'
      e.cellElement.style.fontWeight = 'semibold'
      e.cellElement.style.color = "#15186A"
      e.cellElement.style.backgroundColor = "#EEF0F4"
      //e.cellElement.style.backgroundImage = `linear-gradient(to right, ${paletteZarlaga[1]}, ${paletteZarlaga[0]})`
    }
    if (e.rowType === 'data') {
      e.cellElement.style.fontFamily = 'Montserrat'
      e.cellElement.style.fontWeight = 'semibold'
      e.cellElement.style.color = "#000000"
    }
  }

  const orderRender = (data) => {
    return <div style={{ color: "#171010" }}>{pageIndex * 50 + data.rowIndex + 1}</div>;
  };

  const organizationSelection = async (e, bois) => {
    try {
      if (e === null) {
      } else {
        let object = {
          type: false,
          selectedStatus: selectedStatus,
        }
        let result
        if (e.org_id === null) {
          setBudgetCalculation(bois)
        } else {
          if (e) {
            object["org_add_id"] = e.org_id
            object["org_add"] = 1
          }
          result = await ProposalService.getProjectProgress(object, props.year)
          let kek = _.groupBy(result.data || [], "econ_category_code_1")
          setBudgetCalculation(kek)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  const colorPalettes = ["#62C769", "#F04847", "#122D56", "#2C93D8"]

  return (
    <div className="proposal-home ministry" id="dataGrid">
      <LoadPanelComponent position={dataGridPositionId} visible={loader} />
      <LoadPanelComponent position={budgetCalc} visible={loader} />

      <div className="row">
        <div className="card col-12" style={{ padding: 10 }}>
          <CustomTabPanel>
            {statusCounter?.map((item, index) => (
              <div
                key={index}
                className={`tab ${selectedOrderId === index && "active"}`}
                style={{ margin: 5, border: selectedOrderId === index && '2px solid #003696', gap: '1rem' }}
                onClick={() => {
                  setSelectedOrderId(index)
                  setSelectedStatus(item.budget_project_status_id)
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
                  <span className="title">{item?.budget_project_status_name}</span>
                  <span className={`${selectedOrderId === index && 'title'}`}
                    style={{
                      fontSize: 14,
                      color: (item.budget_project_status_id === 4 || item.budget_project_status_id === 5) && selectedOrderId === index ? '#f04847' : ''
                    }}>
                    {item.cnt} - {(item.cnt * 100 / sumStatus).toFixed(2)}%</span>
                </div>
                {selectedOrderId === index &&
                  <ProjectButton onClick={() => loadChartDataByOrgList(item.budget_project_status_id)}><FaListOl style={{ fontSize: "1rem", color: "#1a1976" }} /></ProjectButton>}
              </div>
            ))}
          </CustomTabPanel>
          <div style={{ padding: '0.5rem', fontWeight: 'bold', fontSize: '1rem', textAlign: 'end' }}>Нийт: {sumStatus}</div>
          <div
            className="card mt-3"
            id="budgetCard"
            style={{ flex: 1 }}
          >
            <div style={{ fontWeight: 700, padding: '1rem 0 0 1rem' }}>
              <span style={{ color: '#003696', fontSize: '1rem' }}>{user.organization.name}</span>
              <span style={{ color: 'black', textTransform: 'uppercase' }}> - Нэгтгэл дүн эдийн засгийн ангилалаар /сая ₮/ </span>
            </div>
            <div className="card-body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: ".5rem", height: "auto" }}>
              {Object.keys(budgetCalculation)?.map((o, index) => {
                let sumAmount = 0
                budgetCalculation?.[o].length > 0 && budgetCalculation?.[o]?.map((a, id) => {
                  sumAmount += a.amount * 1
                })
                return (
                  <div
                    className="budgetEconCard"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      height: "fit-content"
                    }}
                    key={index}
                  >
                    <div
                      style={{
                        fontSize: ".875rem",
                        color: `black`,
                        zIndex: 1,
                        width: "fit-content",
                        alignSelf: "flex-end",
                        fontWeight: "700",
                        transform: "translateY(1rem) translateX(-1rem)",
                        textAlign: "right",
                        textTransform: "uppercase",
                        backgroundColor: 'white'
                      }}
                    >
                      {budgetCalculation[o][0] &&
                        budgetCalculation[o][0].econ_category_name_1}{" "}
                      {budgetCalculation[o][0].econ_category_code_1 !== "4"}

                    </div>
                    <div className="card" style={{ display: "flex", flexDirection: "column", padding: "1.5rem .5rem", height: "15rem" }}>
                      {scrollViewItem(o)}
                      <div style={{ display: "flex", flexDirection: "row" }}>
                        {index !== 3 && (
                          <span
                            style={{
                              textAlign: "right",
                              paddingRight: 30,
                              margin: "1rem 0",
                              fontWeight: "bold",
                              color: colorPalettes[index],
                              flex: 6,
                            }}
                          >
                            Нийт:
                          </span>
                        )}
                        {index !== 3 && (
                          <span
                            style={{
                              marginTop: "1rem",
                              fontWeight: "bold",
                              color: colorPalettes[index],
                              flex: 3,
                            }}
                          >
                            {numberWithCommas(sumAmount / 1000000)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      {showPopupPie && typePie === 1 &&
        <Popup
          minWidth={'80%'}
          minHeight={'80%'}
          visible={showPopupPie}
          title={`${props.year} оны Төсвийн төсөл Шинэ төлөвтэй байгууллагуудын жагсаалт`}
          onHiding={() => setShowPopupPie(false)}
          resizeEnabled={true}
          dragEnabled={true}
          showTitle={true}
          hideOnOutsideClick={true}>
          <ScrollView width='100%' height='100%'>
            <div style={{ height: "100%" }}>
              <LoadPanelComponent position={{ of: '#loadPieOrgList' }} visible={loader} />
              <DataGrid
                dataSource={pieChartDataOrgList}
                wordWrapEnabled={true}
                keyExpr="org_name"
                showBorders={true}
                showColumnLines={true}
                showRowLines={true}
                focusedRowEnabled={true}
                paging={{
                  pageSize: 50,
                }}
                onCellPrepared={onCellPreparedHandler}
                onOptionChanged={handleOptionChange}
                style={{ color: '#fff', textAlign: "center", family: "'Montserrat', sans-serif" }}
              > <Scrolling mode="standard" />
                <Grouping autoExpandAll={true} />
                <HeaderFilter visible={true} allowSearch={true} />
                <Column caption="№" width={40} cellRender={orderRender} />
                <Column caption="ТТЗ" dataField="parent_name" />
                <Column caption="ТШЗ" dataField="org_name" />
                <Column
                  caption={`${props.year - 1} оны батлагдсан төсөв`}
                  allowSorting={true}
                  dataField="sum"
                  customizeText={(e) => { return numberWithCommas(e.value) }}
                  format="#,##0.00"
                  defaultSortOrder="desc"
                  alignment="center" />
                <Summary>
                  <GroupItem
                    column='sum'
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                    showInGroupFooter={false}
                    alignByColumn={true}
                    alignment="center"
                  />

                  <TotalItem
                    column='amount'
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                  />
                </Summary>
              </DataGrid>
            </div>
          </ScrollView>
        </Popup>
      }
      {showPopupPie && (typePie === 2 || typePie === 6 || typePie === 4 || typePie === 3 || typePie === 5) &&
        <Popup
          minWidth={'80%'}
          minHeight={'80%'}
          visible={showPopupPie}
          title={`${props.year} оны Төсвийн төслөө илгээсэн байгууллагын жагсаалт`}
          onHiding={() => setShowPopupPie(false)}
          resizeEnabled={true}
          dragEnabled={true}
          showTitle={true}
          hideOnOutsideClick={true}>
          <ScrollView width='100%' height='100%'>
            <div style={{ height: "100%" }}>
              <LoadPanelComponent position={{ of: '#loadPieOrgList' }} visible={loader} />
              <DataGrid
                dataSource={pieChartDataOrgList}
                wordWrapEnabled={true}
                keyExpr="org_name"
                showBorders={true}
                showColumnLines={true}
                showRowLines={true}
                focusedRowEnabled={true}
                paging={{ pageSize: 50 }}
                onCellPrepared={onCellPreparedHandler}
                onOptionChanged={handleOptionChange}
                style={{ color: '#fff', textAlign: "center", family: "'Montserrat', sans-serif" }}
              > <Scrolling mode="standard" />
                <Grouping autoExpandAll={true} />
                <HeaderFilter visible={true} allowSearch={true} />
                <Column caption="№" width={30} cellRender={orderRender} />
                <Column caption="ТТЗ" dataField="parent_name" />
                <Column caption="ТШЗ" dataField="org_name" />
                <Column
                  caption={`${props.year - 1} оны батлагдсан дүн`}
                  allowSorting={true}
                  dataField="batlagdsan_tusuv"
                  customizeText={(e) => { return numberWithCommas(e.value) }}
                  format="#,##0.00"
                  defaultSortOrder="desc"
                  alignment="center" />
                <Column
                  caption={`${props.year} оны ТШЗ санал`}
                  allowSorting={true}
                  dataField={(typePie === 5 || typePie === 3) ? "tusviin_sanal" : 'tshz_sanal'}
                  customizeText={(e) => { return numberWithCommas(e.value) }}
                  format="#,##0.00"
                  defaultSortOrder="desc"
                  alignment="center" />
                {(typePie === 2 || typePie === 4 || typePie === 6) &&
                  <Column
                    caption={`${props.year} оны ТТЗ санал`}
                    allowSorting={true}
                    dataField="ttz_sanal"
                    customizeText={(e) => { return numberWithCommas(e.value) }}
                    format="#,##0.00"
                    defaultSortOrder="desc"
                    alignment="center" />}
                {typePie === 6 &&
                  <Column
                    caption={`${props.year} оны ТТЗ санал`}
                    allowSorting={true}
                    dataField="tez_sanal"
                    customizeText={(e) => { return numberWithCommas(e.value) }}
                    format="#,##0.00"
                    defaultSortOrder="desc"
                    alignment="center" />
                }
                <Column caption="Илгээсэн огноо" allowSorting={true} dataField="ilgeesen_ognoo" alignment='center' width={100}
                  customizeText={(e) => { return e?.value?.slice(0, 10) }} />
                <Summary>
                  <GroupItem
                    column='batlagdsan_tusuv'
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                    showInGroupFooter={false}
                    alignByColumn={true}
                    alignment="center"
                  />
                  <GroupItem
                    column={(typePie === 5 || typePie === 3) ? "tusviin_sanal" : 'tshz_sanal'}
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                    showInGroupFooter={false}
                    alignByColumn={true}
                    alignment="center"
                  />
                  {(typePie === 2 || typePie === 4 || typePie === 6) &&
                    <GroupItem
                      column='ttz_sanal'
                      summaryType="sum"
                      customizeText={(data) => {
                        return `${numberWithCommas(data.value)}`
                      }}
                      showInGroupFooter={false}
                      alignByColumn={true}
                      alignment="center"
                    />}
                  {typePie === 6 &&
                    <GroupItem
                      column='tez_sanal'
                      summaryType="sum"
                      customizeText={(data) => {
                        return `${numberWithCommas(data.value)}`
                      }}
                      showInGroupFooter={false}
                      alignByColumn={true}
                      alignment="center"
                    />}
                  <TotalItem
                    column='batlagdsan_tusuv'
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                  />
                  <TotalItem
                    column={(typePie === 5 || typePie === 3) ? "tusviin_sanal" : 'tshz_sanal'}
                    summaryType="sum"
                    customizeText={(data) => {
                      return `${numberWithCommas(data.value)}`
                    }}
                  />
                  {(typePie === 2 || typePie === 4 || typePie === 6) &&
                    <TotalItem
                      column='ttz_sanal'
                      summaryType="sum"
                      customizeText={(data) => {
                        return `${numberWithCommas(data.value)}`
                      }}
                    />}
                  {
                    typePie === 6 &&
                    <TotalItem
                      column='tez_sanal'
                      summaryType="sum"
                      customizeText={(data) => {
                        return `${numberWithCommas(data.value)}`
                      }}
                    />
                  }
                </Summary>
              </DataGrid>
            </div>
          </ScrollView>
        </Popup>
      }
    </div>
  )
}
