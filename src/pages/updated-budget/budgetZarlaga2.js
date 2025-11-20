import React, { useState, useEffect, useContext, useRef } from "react";

import SelectBox from "devextreme-react/select-box";
import { getYears } from "../../util";
import ZarlagaHeaderInfo from "./components/zarlaga/ZarlagaHeaderInfo";
import ZarlagaZadgaiChart from "./components/zarlaga/ZarlagaZadgaiChart";
import ZarlagaZadgaiGrid from "./components/zarlaga/ZarlagaZadgaiGrid";
import ExpensePivotGrid from "./components/zarlaga/ExpensePivotGrid";
import ZarlagaLastChart from "./components/zarlaga/ZarlagaLastChart";
import { Button } from "devextreme-react/button";
import UpdatedBudgetDoughnutChart from "./components/UpdatedBudgetDoughnutChart";
import { Popup } from "devextreme-react/popup";
import ExpenseOnlyPivotGrid from "./components/zarlaga/ExpenseOnlyPivotGrid";
import notify from "devextreme/ui/notify";
import BudgetService from "../../services/api/budget";
import OrganizationService from "../../services/api/organization";
import { UserContext } from "../../hooks/UserContext";
import UpdatedBudgetListWithOrgs from "./components/UpdatedBudgetListWithOrgs";
import SourceFooter from "./components/Source";
import EmptyData from "../budget/components/empty";
import lawIcon from "../../assets/imgs/laaawIcon.svg";
import PlanGuide from "../../assets/imgs/Тайлан бэлдэх заавар аргачлал төсөл.pdf";
import {Accordion, DateBox} from "devextreme-react";
import BudgetZarlagaAgenda from "./components/zarlaga/BudgetZarlagaAgenda";
import OrganizationSelectComponent from "../../components/OrganizationSelectComponent";
import { BsFiletypeXls } from "react-icons/bs";
import { FaRegFileImage } from "react-icons/fa";
import moment from "moment";


