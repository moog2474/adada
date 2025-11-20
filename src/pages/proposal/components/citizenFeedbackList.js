import { useState, useEffect, useRef, useContext } from 'react'
import CitizenFeedbackService from '../../../services/api/citizenFeedback'
import DataGrid, { Column, Paging, Toolbar, Item, Scrolling, HeaderFilter } from 'devextreme-react/data-grid'
import { Button } from 'devextreme-react';
import styled from 'styled-components';
import LoadPanelComponent from '../../../components/LoadPanelComponent';
import EmptyData from '../../budget/components/empty';
import { chartGradient, formatDate, HeaderFilterText } from '../../../util';
import PieChart, {
    Legend,
    Series,
    Label,
    Connector,
    Tooltip,
    Export
} from 'devextreme-react/pie-chart';
import { Workbook } from "exceljs";
import { saveAs } from "file-saver-es";
import { UserContext } from '../../../hooks/UserContext';
import { exportDataGrid } from 'devextreme/excel_exporter';
import moment from 'moment';
import { BsFiletypeXls } from 'react-icons/bs';
import { FaUser } from 'react-icons/fa';

const ProjectButton = styled(Button)`
 padding: 0.2rem !important;
  background-color: white !important;
  outline: none !important;
  cursor: pointer;
  border: none !important;
  border-radius: 6px !important;
  color: black !important;
  font-weight: 600;
 &.like {
    color: #DEDEDE !important;
    &.activated{
      color: #50c687 !important
    }

  }
  &.dislike {
    color: #DEDEDE !important;
    &.activated{
      color: #f66160 !important
    }
  }

  &.comment {
    color: #DEDEDE !important;
    &.activated{
      color: #5575c2 !important
    }
  }
  .dx-button-content {
    padding: 0 !important;
  }
  transition: 0.3s ease;
  svg {
    font-size: 1.2rem;
  }
  `

