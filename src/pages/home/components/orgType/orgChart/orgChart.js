/*
import React, {useEffect, useState, useContext, useRef} from 'react';
import OrgChart from '@balkangraph/orgchart.js';
import OrgHome from '../orgDetails/home';
import Popup, {Position} from "devextreme-react/popup";
import OrganizationService from "../../../../../services/api/organization";
import MyChart from "./myChart";
import {useHistory} from "react-router-dom";
import './orgChart.css';
import Conference from "../orgDetails/conference";
import BankAccount from "../orgDetails/bankAccount";
import StructureInfoPopup from "../../AddStructureInfo/StructureInfoPopup";
// export default class extends OrgChart
export default function OrgChartStructure(props) {
    //
    // constructor(props) {
    //     super(props);
    //     this.divRef = React.createRef();
    //     this.state = {
    //         visible: false
    //     }
    // }
    const divRef = React.useRef();
    const editFormRef = React.useRef()
    const [visible, setVisible] = useState(false);
    const [visibleStructure, setVisibleStructure] = useState(false);
    const [visibleBank, setVisibleBank] = useState(false);
    const [visibleConference, setVisibleConference] = useState(false);
    const [nodeId, setNodeId] = useState(null);
    const [nodeList, setNodesList] = useState([]);
    const history = useHistory();

    useEffect(() => {
        setTimeout(
            chartFunction
            , 100);
    }, [props.nodes]);

    const chartFunction = () => {
        var colors = ["#FFCA28", "#F57C00", "#039be5"];

        // OrgChart.templates.olivia.node = '<rect x="0" y="0" height="{h}" width="{w}" fill="' + colors[0] + '" stroke-width="1" stroke="#aeaeae" rx="5" ry="5"></rect>';
        OrgChart.templates.ula.size = [400, 150];
        OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="0" y="0" width="400" height="153" fill="#039BE5"></rect></g>';
        OrgChart.templates.ula.node += '<g class="svg-btn123"><rect  x="0" y="3" width="400" height="151" fill="#FFFFF"></rect></g>';

        OrgChart.templates.ula.field_0 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 14px;font-weight: bold;" fill="#757575" x="105" y="40" text-anchor="left">{val}</text>';

        // OrgChart.templates.ula.img_1 += '<g class="svg-btn1"><image preserveAspectRatio="xMidYMid slice" xlink:href="{var}" x="105" y="100" width="30" height="30"></image></g>'
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="100" y="95" width="40" height="40" ></rect></g>';
        //
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="155" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        // OrgChart.templates.ula.img_2 += '<g class="svg-btn2"><image preserveAspectRatio="xMidYMid slice" xlink:href="{var}" x="160" y="100" width="30" height="30"></image></g>'
        //
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="215" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        // OrgChart.templates.ula.img_3 += '<g class="svg-btn3"><image preserveAspectRatio="xMidYMid slice" xlink:href="{var}" x="220" y="100" width="30" height="30"></image></g>'
        //
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="275" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        // OrgChart.templates.ula.img_4 += '<g class="svg-btn4"><image preserveAspectRatio="xMidYMid slice" xlink:href="{var}" x="280" y="100" width="30" height="30"></image></g>'
        //
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="335" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        // OrgChart.templates.ula.img_5 += '<g class="svg-btn5"><image preserveAspectRatio="xMidYMid slice" xlink:href="{var}" x="340" y="100" width="30" height="30"></image></g>'

        OrgChart.templates.ula.img_1 += '<g class="svg-btn1"><image preserveAspectRatio="xMidYMid slice" xlink:href="/static/media/home.fdc8f8c0.svg" x="105" y="100" width="30" height="30"></image></g>'
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="100" y="95" width="40" height="40" ></rect></g>';

        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="155" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        OrgChart.templates.ula.img_2 += '<g class="svg-btn2"><image preserveAspectRatio="xMidYMid slice" xlink:href="/static/media/balance.955664ad.svg" x="160" y="100" width="30" height="30"></image></g>'

        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="215" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        OrgChart.templates.ula.img_3 += '<g class="svg-btn3"><image preserveAspectRatio="xMidYMid slice" xlink:href="/static/media/call.4b6f9c53.svg" x="220" y="100" width="30" height="30"></image></g>'

        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="275" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        OrgChart.templates.ula.img_4 += '<g class="svg-btn4"><image preserveAspectRatio="xMidYMid slice" xlink:href="/static/media/structure.ece6372e.svg" x="280" y="100" width="30" height="30"></image></g>'

        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="335" y="95" width="40" height="40" fill="#F3F3F3"></rect></g>';
        OrgChart.templates.ula.img_5 += '<g class="svg-btn5"><image preserveAspectRatio="xMidYMid slice" xlink:href="/static/media/conference.409029b8.svg" x="340" y="100" width="30" height="30"></image></g>'

        // OrgChart.templates.color0 = Object.assign({}, OrgChart.templates.ana);
        // OrgChart.templates.color0.node = '<rect x="0" y="0" height="{h}" width="{w}" fill="' + colors[0] + '" stroke-width="1" stroke="#aeaeae" rx="5" ry="5"></rect>';
        // OrgChart.templates.color1 = Object.assign({}, OrgChart.templates.ana);
        // OrgChart.templates.color1.node = '<rect x="0" y="0" height="{h}" width="{w}" fill="' + colors[1] + '" stroke-width="1" stroke="#aeaeae" rx="5" ry="5"></rect>';
        // OrgChart.templates.color2 = Object.assign({}, OrgChart.templates.ana);
        // OrgChart.templates.color2.node = '<rect x="0" y="0" height="{h}" width="{w}" fill="' + colors[2] + '" stroke-width="1" stroke="#aeaeae" rx="5" ry="5"></rect>';
        // OrgChart.templates.color1Group = Object.assign({}, OrgChart.templates.group);
        // OrgChart.templates.color1Group.node = '<rect rx="50" ry="50" x="0" y="0" height="{h}" width="{w}" fill="' + colors[1] + '" stroke-width="0"></rect>';
        // OrgChart.templates.color2Group = Object.assign({}, OrgChart.templates.group);
        // OrgChart.templates.color2Group.node = '<rect rx="50" ry="50" x="0" y="0" height="{h}" width="{w}" fill="' + colors[2] + '" stroke-width="0"></rect>';

        let editForm = function () {
            this.nodeId = null;
        };

        editForm.prototype.init = function (obj) {
            return null;
        };

        editForm.prototype.show = function (nodeId) {
        };

        editForm.prototype.hide = function () {
        };

        editFormRef.current = new editForm();

        let chart = new OrgChart(divRef.current , {
            template: "ula",
            enableSearch: false,
            // align:OrgChart.align.left,
            paddingLeft: 20,
            enableKeyNavigation: true,
            enableDragDrop: false,
            // nodes: this.props.nodes,
            layout: OrgChart.tree,
            orientation: OrgChart.orientation.left,
            toolbar: {
                // layout: true,
                zoom: true,
                fit: true,
                expandAll: true
            },
            mouseScrool: OrgChart.action.none,
            collapse: {
                level: 2
            },
            nodeBinding: {
                field_0: "state_structure_name",
                field_1: "title",
                img_0: "logo",
                img_1: "photo2",
                img_2: "photo3",
                img_3: "photo4",
                img_4: "photo5",
                img_5: "photo6",
            },
            scaleInitial: OrgChart.match.boundary,
            tags: {
                "color1Group": {
                    template: "color1Group",
                },
                "color2Group": {
                    template: "color2Group",
                },
                "color1": {
                    template: "color1",
                },
                "color2": {
                    template: "color2",
                },
            },
            editUI: editFormRef.current
        });

        chart.on('redraw', function () {
            let btn1 = document.querySelectorAll('.svg-btn1');
            let btn2 = document.querySelectorAll('.svg-btn2');
            let btn3 = document.querySelectorAll('.svg-btn3');
            let btn4 = document.querySelectorAll('.svg-btn4');
            let btn5 = document.querySelectorAll('.svg-btn5');
            for (let i = 0; i < btn1.length; i++) {
                btn1[i].addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // alert("My logic goes here for node with id: " + this.parentNode.getAttribute('data-n-id'));
                    console.log("Alert button number one", this.parentNode.getAttribute('data-n-id'));
                    setVisible(true);
                    setNodeId(this.parentNode.getAttribute('data-n-id'));
                });
            }
            for (let i = 0; i < btn2.length; i++) {
                btn2[i].addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // alert("My logic goes here for node with id: " + this.parentNode.getAttribute('data-n-id'));
                    console.log("Alert button number two");
                    setNodeId(this.parentNode.getAttribute('data-n-id'));
                    changeLocation(this.parentNode.getAttribute('data-n-id'));
                });
            }
            for (let i = 0; i < btn3.length; i++) {
                btn3[i].addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // alert("My logic goes here for node with id: " + this.parentNode.getAttribute('data-n-id'));
                    console.log("Alert button number three");
                    setVisibleBank(true);
                    setNodeId(this.parentNode.getAttribute('data-n-id'));
                });
            }
            for (let i = 0; i < btn4.length; i++) {
                btn4[i].addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // alert("My logic goes here for node with id: " + this.parentNode.getAttribute('data-n-id'));
                    console.log("Alert button number four");
                    setNodeId(this.parentNode.getAttribute('data-n-id'));
                    getStructure(this.parentNode.getAttribute('data-n-id'));
                });
            }
            for (let i = 0; i < btn5.length; i++) {
                btn5[i].addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // alert("My logic goes here for node with id: " + this.parentNode.getAttribute('data-n-id'));
                    console.log("Alert button number five");
                    setVisibleConference(true);
                    setNodeId(this.parentNode.getAttribute('data-n-id'));
                });
            }
        });

        chart.load(props.nodes);
    }

    const getStructure = async (id) => {
        setNodesList([]);
        console.log("show id: ", id);
        const res = await OrganizationService.getOrgStructure(id);
        res.data.forEach(element => {
            element['pid'] = element.parent_id
            element['img'] = 'https://icons-for-free.com/iconfiles/png/512/user+icon-1320184287928049364.png'
            element['tags'] = ["company"]
        });

        setNodesList(res.data);
        setVisibleStructure(true);
    }

    const changeLocation = async (id) => {
        const location = {
            pathname: '/law',
        };
        history.push(location);
    }

    return (
        <div>
            <div className='chart-structure-popup'>
                <StructureInfoPopup />
            </div>
            <div id="tree" ref={divRef}></div>
            {nodeId &&
                <Popup
                    width={300}
                    height={450}
                    visible={visible}
                    title={`Ерөнхий мэдээлэл`}
                    onHiding={() => setVisible(false)}
                    resizeEnabled={true}
                    dragEnabled={true}
                    showTitle={true}
                    hideOnOutsideClick={true}
                    >
                    <div>
                        <OrgHome nodeId={nodeId}/>
                    </div>
                </Popup>
            }

            {nodeId &&
                <Popup
                    minWidth={300}
                    minHeight={600}
                    visible={visibleBank}
                    title={`Дансны мэдээлэл`}
                    onHiding={() => setVisibleBank(false)}
                    resizeEnabled={true}
                    dragEnabled={true}
                    showTitle={true}
                    hideOnOutsideClick={true}
                    >
                    <div>
                        <BankAccount nodeId={nodeId}/>
                    </div>
                </Popup>
            }

            {nodeId &&
                <Popup
                    minWidth={300}
                    minHeight={600}
                    visible={visibleConference}
                    title={`Хөтөлбөр, зориулалт`}
                    onHiding={() => setVisibleConference(false)}
                    resizeEnabled={true}
                    dragEnabled={true}
                    showTitle={true}
                    hideOnOutsideClick={true}
                    >
                    <div>
                        <Conference nodeId={nodeId}/>
                    </div>
                </Popup>
            }

            {nodeId && nodeList.length > 0 &&
                <Popup
                    minWidth={300}
                    minHeight={600}
                    visible={visibleStructure}
                    title={`Байгууллагын бүтэц `}
                    onHiding={() => setVisibleStructure(false)}
                    resizeEnabled={true}
                    dragEnabled={true}
                    showTitle={true}
                    hideOnOutsideClick={true}
                    >
                    <div>
                        <MyChart nodes={nodeList} />
                    </div>
                </Popup>
            }

        </div>
    );
}
*/
