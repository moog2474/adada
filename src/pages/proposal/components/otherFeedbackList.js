import { DataGrid } from 'devextreme-react';
import { Column, Grouping, Paging, Summary, TotalItem } from 'devextreme-react/data-grid';
import React, { useEffect, useState } from 'react'
import EmptyData from '../../budget/components/empty';
import CitizenFeedbackService from '../../../services/api/citizenFeedback';
import LoadPanelComponent from '../../../components/LoadPanelComponent';
import { FaLongArrowAltRight } from 'react-icons/fa';
import PieChart, {
    Legend,
    Series,
    Label,
    Connector,
    Tooltip,
    Export
} from 'devextreme-react/pie-chart';

const OtherFeedbackList = ({ year, selected }) => {
    const [data, setData] = useState([]);
    const [pieData, setPieData] = useState([]);
    const [loading, setLoading] = useState(false);

    const onCellPrepared = (e) => {
        let elem = e.cellElement
        if (e.rowType === 'header') {
            elem.wordWrapEnabled = true;
            elem.setAttribute('style', `text-align: center; border-color: #d4dcec; font-size: 12px; font-family: 'Segoe UI'; background-color: #EEF0F4; color: #15186A; font-weight: bold; vertical-align: middle`)
        } else if (e.rowType === 'group') {
            e.column.caption = ``
            elem.style.color = "#15186A"
            elem.style.backgroundColor = "#fff"
            elem.style.fontSize = "12px"
            elem.style.borderColor = "#D4DCEC"
        }
    }

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await CitizenFeedbackService.getOtherFeedbacks(year, selected?.id)
            if (res.code === 200) {
                setData(res.data)
                const likeMap = {
                    true: 'Таалагдсан',
                    false: 'Таалагдаагүй',
                    null: 'Бусад'
                };
                const likeCounts = res.data.reduce((acc, item) => {
                    const key = item.is_liked === 1 ? true : item.is_liked === 0 ? false : null;
                    acc[key] = (acc[key] || 0) + 1;
                    return acc;
                }, {});
                const pieData = Object.entries(likeCounts).map(([key, value]) => ({
                    is_liked: likeMap[key],
                    count: value
                }));
                setPieData(pieData);
            }
        } catch (err) {
            console.log('err');
            setLoading(false);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (year && selected) fetchData()
    }, [year, selected])

    const centerRender = (pieChart) => {
        let totalValue = pieChart.getAllSeries()[0]?.getAllPoints().reduce((s, p) => s + p.originalValue, 0);
        return (
            <text textAnchor="middle" style={{ fontWeight: 600, fontFamily: 'Segoe UI', fontSize: 16 }}>
                <tspan x="0" dy="0">{totalValue} </tspan>
            </text>
        );
    }

    function markerTemplate(item) {
        const color = item.marker.fill;
        return (
            <svg>
                <rect x={0} y={0} width={12} height={12} fill={color}
                    rx={item.text.includes('Бусад') ? 6 : 0}
                    ry={item.text.includes('Бусад') ? 6 : 0}></rect>
            </svg>
        );
    }

    const customizeTooltipType = (arg) => {
        return {
            html: `<span class="tooltip-series-name">${arg.argumentText}: </span>${arg.value}`
        };
    }

    const groupCell = (e) => {
        return <div>{e.data.displayValue}: {e?.data?.data?.items?.length} санал</div>
    }

    return (
        <div style={{ padding: 10 }}>
            <LoadPanelComponent visible={loading} position={{ of: '#otherFeedback' }} />
            {
                data.length > 0 ?
                    <div id='otherFeedback'>
                        {
                            selected?.start_date && selected?.end_date &&
                            <div style={{ display: 'flex', gap: 5, alignItems: 'center', justifyContent: 'end', marginBottom: 10 }}>
                                <span style={{ padding: '8px 20px', backgroundColor: '#FFEEDF', color: '#F99D4B', borderRadius: '5px' }}>Эхлэх огноо <span style={{ fontWeight: 'bold' }}>{selected?.start_date}</span></span>
                                <FaLongArrowAltRight />
                                <span style={{ padding: '8px 20px', backgroundColor: '#FFEEDF', color: '#F99D4B', borderRadius: '5px' }}>Дуусах огноо <span style={{ fontWeight: 'bold' }}>{selected?.end_date}</span></span>
                            </div>
                        }
                        <div style={{ color: '#15186A', textTransform: 'uppercase', textAlign: 'center', fontWeight: 600, marginBottom: 10, fontSize: 16 }}>{selected?.name}</div>
                        <div style={{ textAlign: 'justify', marginBottom: 10 }}>{selected?.description}</div>
                        <DataGrid
                            id='dataGrid'
                            showBorders={true}
                            showColumnLines={true}
                            showRowLines={true}
                            dataSource={data}
                            onCellPrepared={onCellPrepared}
                            wordWrapEnabled={true}
                        >
                            <Grouping
                                contextMenuEnabled={false}
                                expandMode="rowClick"
                                texts={{
                                    groupContinuesMessage: 'Дараагийн хуудас',
                                    groupContinuedMessage: 'Өмнөх хуудас'
                                }}
                            />
                            <Paging defaultPageSize={10} />
                            <Column groupIndex={0} dataField="name" autoExpandGroup={true} groupCellComponent={groupCell} />
                            <Column
                                caption='№'
                                width={'3rem'}
                                alignment='center'
                                cellRender={(data) => {
                                    const adjustedIndex = data.rowIndex + 1 + data.component.pageIndex() * data.component.pageSize();
                                    return <span>{adjustedIndex}</span>;
                                }}
                            />
                            <Column dataField='last_name' caption='Овог' width={'8rem'} />
                            <Column dataField='first_name' caption='Нэр' width={'8rem'} />
                            <Column dataField='email' caption='И-мэйл' width={'10rem'} />
                            <Column dataField='phone_number' caption='Утас' width={'10rem'} customizeText={(e) => (e.value === "" || !e.value) ? "ДАН-гаар нэвтэрсэн" : e.value} />
                            <Column alignment='center' dataField='createdAt' caption='Санал өгсөн огноо' width={'7rem'} />
                            <Column dataField='comment' caption='Сэтгэгдэл' minWidth={'20rem'} />
                            <Summary>
                                <TotalItem
                                    column='comment'
                                    summaryType='count'
                                    displayFormat='Нийт {0} саналын мэдээлэл харуулж байна' />
                            </Summary>
                        </DataGrid>
                        {
                            pieData.length > 0 &&
                            <div>
                                <PieChart
                                    id="pie"
                                    type="doughnut"
                                    palette={["#003696", "#3758b0", "#5c7ccb", "#81a1e5", "#a8c7ff"]}
                                    resolveLabelOverlapping="shift"
                                    dataSource={pieData}
                                    title={'Нийт санал'}
                                    centerRender={centerRender}
                                >
                                    <Export enabled={true} />
                                    <Legend
                                        orientation="horizontal"
                                        itemTextPosition="right"
                                        horizontalAlignment="center"
                                        verticalAlignment="bottom"
                                        columnCount={3}
                                        markerRender={markerTemplate}
                                    />
                                    <Series argumentField="is_liked" valueField="count">
                                        <Label visible={true} position="columns">
                                            <Connector visible={true} />
                                        </Label>
                                    </Series>
                                    <Tooltip
                                        zIndex={1000}
                                        enabled={true}
                                        customizeTooltip={customizeTooltipType}
                                        font={{ color: '#fff' }}
                                        color="#555"
                                        border={{ visible: false }}
                                        location="edge"
                                    />
                                </PieChart>
                            </div>
                        }
                    </div>
                    :
                    <EmptyData />
            }
        </div>
    )
}

export default OtherFeedbackList