import React, {useState, useEffect, createRef, useRef} from "react";
import OrgChart from '@balkangraph/orgchart.js';
import OrganizationService from "../../../../../services/api/organization";
import DataGrid, {Column} from "devextreme-react/data-grid";

export default function MyChart(props) {
    const divRef = React.useRef()
    const editFormRef = React.useRef()
    const [nodeId, setNodeId] = useState(null);
    const [data, setData] = useState([]);

    useEffect(() => {
        // console.log("my chart data: ", props.nodes)
        setTimeout(
            chartFunction
        , 10);
    }, []);

    const chartFunction = () => {
        OrgChart.templates.company = Object.assign({}, OrgChart.templates.olivia);
        OrgChart.templates.company.size = [400, 150];
        OrgChart.templates.company.color = "#F57C00";
        OrgChart.templates.company.field_0 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 18px;font-weight: bold;" fill="#2D2D2D" x="105" y="40" text-anchor="left">{val}</text>';
        OrgChart.templates.company.field_1 = '<text data-width="230" data-text-overflow="multiline"  style="font-size: 15px;" fill="#2D2D2D" x="105" y="60" text-anchor="right">{val}</text>';
        OrgChart.templates.company.field_2 = '<text data-width="230" data-text-overflow="multiline"  style="font-size: 14px;font-weight: bold;" fill="#2D2D2D" x="105" y="110" text-anchor="right">{val}</text>';

        let editForm = function () {
            this.nodeId = null;
        };

        editForm.prototype.init = function (obj) {
        };

        editForm.prototype.show = function (nodeId) {
        };

        editForm.prototype.hide = function (showldUpdateTheNode) {
        };

        // editFormRef.current = new editForm();
        //
        // let chart = new OrgChart(divRef.current , {
        //     nodes: props.nodes,
        //     template: "olivia",
        //     enableDragDrop: false,
        //     layout: OrgChart.tree,
        //     nodeBinding: {
        //         field_0: "name",
        //         field_1: "Title",
        //         img_0: "Photo"
        //     },
        //
        //     editUI: editFormRef.current
        // });

        editFormRef.current = new editForm();
        let chart = new OrgChart(divRef.current, {
            nodes: props.nodes,
            template: "olivia",
            enableDragDrop: false,
            layout: OrgChart.tree,
            orientation: OrgChart.orientation.left,
            nodeBinding: {
                field_0: "sur_name",
                field_1: 'position_name',
                field_2: 'name',
                img_0: "img"
            },
            mouseScrool: OrgChart.action.none,
            enableKeyNavigation: true,
            scaleInitial: OrgChart.match.boundary,
            align: OrgChart.align.orientation,
            toolbar: {
                layout: true,
                zoom: true,
                fit: true,
            },
            tags: {
                "company": {
                    template: "company"
                },
            },
            editUI: editFormRef.current
        });

        chart.on('click', tt);
    }

    const tt = (sender, args) => {
        // handleChange(args.node.id);
        getData(args.node.id);

    }

    const getData = async (id) => {
        const res = await OrganizationService.getOrgPositionDetail(id);
        setData(res.data);
    }

    // function handleChange(event) {
    //     props.onChange(event);
    // }

    const shouldComponentUpdate = () => {
        return false;
    }

    return (
        <div>
            {props.nodes.length > 0 ?
                <div ref={divRef}  />
                :
                <div>
                    <span>Дата хоосон байна</span>
                </div>
            }
            {props.nodes.length > 0 &&
                <div id="editPerson" style={{ position: 'absolute', padding: '15px', marginLeft: "-50px", zIndex: 5000, opacity: 0, display: 'none', backgroundColor: '#FFF',
                    width: '99%', height: '98%', border: '1px solid #aeaeae', top: '7%', left: '5%', right: '1%', marginTop: "-50px"}}>
                    <div style={{ width: '100%', textAlign: 'end' }}>
                        <span id="closePerson" style={{ fontWeight: 300, fontSize: 30, fontFamily: 'Arial', paddingTop: -10, cursor: 'pointer' }} >x</span>
                    </div>
                    {/*<div className="row"  style={{}}>*/}
                    {/*    <div className="col-4" style={{ width: '33%', textAlign: 'end' }}>*/}
                    {/*        <img id="imgPerson" src="" style={{height: '65%', width: '100%'}}/>*/}
                    {/*        <p id="titlePerson" style={{ marginTop: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}></p>*/}
                    {/*        <p id="namePerson" style={{ fontStyle: 'italic', paddingTop: 10 }}> </p>*/}
                    {/*    </div>*/}
                    {/*    <div className="col-8" style={{ width: '67%' }}>*/}
                    {/*        <div style={{ paddingLeft: '45px', textAlign: 'flex-start' }}>*/}
                    {/*            <div style={{ marginBottom: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}>ХОЛБОО БАРИХ МЭДЭЭЛЭЛ</div>*/}
                    {/*            <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>*/}
                    {/*                <p style={{ width: '30%' }}>*/}
                    {/*                    <span >Овог, нэр</span>*/}
                    {/*                </p>*/}
                    {/*                <p id="sur_name" style={{ width: '70%' }}> </p>*/}
                    {/*            </div>*/}
                    {/*            <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>*/}
                    {/*                <p style={{ width: '30%' }}>*/}
                    {/*                    <span>Албан тушаал</span>*/}
                    {/*                </p>*/}
                    {/*                /!*<p style={{ width: '70%'}}>*!/*/}
                    {/*                /!*    <span >Сайд</span>*!/*/}
                    {/*                /!*</p>*!/*/}
                    {/*                <p id="position_name" style={{ width: '70%' }}> </p>*/}
                    {/*            </div>*/}
                    {/*            <div className="row" style={{ borderBottom: '1px solid #eeeeee', lineHeight: '30px', paddingBottom: 5, paddingTop: 5 }}>*/}
                    {/*                <p style={{ width: '30%' }}>*/}
                    {/*                    <span>Утас</span>*/}
                    {/*                </p>*/}
                    {/*                <p style={{ width: '70%'}}>*/}
                    {/*                    <span >262204</span>*/}
                    {/*                </p>*/}
                    {/*            </div>*/}
                    {/*            <div style={{ marginTop: '15px', marginBottom: '15px', fontSize: '14px', fontWeight: 'bold', color: '#306ED6', textTransform: 'uppercase' }}>*/}
                    {/*                ХҮНС, ХӨДӨӨ АЖ АХУЙ, ХӨНГӨН ҮЙЛДВЭРИЙН САЙДЫН ТУХАЙ*/}
                    {/*            </div>*/}
                    {/*            <div style={{ maxHeight: '400px', overflowY: 'scroll' }}>*/}
                    {/*                <p style={{ textAlign: 'flex-start', paddingBottom: 10, paddingTop: 10}}>*/}
                    {/*                    <strong>Төгссөн сургууль:</strong>*/}
                    {/*                </p>*/}
                    {/*                <p>*/}
                    {/*                    1986 - 1996 онд Ховд аймгийн Мянгад сумын 10 жилийн дунд сургууль*/}
                    {/*                    <br/>*/}
                    {/*                    1996 - 2001 онд СЭЗДС, Эдийн засагч, бизнес судлаач"*/}
                    {/*                    <br/>*/}
                    {/*                    2006 - 2008 онд Удирдлагын академи, Удирдахуйн ухааны магистр*/}
                    {/*                </p>*/}
                    {/*                <p style={{ textAlign: 'flex-start', paddingBottom: 10, paddingTop: 10 }}>*/}
                    {/*                    <strong>Ажлын туршлага: </strong>*/}
                    {/*                </p>*/}
                    {/*                <p>*/}
                    {/*                    2001 - 2014 онд Хувийн хэвшилд Гүйцэтгэх захирал болон Ерөнхий захирал*/}
                    {/*                    <br/>*/}
                    {/*                    2015 - 2016 онд Сангийн яаманд Төсвийн Хөрөнгө Оруулалтын Газарын дарга*/}
                    {/*                    <br/>*/}
                    {/*                    2016 - 2019 онд Эрчим хүчний яамны Төрийн нарийн бичгийн дарга*/}
                    {/*                    <br/>*/}
                    {/*                    2019 - 2020 онд Төрийн өмчийн бодлого зохицуулалтын газрын Дарга*/}
                    {/*                    <br/>*/}
                    {/*                    2020 - оноос Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн Сайд*/}
                    {/*                </p>*/}
                    {/*            </div>*/}
                    {/*        </div>*/}
                    {/*    </div>*/}
                    {/*</div>*/}
                    {data.length > 0 &&
                        <DataGrid
                            id="ministry-data-grid-master"
                            dataSource={data}
                            allowColumnReordering={true}
                            rowAlternationEnabled={true}
                            columnAutoWidth={true}
                            showColumnLines={false}
                            showRowLines={true}
                            showBorders={true}
                            hoverStateEnabled={true}
                            keyExpr="id"
                            noDataText = 'Дата байхгүй байна.'
                        >
                            <Column dataField="name" caption={'Албан тушаалын нэр'}>
                            </Column>
                            <Column dataField="count" caption={'Албан тушаалын тоо'}>
                            </Column>
                        </DataGrid>
                    }
                </div>

            }
        </div>
    );
}