const CitizenFeedbackList = (props) => {
    const dataGridRef = useRef(null)
    const { user } = useContext(UserContext)
    const { createdYear } = props
    const [citizens, setCitizens] = useState([])
    const [amounts, setAmounts] = useState([])
    const [counts, setCounts] = useState([])
    const [agendas, setAgendas] = useState([])
    const [comments, setComments] = useState([])
    const [loading, setLoading] = useState(false)


    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [res1, res2, res3] = await Promise.allSettled([
                CitizenFeedbackService.getCitizenFeedbackByOrg(createdYear),
                CitizenFeedbackService.getCountOfLikes(createdYear),
                CitizenFeedbackService.getTopAgendas(createdYear)
            ]);

            if (res1.status === 'fulfilled' && res1.value.code === 200) {
                const data = res1.value.data;
                setCitizens(data.feedbacks || []);
                setAmounts(data.amounts[0] || []);
                setComments(data.comments || [])
            }
            const handleResult = (res, setter, def = []) => {
                (res.status === 'fulfilled' && res.value.code === 200) ? setter(res.value.data) : setter(def)
            };
            handleResult(res2, setCounts);
            handleResult(res3, setAgendas);


        } catch (err) {
            console.error("Unexpected error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setComments([])
        setCitizens([])
        setAmounts([])
        setCounts([])
        setAgendas([])
        fetchAllData();
    }, [createdYear]);


    const onCellPrepared = (e) => {
        let elem = e.cellElement
        if (e.rowType === 'header') {
            elem.setAttribute('style', `text-align: center; border-color: #d4dcec; font-size: 12px; font-family: 'Segoe UI'; background-color: #EEF0F4; color: #15186A; font-weight: bold; vertical-align: middle`)
        } else if (e.rowType === 'group') {
            e.column.caption = ``
            elem.style.color = "black"
            elem.style.backgroundColor = "#fafafaff"
            elem.style.fontSize = "12px"
            elem.style.borderColor = "#D4DCEC"
        } else if (e.rowType === 'data' ){
            if(e.column.dataField === 'is_liked'){
                if(e.value === 'Дэмжсэн'){
                    e.cellElement.setAttribute('style', 'color: #50c687; font-weight: bold; text-align: center;') 
                } else if (e.value === 'Дэмжээгүй'){
                    e.cellElement.setAttribute('style', 'color: #f66160; font-weight: bold; text-align: center;') 
                }
            } else if (e.column.dataField === 'comment'){
                e.cellElement.setAttribute('style', 'text-align: justify; padding: 10px')
            }
              
        }
    }

    const centerRender = (pieChart) => {
        let totalValue = pieChart.getAllSeries()[0].getAllPoints().reduce((s, p) => s + p.originalValue, 0);
        return (
            <text textAnchor="middle" style={{ fontWeight: 600, fontFamily: 'Segoe UI', fontSize: 16 }}>
                <tspan x="0" dy="0">{totalValue} </tspan>
            </text>
        );
    }
    const customizeTooltipType = (arg) => {
        return {
            html: `<span class="tooltip-series-name">${arg.argumentText}: </span>${arg.value}`
        };
    }
    const customizeTooltipType1 = (arg) => {
        const d = agendas.filter(el => el.agenda_name === arg.argumentText)
        const like_p = ((Number(d[0].like_count) * 100) / arg.value).toFixed(2)
        const dislike_p = ((Number(d[0].dislike_count) * 100) / arg.value).toFixed(2)
        return {

            html: `<div class="tooltip-header">
                                <span class="tooltip-series-name">${arg.argumentText}</span>
                                <span>${arg.value}</span>
                                </div>
                                <hr/>
                                <span class="tooltip-series-name">Дэмжсэн: </span> ${d[0].like_count} <span class="tooltip-series-name">(${like_p}%)</span><br/>
                                <span class="tooltip-series-name">Дэмжээгүй: </span> ${d[0].dislike_count} <span class="tooltip-series-name">(${dislike_p}%)</span><br/>
            `
        };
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

    const onExporting = (e) => {
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet('Main sheet');
        worksheet.columns = [
            { width: 10 }, { width: 40 }, { width: 30 }, { width: 30 }, { width: 100 }, { width: 30 }, { width: 15 }, { width: 30 }
        ];
        exportDataGrid({
            component: e.component,
            worksheet,
            autoFilterEnabled: true,
            keepColumnWidths: false,
            topLeftCell: { row: 6, column: 2 },
            customizeCell: ({ gridCell, excelCell }) => {
                if (gridCell.rowType === 'header') {
                    excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF0F4' } };
                    excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8 };
                }
                if (gridCell.rowType === 'group') {
                    if (gridCell.groupIndex === 0) {
                        excelCell.font = { color: { argb: '2C77FF' }, name: 'Segoe UI', size: 10, bold: true };
                        if (excelCell._column._number !== 2) excelCell.alignment = { horizontal: 'right' };
                    }
                    if (gridCell.column && gridCell.column.dataField === 'agenda_name') {
                        excelCell.value = `${gridCell.value}`;
                    }
                }
                if (gridCell.rowType === 'data') {
                    excelCell.font = { name: 'Segoe UI', size: 8 };
                    if (gridCell.column.dataField === 'is_liked') {
                        if (gridCell.value === 1) {
                            excelCell.value = 'Дэмжсэн';
                        } else if (gridCell.value === 0) {
                            excelCell.value = 'Дэмжээгүй';
                        } else {
                            excelCell.value = '';
                        }
                    }
                }
            },
        }).then(() => {
            Object.assign(worksheet.getRow(1).getCell(1), {
                value: 'Гарчиг:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(1).getCell(2), {
                value: `${createdYear + 1} оны төсвийн саналд өгсөн иргэдийн санал`,
                font: { name: 'Arial', size: 8, 'bold': true, color: { argb: '0070c0' } },
            })
            Object.assign(worksheet.getRow(2).getCell(1), {
                value: 'Байгууллага:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(2).getCell(2), {
                value: user.organization.name,
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(1), {
                value: 'Хэрэглэгч:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(3).getCell(2), {
                value: `${user.last_name.slice(0, 1)}. ${user.first_name}, ${user.position_name}`,
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(1), {
                value: 'Огноо:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(4).getCell(2), {
                value: new moment().locale('mn').format('lll'),
                font: { name: 'Arial', size: 8 },
            })
        }).then(() => {
            workbook.xlsx.writeBuffer().then((buffer) => {
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `OG-${createdYear} оны иргэдийн санал` + "-" + formatDate(new Date()) + ".xlsx");
            });
        });
        e.cancel = true;
    }


    const groupCell = (e) => {
        return <div className='d-flex' style={{ gap: 20 }}>
            <span style={{ color: 'blue' }}>{e.data.displayValue}</span>
        </div>
    }
    return (
        <div>
            <LoadPanelComponent visible={loading} position={{ of: '#citizenFeedbackWrapper' }} />
            <div id="citizenFeedbackWrapper">
                <div style={{ padding: 10 }}>
                    {citizens.length > 0 ?
                        <div>
                             <div style={{
                        display: "flex",
                        justifyContent: 'space-between',
                        width: "100%",
                        gap: "10px",
                        padding: 10,
                        margin: '10px 0',
                        borderRadius: 8,
                        border: '1px solid #DEDEDE'
                    }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span>Санал асуулгад оролцсон иргэдийн тоо - <b> {amounts?.people_count || 0}</b></span>
                            <span>Нийт хөтөлбөр - <b>{amounts?.agenda_count || 0}</b></span>

                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end' }}>
                            <span>Санал зөвлөмж бичсэн - <b>{amounts?.comment_count || 0}</b></span>
                            <span>Хөтөлбөрийг дэмжсэн - <b>{amounts?.like_count || 0}</b></span>
                            <span>Хөтөлбөрийг дэмжээгүй - <b>{amounts?.dislike_count || 0}</b></span>

                        </div>
                    </div>
                            <DataGrid
                                ref={dataGridRef}
                                showBorders={true}
                                showColumnLines={true}
                                showRowLines={true}
                                dataSource={citizens}
                                onCellPrepared={onCellPrepared}
                                wordWrapEnabled={true}
                                allowColumnResizing
                                onExporting={onExporting}
                                height='60vh'
                            >
                                <HeaderFilter visible={true} texts={HeaderFilterText}/>
                                <Paging enabled={false} />
                                <Scrolling columnRenderingMode="virtual" showScrollbar='always' />
                                <Toolbar>
                                    <Item name="exportButton"
                                        render={(e) => {
                                            return <Button
                                                onClick={e.options.onClick}
                                                icon="xlsxfile"
                                                render={() => {
                                                    return <BsFiletypeXls size={"1rem"} color="#172B4D" />
                                                }}
                                                hint="Export table to excel"
                                                style={{ color: "red" }}>
                                            </Button>
                                        }}
                                    />


                                </Toolbar>
                                <Export enabled={true} allowExportSelectedData={false} />

                                <Column groupIndex={0} dataField='agenda_name' caption='Дэд хөтөлбөр' groupCellComponent={groupCell} sortingMethod={(a, b) => {
                                    const order = citizens.map(c => c.agenda_name);
                                    return order.indexOf(a) - order.indexOf(b);
                                }} />
                                <Column alignment='center' dataField='last_name' caption='Овог' width={200} />
                                <Column alignment='center' dataField='first_name' caption='Нэр' width={200} />
                                <Column alignment='center' dataField='comment' caption='Санал' />
                                <Column alignment='center' dataField='is_liked' caption='Дэмжсэн эсэх' width={150}/>
                                <Column alignment='center' dataField='date' caption='Огноо' width={150} />
                            </DataGrid>
                        </div>
                        :
                        <EmptyData />
                    }
                </div>
                <div style={{ display: 'flex', margin: 5, justifyContent: 'space-between' }}>
                    <div className="card" style={{ width: 'calc(50% - 5px)' }}>
                        {counts && counts.length === 0 ?
                            <EmptyData />
                            :
                            <PieChart
                                id="pie"
                                type="doughnut"
                                palette={chartGradient}
                                resolveLabelOverlapping="shift"
                                dataSource={counts}
                                title={'Дэмжсэн эсэх'}
                                centerRender={centerRender}
                            >
                                <Export enabled={true}
                                />
                                <Legend
                                    orientation="horizontal"
                                    itemTextPosition="right"
                                    horizontalAlignment="center"
                                    verticalAlignment="bottom"
                                    columnCount={3}
                                    markerRender={markerTemplate}
                                />
                                <Series argumentField="liked_status"
                                    valueField='count'>
                                    <Label visible={true} position="columns" customizeText={(pointInfo) => {
                                        return `${pointInfo.value}  ( ${pointInfo.percentText})`;
                                    }}>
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

                                ></Tooltip>
                            </PieChart>
                        }

                    </div>
                    <div className='card' style={{ width: 'calc(50% - 5px)' }}>
                        {agendas && agendas.length === 0 ?
                            <EmptyData />
                            :
                            <PieChart
                                id="pie"
                                type="doughnut"
                                palette={chartGradient}
                                resolveLabelOverlapping="shift"
                                dataSource={agendas}
                                centerRender={centerRender}
                                title={'Нийт хөтөлбөрт өгсөн саналын тоо'}
                            >
                                <Export enabled={true}
                                />
                                <Legend
                                    visible={false} />
                                <Series argumentField="agenda_name"
                                    valueField='count' >
                                    <Label visible={true} position="columns" customizeText={(pointInfo) => {
                                        return `${pointInfo.value}  ( ${pointInfo.percentText})`;
                                    }}>
                                        <Connector visible={true} />
                                    </Label>
                                </Series>
                                <Tooltip
                                    zIndex={1000}
                                    enabled={true}
                                    customizeTooltip={customizeTooltipType1}
                                    font={{ color: '#fff' }}
                                    color="#555"
                                    border={{ visible: false }}
                                    location="edge"
                                ></Tooltip>
                            </PieChart>
                        }
                    </div>
                </div>
                <div className='card' style={{ display: 'flex', gap: 10, margin: 10, padding: 10 }}>
                    <div style={{width: '100%'}}>
                        {comments.length > 0 && <div style={{ display: 'flex', flexDirection: 'column', gap: 10,height: 400, overflowY: 'auto' }}>
                            <span style={{ position: 'sticky', top: 0, fontSize: 16, background: 'white', zIndex: 1, fontWeight: 600, fontSize: 20, paddingBottom: 10 }}> Санал зөвлөмж - {comments?.length ?? 0}</span>
                            {comments
                                .map((e, index) => (
                                    <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'start', border: '1px solid #DEDEDE', textAlign: 'justify', borderRadius: 8, padding: '10px 20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'baseline' }}>
                                            <div style={{display: 'flex', gap: 5, alignItems: 'center'}}>
                                            <FaUser size={18} color='#dedede' />
                                            <i style={{ color: '#003696', textTransform: 'capitalize' }}>{e.user}</i>
                                            </div>
                                            <span style={{fontSize: 10, fontStyle: 'italic'}}>{e.updatedAt}</span>
                                        </div>
                                        <div>{e.comment}</div>
                                    </div>
                                ))}
                        </div>}
                    </div>
                </div>
            </div>

        </div>
    )
}

export default CitizenFeedbackList