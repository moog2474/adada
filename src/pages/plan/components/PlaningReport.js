import React, {useState, useEffect} from "react";
import UnitedPlans from "./../components/UnitedPlans";
import StatusPieChart from "./../components/StatusPieChart";
import {CURRENT_YEAR} from "../../../shared/constants";
import {getYears, numberWithCommas} from "../../../util";
import SelectBox from "devextreme-react/select-box";
import ScheduleEditReqList from "./ScheduleEditReqList";
import ScheduleService from "../../../services/api/scheduleService";
import notify from "devextreme/ui/notify";
import PieChart, {Label, Legend, Series, Tooltip} from "devextreme-react/pie-chart";
import TabPanel from "devextreme-react/tab-panel";
import {Item} from "devextreme-react/box";

const PlanningReport = () => {
    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
    const [requestChartData, setRequestChartData] = useState([]);

    const customizePoint = (point) => {
        switch (point.data['budget_project_status_id']) {
            case 1:
                return {color: '#A5D8DD'}
            case 2:
                return {color: '#F1A448FF'}
            case 3:
                return {color: '#EA8105FF'}
            case 4:
                return {color: '#EA6A47'}
            case 5:
                return {color: '#f96f6f'}
            case 6:
                return {color: '#1C4E80'}
            case 7:
                return {color: '#2ab71b'}
        }
    }
    const customizeTooltip = (pointInfo) => {
        return {
            text: `${pointInfo.argumentText} (${pointInfo.originalValue} - ${pointInfo.percentText} )`
        };
    }
    const getRequestChartData = async () => {
        try {
            let res = await ScheduleService.getRequestsChartData(selectedYear);
            setRequestChartData(res)
            // let res2 = await ScheduleService.approvedRequestsGroupByMonth(selectedYear);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }
    const cstm12 = (pointInfo) => {
        return `${pointInfo.originalValue} - ${pointInfo.percentText}`
    }
    useEffect(() => {
        getRequestChartData()
    }, [selectedYear]);
    const onYearValueChanged = (e) => {
        setSelectedYear(e.value);
    }

    return (
        <div>
            {/*<div className="card">*/}
            {/*    <div className="card-body">*/}
            {/*        <div style={{display: 'flex'}}>*/}
            {/*            <div style={{width: 200}}>*/}
            {/*                <SelectBox*/}
            {/*                    items={getYears(true)}*/}
            {/*                    defaultValue={selectedYear}*/}
            {/*                    onValueChanged={onYearValueChanged}*/}
            {/*                    placeholder="сонгох"*/}
            {/*                />*/}
            {/*            </div>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</div>*/}

            <div className='card'>

                <TabPanel>
                    <Item title="Төсвийн санал" icon="edit">
                        <div className="row">
                            <div className="col-3">
                                <div className={'card'} style={{height: '98%'}}>
                                    <div className={'card-header'}>
                                        <span>Төлөв</span>
                                    </div>
                                    <div className={'card-body'}>
                                        <StatusPieChart selectedYear={selectedYear}/>
                                    </div>
                                </div>
                            </div>
                            <div className="col-9">
                                <div className={'card'}>
                                    <div className={'card-header'}>
                                        <span>Хуваарь</span>
                                    </div>
                                    <div className={'card-body'}>
                                        <UnitedPlans selectedYear={selectedYear}/>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Item>

                    <Item title="Хуваарийн өөрчлөлт" icon="copy">
                        <div className="row">
                            <div className="col-3">
                                <div className={'card'} style={{height: '98%'}}>
                                    <div className={'card-header'}>
                                        <span>Төлөв {selectedYear}</span>
                                    </div>
                                    <div className={'card-body'}>
                                        <PieChart dataSource={requestChartData} customizePoint={customizePoint}
                                                  type="doughnut" resolveLabelOverlapping="shift">
                                            <Series argumentField="name" valueField="count"><Label visible={true}
                                                                                                   position="inside"
                                                                                                   customizeText={cstm12}/></Series>
                                            <Legend verticalAlignment="bottom" horizontalAlignment="center"
                                                    itemTextPosition="right" rowCount={2}/>
                                            <Tooltip enabled={true} customizeTooltip={customizeTooltip}/>
                                        </PieChart>
                                    </div>
                                </div>
                            </div>
                            <div className="col-9">
                                <div className={'card'}>
                                    <div className={'card-header'}>
                                        <span>Шилжүүлгийн дэлгэрэнгүй</span>
                                    </div>
                                    <div className={'card-body'}>
                                        <ScheduleEditReqList isHistory={true}/>
                                    </div>
                                </div>
                            </div>
                        </div>


                    </Item>
                </TabPanel>
            </div>
        </div>
    )
}

export default PlanningReport;
