/*
import React, {useState, useEffect, useContext} from 'react';
import OrgChart from '@balkangraph/orgchart.js';
import {Button} from 'devextreme-react/button';
import PersonalDetail from "../../personalDetail";
import {Link, useHistory} from "react-router-dom";
import {UserContext} from "../../../../../hooks/UserContext";

export default function OrganizationChart(props) {

    const [userType, setUserType] = useState(1);
    const [nodeId, setNodeId] = useState(null);
    const [positionOf, setPositionOf] = useState('center top');
    const [popupVisible, setPopupVisible] = useState(false);
    const [currentEmployee, setCurrentEmployee] = useState({});
    const divRef = React.useRef();
    const editFormRef = React.useRef();
    const history = useHistory();
    const {user} = useContext(UserContext);

    useEffect(() => {
        setTimeout(
            chartFunction
            , 100);
    }, [props.nodes]);

    const chartFunction = () => {
        OrgChart.templates.myTemplate = Object.assign({}, OrgChart.templates.olivia);

        OrgChart.templates.company = Object.assign({}, OrgChart.templates.olivia);
        OrgChart.templates.company.size = [400, 150];

        OrgChart.templates.myTemplate.size = [125, 170];
        OrgChart.templates.myTemplate.node = '<rect x="0" y="0" height="170" width="125" fill="#ffffff" stroke-width="1" stroke="#aeaeae" rx="5" ry="5"></rect>';

        // OrgChart.templates.company.field_0 = '<text width="250" data-text-overflow="multiline" style="font-size: 13px;font-weight: bold;" fill="#2D2D2D" x="105" y="40" text-anchor="left">{val}</text>';
        OrgChart.templates.company.field_0 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 14px;font-weight: bold;" fill="#757575" x="105" y="40" text-anchor="left">{val}</text>';
        OrgChart.templates.company.field_1 = '<text width="200" data-text-overflow="multiline"  style="font-size: 14px;" fill="#2D2D2D" x="105" y="140" text-anchor="right">{val}</text>';

        OrgChart.templates.myTemplate.img_0 = '<clipPath id="{randId}"><circle cx="60" cy="37" r="30"></circle></clipPath><image preserveAspectRatio="xMidYMid slice" clip-path="url(#{randId})" xlink:href="{val}" x="30" y="7"  width="60" height="60"></image>';


        OrgChart.templates.myTemplate.plus = '<circle cx="15" cy="15" r="15" fill="#57B6F1" stroke="#ffffff" stroke-width="1"></circle>'
            + '<line x1="4" y1="15" x2="26" y2="15" stroke-width="1" stroke="#ffffff"></line>'
            + '<line x1="15" y1="4" x2="15" y2="26" stroke-width="1" stroke="#ffffff"></line>';
        OrgChart.templates.myTemplate.minus = '<circle cx="15" cy="15" r="15" fill="#37D8BF" stroke="#ffffff" stroke-width="1"></circle>'
            + '<line x1="4" y1="15" x2="26" y2="15" stroke-width="1" stroke="#ffffff"></line>';
        OrgChart.templates.noMenuTemplate = Object.assign({}, OrgChart.templates.olivia);
        OrgChart.templates.noMenuTemplate.nodeMenuButton =  '';
        OrgChart.templates.subLevel.link = '<path stroke-linejoin="round" stroke="#aeaeae" stroke-width="1px" fill="none" d="{rounded}" />';

        let editForm = function () {
            this.nodeId = null;
        };

        // editForm = editForm.bind(this);

        editForm.prototype.init = function (obj) {
            var that = this;
            this.obj = obj;
            this.editForm = document.getElementById("editForm");
            this.emailInput = document.getElementById("email");
            this.addressInput = document.getElementById("address");
            this.phone1Input = document.getElementById("phone1");
            this.phone2Input = document.getElementById("phone2");
            this.imgInput = document.getElementById("img");
            this.nameInput = document.getElementById("name");
            // this.titleInput = document.getElementById("title");
            this.cancelButton = document.getElementById("close");

            this.cancelButton.addEventListener("click", function () {
                that.hide();
            });
        };


        editForm.prototype.show = function (nodeId) {
            this.nodeId = nodeId;
            let left = document.body.offsetWidth / 2 - 150;

            let node = chart.get(nodeId);
            if (!node) return;
            this.emailInput.innerHTML = node.email ? node.email : "";
            this.addressInput.innerHTML = node.address ? node.address : "";
            this.phone1Input.innerHTML = node.phone1 ? node.phone1 : "";
            this.phone2Input.innerHTML = node.phone2 ? node.phone2 : "";
            this.imgInput.src = node.img ? node.img : "#";
            this.nameInput.innerHTML = node.name ? node.name : "";
            // this.titleInput.innerHTML = node.title ? node.title : "";

            this.editForm.style.display = "block";

            OrgChart.anim(this.editForm, {opacity: 0}, {opacity: 1}, 300, OrgChart.anim.inOutSin);
        };

        editForm.prototype.hide = function (showldUpdateTheNode) {
            let editForm = document.getElementById("editForm");
            editForm.style.display = "none";
            editForm.style.opacity = 0;
        };
        //
        // editForm.prototype.open = function () {
        //     this.editForm.style.display = "block";
        //     this.editForm.style.opacity = 1;
        // }
        // console.log("props data: ", props.nodes);

        editFormRef.current = new editForm();
        let chart = new OrgChart(divRef.current, {
            nodes: props.nodes,
            template: "olivia",
            enableDragDrop: false,
            layout: OrgChart.tree,
            toolbar: {
                layout: true,
                zoom: true,
                fit: true,
                expandAll: true
            },
            collapse: {
                level: 3
            },
            nodeBinding: {
                field_0: "state_structure_name",
                field_1: 'title',
                img_0: "img"
            },
            scaleInitial: 0.7,
            tags: {
                "sub level 0": {
                    subLevels: 0,
                },
                "sub level 1": {
                    subLevels: 1
                },
                "company": {
                    template: "company"
                },
            },
            editUI: editFormRef.current
        });

        // this.chart = chart;

        chart.on('expcollclick', function (sender, collapse, id, ids) {
            // if (!collapse) {
            //
            // }
            // var node = sender.getNode(id);
            // console.log("node: ", node);
        });

        chart.on('field', function(sender, args){
            if (args.name == "subLevel"){
                args.value = sender.get(args.node.id).tags[0];
            }
        });

        chart.on('click', tt);
    }

    const tt = (sender, args) => {
        if (args.node.id === 144) {
            setUserType(1);
        } else {
            setUserType(0);
        }
        setNodeId(args.node.id);
        handleChange(args.node.id);
    }

    function handleChange(event) {
        props.onChange(event);
    }

    const shouldComponentUpdate = () => {
        return false;
    }

    const hideInfo = () => {
        // this.setState({
        //     popupVisible: false
        // });
        setPopupVisible(false);
    }

    const sendEmail = () => {

    }

    const submitFile = () => {
        editFormRef.current.hide();
        if (user.org_id === nodeId) {
            const location = {
                pathname: '/worker',
            };
            history.push(location);
        } else {
            if (userType === 1) {
                setUserType(1);
            } else {
                setUserType(0);
            }
            setPopupVisible(true);
        }
    }

    const changeAddress = () => {
        const location = {
            pathname: '/worker',
        };
        history.push(location);
    }

    // render() {
        return (
            <div>
                <div style={{height: '100%', width: '100%'}} ref={divRef}></div>
                <div>
                    <div id="editForm" style={{ position: 'absolute', top: '20%', left: '50%',marginTop: "-50px", marginLeft: "-50px", opacity: 0,
                        textAlign: 'center', border: '1px solid #aeaeae', width: '300px', backgroundColor: '#fff', zIndex: 5000, borderRadius: '5px'}}>
                        <table style={{ margin: '10px', width: '280px', height: '350px' }}>
                            <tr>
                                <td colSpan="2" style={{textAlign: 'right'}}>
                                    <span id="close" style={{ fontWeight: 300, fontSize: 30, fontFamily: 'Arial', paddingTop: -10, cursor: 'pointer' }} >x</span>
                                </td>
                            </tr>
                            <tr colSpan="2">
                                <td colSpan="2" style={{  paddingBottom: 20, height: 50 }}>
                                    {/!*<table style={{ height: '100%', width: '100%' }}>*!/}
                                        <tr style={{ height: '30%' }}>
                                            <td style={{}}>
                                                <img id="img" src="" style={{width: '90px', borderRadius: '50px'}}/>
                                            </td>
                                        </tr>
                                        <tr style={{ height: '30%' }}>
                                            <td style={{ textAlign: 'center', paddingBottom: 50 }}>
                                                <div id="name" style={{fontSize: '20px', fontWeight: 'bold'}}></div>
                                                {/!*<div id="title"></div>*!/}
                                            </td>
                                        </tr>
                                    {/!*</table>*!/}
                                </td>
                            </tr>
                            {/!*<tr style={{ backgroundColor: 'red', width: '100%' }}>*!/}
                            {/!*    <td style={{ width: '100%' }}>*!/}
                            {/!*            <img id="img" src="" style={{width: '90px', borderRadius: '50px'}} />*!/}
                            {/!*    </td>*!/}
                            {/!*</tr>*!/}
                            {/!*<tr>*!/}
                            {/!*    <td style={{ textAlign: 'center', paddingBottom: 50 }}>*!/}
                            {/!*        <div id="name" style={{fontSize: '20px', fontWeight: 'bold'}}></div>*!/}
                            {/!*    </td>*!/}
                            {/!*</tr>*!/}
                            <tr>
                                <td>
                                    <svg style={{height: '24px', width: '24px' }} viewBox="0 0 512 512"
                                         xmlns="http://www.w3.org/2000/svg">
                                        <g>
                                            <path fill="#ccc" d="M467,61H45C20.218,61,0,81.196,0,106v300c0,24.72,20.128,45,45,45h422c24.72,0,45-20.128,45-45V106
              C512,81.28,491.872,61,467,61z M460.786,91L256.954,294.833L51.359,91H460.786z M30,399.788V112.069l144.479,143.24L30,399.788z
               M51.213,421l144.57-144.57l50.657,50.222c5.864,5.814,15.327,5.795,21.167-0.046L317,277.213L460.787,421H51.213z M482,399.787
              L338.213,256L482,112.212V399.787z"/>
                                        </g>
                                    </svg>
                                </td>
                                <td id="email" style={{color: '#37D8BF', textAlign: 'left', paddingLeft: '10px'}}></td>
                            </tr>

                            <tr>
                                <td>
                                    <svg style={{height: '24px', width: '24px'}} viewBox="0 0 512.021 512.021"
                                         xmlns="http://www.w3.org/2000/svg">
                                        <g>
                                            <path fill="#ccc"
                                                  d="m367.988 512.021c-16.528 0-32.916-2.922-48.941-8.744-70.598-25.646-136.128-67.416-189.508-120.795s-95.15-118.91-120.795-189.508c-8.241-22.688-10.673-46.108-7.226-69.612 3.229-22.016 11.757-43.389 24.663-61.809 12.963-18.501 30.245-33.889 49.977-44.5 21.042-11.315 44.009-17.053 68.265-17.053 7.544 0 14.064 5.271 15.645 12.647l25.114 117.199c1.137 5.307-.494 10.829-4.331 14.667l-42.913 42.912c40.482 80.486 106.17 146.174 186.656 186.656l42.912-42.913c3.838-3.837 9.361-5.466 14.667-4.331l117.199 25.114c7.377 1.581 12.647 8.101 12.647 15.645 0 24.256-5.738 47.224-17.054 68.266-10.611 19.732-25.999 37.014-44.5 49.977-18.419 12.906-39.792 21.434-61.809 24.663-6.899 1.013-13.797 1.518-20.668 1.519zm-236.349-479.321c-31.995 3.532-60.393 20.302-79.251 47.217-21.206 30.265-26.151 67.49-13.567 102.132 49.304 135.726 155.425 241.847 291.151 291.151 34.641 12.584 71.866 7.64 102.132-13.567 26.915-18.858 43.685-47.256 47.217-79.251l-95.341-20.43-44.816 44.816c-4.769 4.769-12.015 6.036-18.117 3.168-95.19-44.72-172.242-121.772-216.962-216.962-2.867-6.103-1.601-13.349 3.168-18.117l44.816-44.816z"/>
                                        </g>
                                    </svg>

                                </td>
                                <td style={{textAlign: 'left', paddingLeft: '10px'}}>
                                    <div id="phone1"></div>
                                    <div id="phone2"></div>
                                </td>
                            </tr>


                            <tr>
                                <td>
                                    <svg style={{height: '24px', width: '24px'}} viewBox="0 0 512 512"
                                         xmlns="http://www.w3.org/2000/svg">
                                        <g>
                                            <path fill="#ccc"
                                                  d="m256.001 512c-11.176 0-21.184-5.796-26.77-15.505-.059-.102-.116-.205-.173-.308l-126.962-232.386c-30.306-55.471-29.437-121.312 2.325-176.124 31.073-53.624 86.265-86.385 147.639-87.637 2.622-.054 5.258-.054 7.878 0 61.375 1.252 116.567 34.013 147.641 87.637 31.762 54.812 32.631 120.652 2.325 176.124l-126.962 232.386c-.057.103-.114.206-.173.308-5.585 9.708-15.592 15.505-26.768 15.505zm-.001-480c-1.099 0-2.195.011-3.289.033-50.099 1.022-95.185 27.821-120.604 71.688-26.107 45.055-26.829 99.162-1.93 144.736l125.823 230.3 125.822-230.299c24.899-45.575 24.178-99.682-1.931-144.737-25.419-43.866-70.505-70.666-120.604-71.688-1.091-.022-2.188-.033-3.287-.033z"/>
                                            <path fill="#ccc"
                                                  d="m256 232c-39.701 0-72-32.299-72-72s32.299-72 72-72 72 32.299 72 72-32.298 72-72 72zm0-112c-22.056 0-40 17.944-40 40s17.944 40 40 40 40-17.944 40-40-17.944-40-40-40z"/>
                                        </g>
                                    </svg>

                                </td>
                                <td id="address" style={{textAlign: 'left', paddingLeft: '10px'}}></td>
                            </tr>
                        </table>
                        <tr>
                            <td>
                                {/!*<div style={{ backgroundColor: '#5CB85C', height: 30, width: 100, alignItems: 'center', justifyContent: 'center',*!/}
                                {/!*marginBottom: 15, marginLeft: 30, paddingTop: 5 }}>*!/}
                                <div>
                                    {/!*<Link to={`/home`}>*!/}
                                        <Button
                                            height={40}
                                            width={'100%'}
                                            type="success"
                                            text="Дэлгэрэнгүй"
                                            onClick={() => {
                                                submitFile();
                                            }}
                                            style={{marginLeft: '25px', marginBottom: '20px'}}
                                        >


                                        </Button>

                                        {/!*<Button*!/}
                                        {/!*    height={40}*!/}
                                        {/!*    width={100}*!/}
                                        {/!*    type="default"*!/}
                                        {/!*    text="Үзэх"*!/}
                                        {/!*    onClick={() => {*!/}
                                        {/!*        changeAddress();*!/}
                                        {/!*    }}*!/}
                                        {/!*    style={{marginLeft: '25px', marginBottom: '20px'}}*!/}
                                        {/!*>*!/}
                                        {/!*</Button>*!/}
                                    {/!*</Link>*!/}
                                    {/!*<span id="open" style={{ fontSize: 12, fontFamily: 'Arial', paddingTop: -10, cursor: 'pointer', color: '#FFF' }} >Дэлгэрэнгүй</span>*!/}
                                </div>
                            </td>
                        </tr>
                    </div>




                    {popupVisible &&
                        <div style={{ zIndex: 50000 }}>
                            <PersonalDetail userType={userType} popupVisible={popupVisible} setHide={setPopupVisible} nodeId={nodeId}/>
                        </div>
                    }
                </div>
            </div>
        );
    }
// }*/