const BudgetZarlaga2 = (props) => {
  const { user } = useContext(UserContext);
  const [law, setLaw] = useState([]);
  const [showLawModal, setShowLawModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [rootData, setRootData] = useState([]);
  const [yearList, setYearList] = useState([]);
  const [calculatedPercentage, setCalculatedPercentage] = useState(null);
  const [calculatedGuitestgelPercentage, setCalculatedGuitsetgelPercentage] =
    useState(null);
  const [currentYear, setCurrentYear] = useState(`${new Date().getFullYear()}`);
  const [chosenValue, setChosenValue] = useState("ALL");
  const [chosenMinistry, setChosenMinistry] = useState("ALL");
  const [ministry, SetMinistry] = useState(null);
  const [firstChartVisible, setFirstChartVisible] = useState(false);
  const [chosenDataGridFilter, setChosenDataGridFilter] = useState({
    monthField: "ALL",
    valueField: "Батлагдсан",
  });
  const [whichComponentMaxmized, setWhichComponentMaximized] = useState(null);
  const windowSize = useRef([window.innerWidth, window.innerHeight]);
  const [selectedData, setSelectedData] = useState({});
  const [enclosure, setEnclosure] = useState(null);
  const [budgetId, setBudgetId] = useState('4,5,9,7');
  const childRef = useRef(null)
  const childRef1 = useRef(null)
  const childRef2 = useRef(null)
  const childRef3 = useRef(null)
  const childRef4 = useRef(null)
  const rootDataSetter = (root, handler) => {
    if (handler) {
      if (
        root &&
        rootData &&
        ((root.todotgoson2 && rootData.todotgoson2) ||
          (root.todotgoson && rootData.todotgoson) ||
          (root.batlagdsan && rootData.batlagdsan))
      ) {
        if (root.guitsetgel && rootData.guitsetgel) {
          setCalculatedGuitsetgelPercentage(
            (root.guitsetgel * 100) / rootData.guitsetgel
          );
        } else {
          setCalculatedGuitsetgelPercentage(null);
        }
        let a = root.todotgoson2
          ? root.todotgoson2
          : root.todotgoson
            ? root.todotgoson
            : root.batlagdsan;
        let b = rootData.todotgoson2
          ? rootData.todotgoson2
          : rootData.todotgoson
            ? rootData.todotgoson
            : rootData.batlagdsan;
        setCalculatedPercentage((a * 100) / b);
      } else {
        setCalculatedPercentage("");
        setCalculatedGuitsetgelPercentage("");
      }
    } else {
      setCalculatedPercentage(null);
      setCalculatedGuitsetgelPercentage(null);
      setRootData(root);
    }
  };

  const loadOrgs = async (year) => {
    try {
      let r =
        user.username !== "02"
          ? await BudgetService.getFilteredOrganizations(year, 2)
          : chosenMinistry === "ALL"
            ? []
            : await BudgetService.getFilteredOrganizationsBySoa(
              year,
              chosenMinistry
            );
      r.length > 1
        ? setChosenValue("ALL")
        : setChosenValue(r.length > 0 && r[0].value_name);
    } catch (e) {
      notify(e.message, "error", 2000);
    }
  };
  const loadLaw = async () => {
    try {
      let r = await BudgetService.getBudgetLawByYear(currentYear - 1);
      setLaw(r);
    } catch (e) {
      notify(e.message, "error", 2000);
    }
  };
  const accordionData = [{ id: 1, title: "", file: PlanGuide }];
  const renderItems = (e) => {
    return (
      <object
        width="100%"
        height="90vh"
        style={{ height: "90vh" }}
        data={e.file}
        type="application/pdf"
      />
    );
  };

  const renderTitles = (e) => {
    return <span>{e.title}</span>;
  };

  useEffect(() => {
    // loadYearList();
    user.username === "02" && loadMinistry();
  }, []);
  useEffect(() => {
    setBudgetId('4,5,9,7');
    loadLaw();
  }, [currentYear]);

  useEffect(() => {
    setChosenValue("ALL");
    loadOrgs(currentYear);
  }, [chosenMinistry]);

  const loadYearList = async () => {
    try {
      let result = await BudgetService.getOrgBudgetYear();
      setYearList(result);
    } catch (error) {
      notify(error.message, "error", 2000);
    }
  };
  const loadMinistry = async () => {
    try {
      let result = (await OrganizationService.getMinistryList()).data;
      // console.log("ministry result===>", result)
      SetMinistry([
        {
          budget_year: currentYear,
          name: "БҮГД",
          org_id: "ALL",
        },
        ...result,
      ]);
      setChosenValue("ALL");
    } catch (error) {
      notify(error.message, "error", 2000);
    }
  };

  const dataGridFilterHandler = (value) => {
    if (
      value.monthField === chosenDataGridFilter.monthField &&
      value.valueField === chosenDataGridFilter.valueField
    ) {
      setChosenDataGridFilter({
        monthField: "ALL",
        valueField: "Батлагдсан",
      });
    } else {
      setChosenDataGridFilter(value);
    }
  };

  const popUpHandler = (trueFalser, value) => {
    setFirstChartVisible(trueFalser);
    setWhichComponentMaximized(value);
  };

  let maximizeIcon =
    '<svg t="1659165394467" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2309" width="16" height="16"><path d="M504.576 603.428571a19.748571 19.748571 0 0 1-5.705143 13.129143l-189.696 189.696 82.285714 82.285715a36.425143 36.425143 0 0 1 10.861715 25.709714c0 20.004571-16.566857 36.571429-36.571429 36.571428h-256c-20.004571 0-36.571429-16.566857-36.571428-36.571428v-256c0-20.004571 16.566857-36.571429 36.571428-36.571429a36.205714 36.205714 0 0 1 25.709714 10.861715l82.285715 82.285714 189.696-189.696c3.437714-3.437714 8.557714-5.705143 13.129143-5.705143s9.728 2.304 13.129142 5.705143l65.133715 65.133714a19.602286 19.602286 0 0 1 5.705143 13.129143zM950.857143 109.714286v256c0 20.004571-16.566857 36.571429-36.571429 36.571428a36.205714 36.205714 0 0 1-25.709714-10.861714l-82.285714-82.285714-189.696 189.696c-3.437714 3.437714-8.557714 5.705143-13.129143 5.705143s-9.728-2.304-13.129143-5.705143l-65.133714-65.133715c-3.437714-3.437714-5.705143-8.557714-5.705143-13.129142s2.304-9.728 5.705143-13.129143l189.696-189.696-82.285715-82.285715a36.425143 36.425143 0 0 1-10.861714-25.709714c0-20.004571 16.566857-36.571429 36.571429-36.571428h256c20.004571 0 36.571429 16.566857 36.571428 36.571428z" fill="#515151" p-id="2310"></path></svg>';
  const exportXlsx = (e, type) => {
    switch (e) {
      case 1:
        childRef.current.exportXlsx();
        break;
      case 2:
        if (type === 'excel') {
          childRef1.current.exportXlsx();
        } else {
          childRef1.current.exportChart();
        }
        break;
      case 3:
        if (type === 'excel') {
          childRef2.current.exportXlsx();
        } else {
          childRef2.current.exportChart();
        }
        break;
      case 4:
        if (type === 'excel') {
          childRef3.current.exportXlsx();
        } else {
          childRef3.current.exportChart();
        }
        break;
      case 5:
        childRef4.current.exportXlsx();
        break;
      default:
        console.warn('Unsupported value for e:', e);
        break;
    }
  }

  return (
    <React.Fragment>
      <Popup
        visible={firstChartVisible}
        onHiding={() => setFirstChartVisible(false)}
        hideOnOutsideClick={true}
        showCloseButton={true}
        height={550}
        title={
          whichComponentMaxmized && whichComponentMaxmized === 1
            ? "НИЙТ ЗАРЛАГА"
            : whichComponentMaxmized === 2
              ? "ТӨСӨВ, ГҮЙЦЭТГЭЛ /жилээр, сая ₮/"
              : whichComponentMaxmized === 3
                ? "ЗАРЛАГЫН БҮТЭЦ /сая ₮/"
                : "ТӨСӨВ, ГҮЙЦЭТГЭЛ /сараар, сая ₮/"
        }
        showTitle={true}
      >
        {whichComponentMaxmized === 1 && selectedData.orgId && typeof selectedData.orgId[0] === "number" && (
          <ZarlagaZadgaiGrid
            year={currentYear}
            orgFilterText={chosenValue}
            chosenValue={chosenDataGridFilter}
            orgId={selectedData.orgId}
            budgetId={budgetId}
          />
        )}
        {whichComponentMaxmized === 2 && selectedData.orgId && typeof selectedData.orgId[0] === "number" && (
          <ZarlagaLastChart
            chosenMinistry={chosenMinistry}
            filterOrgText={chosenValue}
            orgId={selectedData.orgId}
          />
        )}
        {whichComponentMaxmized === 3 && selectedData.orgId && typeof selectedData.orgId[0] === "number" && (
          <ExpensePivotGrid
            year={currentYear}
            chosenMinistry={chosenMinistry}
            chosenValue={chosenValue}
            orgId={selectedData.orgId}
            budgetId={budgetId}
          />
        )}
        {whichComponentMaxmized === 4 && selectedData.orgId && typeof selectedData.orgId[0] === "number" && (
          <ZarlagaZadgaiChart
            year={currentYear}
            chosenMinistry={chosenMinistry}
            chosenValue={chosenValue}
            orgId={selectedData.orgId}
            budgetId={budgetId}
          />
        )}
      </Popup>
      <Popup
        visible={showLawModal}
        onHiding={() => setShowLawModal(false)}
        hideOnOutsideClick={true}
        showTitle={false}
      >
        <div style={{ height: "100%" }}>
          {law && law.length != 0 && showLawModal && (
            <iframe
              id="lawForBudget"
              width="100%"
              height="100%"
              src={law[0].legal_url}
            ></iframe>
          )}
        </div>
      </Popup>
      <Popup
        visible={showOrderModal}
        onHiding={() => setShowOrderModal(false)}
        hideOnOutsideClick={true}
        height="90vh"
        showTitle={false}
      >
        <Accordion
          dataSource={accordionData}
          collapsible={false}
          multiple={false}
          itemTitleRender={renderTitles}
          itemRender={renderItems}
        />
      </Popup>
      <div className={'card'} style={{ padding: 10 }}>
        <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center" }}>
          <div>
            {/*<SelectBox*/}
            {/*  items={yearList}*/}
            {/*  valueExpr="value"*/}
            {/*  displayExpr="value"*/}
            {/*  label="Төсвийн жил"*/}
            {/*  width="10rem"*/}
            {/*  defaultValue={currentYear}*/}
            {/*  onValueChanged={(e) => {*/}
            {/*    setCurrentYear(e.value);*/}
            {/*    loadOrgs(e.value);*/}
            {/*  }}*/}
            {/*  placeholder="сонгох"*/}
            {/*  style={{ borderRadius: 10 }}*/}
            {/*/>*/}
            <DateBox
                width={"8rem"}
                label="Төсвийн жил"
                value={currentYear}
                defaultValue={currentYear}
                type='date'
                stylingMode='outlined'
                //disabledDates={disableWeekends}
                displayFormat={(date) => {
                  return moment(date).format('YYYY')
                }}
                onValueChanged={(e) => {
                  setCurrentYear(moment(e.value).format('YYYY'));
                  loadOrgs(moment(e.value).format('YYYY'));
                }}
                calendarOptions={{
                  zoomLevel: "decade",
                  maxZoomLevel: 'decade',
                  minZoomLevel: 'decade'
                }}
                // style={{fontSize: 14}}
            />
          </div>
          {user.username === "02" && (
            <div>
              {ministry && ministry.length !== 0 && (
                <SelectBox
                  items={ministry}
                  defaultValue={chosenMinistry}
                  valueExpr="org_id"
                  displayExpr="name"
                  width={250}
                  label="Яам"
                  onValueChanged={(e) => {
                    setChosenMinistry(e.value);
                    setChosenValue(() => "ALL");
                  }}
                  placeholder="сонгох"
                  style={{ borderRadius: 10 }}
                />
              )}
            </div>
          )}
          <div>
            <OrganizationSelectComponent
              selectedData={(d) => {
                setSelectedData(d)
              }}
              selectedYear={(d) => d}
              showClearButton={false}
              showYear={false}
              hideLabel={true}
              labelMode={'floating'}
              width={600}
              type={2}
              year={currentYear}
              defaultId={(user.organization.obt_id === 2 && user.organization.parent_id !== user.organization.parent_org_id) ? user.organization.parent_id : user.organization.id}
            />
          </div>
          {law && law.length !== 0 && (
            <div style={{ height: 28.5 }}>
              <Button
                style={{ fontFamily: "Segoe UI", fontWeight: "bold" }}
                icon={lawIcon}
                onClick={() => setShowLawModal(true)}
                text={law[0].name}
              />
            </div>
          )}
          <div
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              justifyContent: "flex-end",
              gap: "1rem",
            }}
          >
            {calculatedPercentage && (
              <span style={{ fontWeight: 700 }}>
                Нийт төсвийн:{" "}
                <span style={{ color: "#264b96" }}>
                  {calculatedPercentage.toFixed(2)}%
                </span>
              </span>
            )}
            {calculatedGuitestgelPercentage && (
              <span style={{ fontWeight: 700 }}>
                Нийт гүйцэтгэлийн:{" "}
                <span style={{ color: "#ff0000" }}>
                  {calculatedGuitestgelPercentage.toFixed(2)}%
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
      {chosenMinistry === "ALL" || chosenMinistry === 144 || chosenMinistry === 260 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "space-evenly",
          }}
        >
          {selectedData.orgId && typeof selectedData.orgId[0] === "number" &&
            <ZarlagaHeaderInfo
              chosenMinistry={chosenMinistry}
              year={currentYear}
              filterOrgText={chosenValue}
              rootDataSetter={rootDataSetter}
              type="zarlaga"
              orgId={selectedData.orgId}
              budgetId={budgetId}
              setBudgetId={setBudgetId}
            />
          }
          <div className="row d-flex responsive-flex" style={{ justifyContent: "flex-start", flexDirection: "row" }}>
            <div style={{ flex: 1, height: "33rem" }} className="card col-6 responsive-col" >
              <div className="card-header">
                <div style={{ flex: 1, display: "flex", justifyContent: "space-between", flexDirection: "row" }}>
                  <span style={{ fontWeight: "700" }}>
                    1. БАЙГУУЛЛАГААР /сая ₮/
                  </span>
                  <div>
                    <Button
                      style={{ border: "0px solid transparent" }}
                      render={() => { return <BsFiletypeXls size='1rem' color="#172B4D" /> }}
                      onClick={() => exportXlsx(1, 'excel')}
                    />
                    <Button
                      style={{ border: "0px solid transparent", borderTopRightRadius: "15px" }}
                      icon={maximizeIcon}
                      onClick={() => popUpHandler(true, 1)}
                    />
                  </div>
                </div>
              </div>
              <div className="card-body col-6 responsive-col" style={{ padding: "0.5rem", paddingBottom: "0rem" }} >
                {user.username !== "02" && selectedData.orgId && typeof selectedData.orgId[0] === "number" ? (
                  <ZarlagaZadgaiGrid
                    ref={childRef}
                    year={currentYear}
                    orgFilterText={chosenValue}
                    chosenValue={chosenDataGridFilter}
                    orgId={selectedData.orgId}
                    budgetId={budgetId}
                  />
                ) : chosenValue === "ALL" && chosenMinistry === "ALL" ? (
                  <UpdatedBudgetListWithOrgs
                    ref={childRef}
                    year={currentYear}
                    currentYear={currentYear}
                    currentType={1}
                  />
                ) : selectedData.orgId && typeof selectedData.orgId[0] === "number" && (
                  <ZarlagaZadgaiGrid
                    ref={childRef}
                    year={currentYear}
                    orgFilterText={chosenValue}
                    chosenMinistry={chosenMinistry}
                    chosenValue={chosenDataGridFilter}
                    orgId={selectedData.orgId}
                    budgetId={budgetId}
                  />
                )}
              </div>
            </div>
            <div className="card col-6 responsive-col" style={{ flex: 1, height: "33rem" }} >
              <div className="card-header">
                <div style={{ flex: 1, display: "flex", justifyContent: "space-between", flexDirection: "row" }}>
                  <span style={{ fontWeight: "700" }}>
                    2. ТӨСӨВ, ГҮЙЦЭТГЭЛ /жилээр, сая ₮/
                  </span>
                  <div>
                    <Button
                      style={{ border: "0px solid transparent" }}
                      render={() => { return <BsFiletypeXls size='1rem' color="#172B4D" /> }}
                      onClick={() => exportXlsx(2, 'excel')}
                    />
                    <Button
                      style={{ border: "0px solid transparent" }}
                      render={() => { return <FaRegFileImage size='1rem' color="#172B4D" /> }}
                      onClick={() => exportXlsx(2, 'png')}
                    />
                    <Button
                      style={{ border: "0px solid transparent", borderTopRightRadius: "15px" }}
                      icon={maximizeIcon}
                      onClick={() => popUpHandler(true, 2)}
                    />
                  </div>
                </div>
              </div>
              {
                selectedData.orgId && typeof selectedData.orgId[0] === "number" &&
                <div className="card-body" style={{ paddingBottom: "1.6rem" }}>
                  <ZarlagaLastChart
                    ref={childRef1}
                    year={currentYear}
                    chosenMinistry={chosenMinistry}
                    filterOrgText={chosenValue}
                    orgId={selectedData.orgId}
                  />
                </div>
              }
            </div>
          </div>
          {!(
            chosenMinistry === "ALL" &&
            chosenValue === "ALL" &&
            user.username === "02"
          ) && (
              <div
                className="row"
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  flexDirection: "row",
                }}
              >
                <div
                  className="card col-6 responsive-col"
                  style={{ flex: 1, height: "33rem" }}
                >
                  <div className="card-header">
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        justifyContent: "space-between",
                        flexDirection: "row",
                      }}
                    >
                      <span style={{ fontWeight: "700" }}>
                        3. ЗАРЛАГЫН БҮРДЭЛ /ЭЗА, сая ₮/
                      </span>
                      <div>
                        <Button
                          style={{
                            border: "0px solid transparent",
                          }}
                          render={() => { return <BsFiletypeXls size='1rem' color="#172B4D" /> }}
                          onClick={() => exportXlsx(3, 'excel')}
                        />
                        <Button
                          style={{
                            border: "0px solid transparent",
                          }}
                          render={() => { return <FaRegFileImage size='1rem' color="#172B4D" /> }}
                          onClick={() => exportXlsx(3, 'png')}
                        />
                        <Button
                          style={{
                            border: "0px solid transparent",
                            borderTopRightRadius: "15px",
                          }}
                          icon={maximizeIcon}
                          onClick={() => popUpHandler(true, 3)}
                        />
                      </div>
                    </div>
                  </div>
                  {selectedData.orgId && typeof selectedData.orgId[0] === "number" && <div className="card-body">
                    <ExpensePivotGrid
                      ref={childRef2}
                      year={currentYear}
                      chosenMinistry={chosenMinistry}
                      chosenValue={chosenValue}
                      whichComponentMaxmized={whichComponentMaxmized}
                      firstChartVisible={firstChartVisible}
                      orgId={selectedData.orgId}
                      budgetId={budgetId}
                    />
                  </div>}
                </div>
                <div
                  className="card col-6 responsive-col"
                  style={{ flex: 1, height: "33rem" }}
                >
                  <div className="card-header">
                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        justifyContent: "space-between",
                        flexDirection: "row",
                      }}
                    >
                      <span style={{ fontWeight: "700" }}>
                        4. ТӨСӨВ, ГҮЙЦЭТГЭЛ /сараар, сая ₮/
                      </span>
                      <div>
                        <Button
                          style={{
                            border: "0px solid transparent",
                          }}
                          render={() => { return <BsFiletypeXls size='1rem' color="#172B4D" /> }}
                          onClick={() => exportXlsx(4, 'excel')}
                        />
                        <Button
                          style={{
                            border: "0px solid transparent",
                          }}
                          render={() => { return <FaRegFileImage size='1rem' color="#172B4D" /> }}
                          onClick={() => exportXlsx(4, 'png')}
                        />
                        <Button
                          style={{
                            border: "0px solid transparent",
                            borderTopRightRadius: "15px",
                          }}
                          icon={maximizeIcon}
                          onClick={() => popUpHandler(true, 4)}
                        />
                      </div>
                    </div>
                  </div>

                  {selectedData.orgId && typeof selectedData.orgId[0] === "number" && <div className="card-body" style={{ marginTop: "2rem" }}>
                    <ZarlagaZadgaiChart
                      ref={childRef3}
                      year={currentYear}
                      callFunc={dataGridFilterHandler}
                      orgId={selectedData.orgId}
                      budgetId={budgetId}
                    />
                  </div>}
                </div>
              </div>
            )}
          <div
            className="row"
            style={{
              display: "flex",
              justifyContent: "flex-start",
              flexDirection: "row",
            }}
          >
            {!(
              chosenMinistry === "ALL" &&
              chosenValue === "ALL" &&
              user.username === "02"
            ) && (
                <div
                  className="card"
                  style={{ height: "100%", width: "100%", flex: 1 }}
                >
                  <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: "700" }}>
                      5. ЭДИЙН ЗАСГИЙН АНГИЛЛААР /сая ₮/
                    </span>
                    <Button
                      style={{
                        border: "0px solid transparent",
                        borderTopRightRadius: 15
                      }}
                      render={() => { return <BsFiletypeXls size='1rem' color="#172B4D" /> }}
                      onClick={() => exportXlsx(5, 'excel')}
                    />
                  </div>
                  {selectedData.orgId && typeof selectedData.orgId[0] === "number" && <div className="card-body">
                    <ExpenseOnlyPivotGrid
                      ref={childRef4}
                      year={currentYear}
                      chosenMinistry={chosenMinistry}
                      chosenValue={chosenValue}
                      calculatedPercentage={calculatedPercentage}
                      calculatedGuitestgelPercentage={
                        calculatedGuitestgelPercentage
                      }
                      econType={2}
                      orgId={selectedData.orgId}
                      budgetId={budgetId}
                    />
                  </div>
                  }
                </div>
              )}
          </div>
          <div
            className="row"
            style={{
              display: "flex",
              justifyContent: "flex-start",
              flexDirection: "row",
            }}
          >
            {!(
              chosenMinistry === "ALL" &&
              chosenValue === "ALL" &&
              user.username === "02"
            ) && (
                <div
                  className="card"
                  style={{ height: "100%", width: "100%", flex: 1 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10 }}>
                    <span style={{ fontWeight: "700" }}>
                      6. ТӨСВИЙН ЕРӨНХИЙЛӨН ЗАХИРАГЧ НАРЫН {currentYear} ОНД ХЭРЭГЖҮҮЛЭХ ХӨТӨЛБӨР, ХӨТӨЛБӨРИЙН ХҮРЭХ ҮР ДҮНГИЙН ТАЛААРХ ЧАНАРЫН БОЛОН ТОО ХЭМЖЭЭНИЙ ҮЗҮҮЛЭЛТ
                    </span>
                    <div style={{ height: 28.5 }}>
                      <Button
                        style={{ fontWeight: "bold" }}
                        icon={lawIcon}
                        id="lawIcon"
                        hint='Төсвийн тухай хууль - Хавсралт 1'
                        onClick={() => window.open(`${enclosure}`, '_blank')}
                      />
                    </div>
                  </div>
                  {selectedData.orgId && typeof selectedData.orgId[0] === "number" && <div className="card-body">
                    <BudgetZarlagaAgenda
                      year={currentYear}
                      orgId={selectedData.orgId}
                      setEnclosure={setEnclosure}
                    />
                  </div>}
                </div>
              )}
          </div>
        </div>
      ) : (
        <div
          className="card"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            family: "Segoe UI",
          }}
        >
          <EmptyData />
        </div>
      )}
      <SourceFooter />
    </React.Fragment>
  );
};

export default BudgetZarlaga2;
