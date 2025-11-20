import React, {useState, useEffect} from 'react';
import OrgChart from '@balkangraph/orgchart.js';
import exportIcon from '../../../../../assets/imgs/icon/export.png';
import OrganizationService from "../../../../../services/api/organization";
import './orgChart.css';

export default function OrgChartTest(props) {
    const divRef = React.useRef()
    const editFormRef = React.useRef()
    const [enableDragDrop, setEnableDragDrop] = useState(false);

    useEffect(() => {
        // setTimeout(
          chartFunction()
          // , 100);
    }, [props.nodes])

    useEffect(() => {
        //console.log(props.user.roles[0].role_id)
        if ((props.user.roles[0].role_id === 1 || props.user.roles[0].role_id === 0) && !props.isHistory) {
            setEnableDragDrop(true);
            // divRef.current.load()
        }
    }, [props.user])

    const chartFunction = () => {
        // OrgChart.templates.ula.size = [394, 137];
        // OrgChart.templates.ula.node += '<g class="svg-btn"><rect  x="0" y="0" width="394" height="137" fill="#2A4565"></rect></g>';
        // OrgChart.templates.ula.node += '<g class="svg-btn123"><rect  x="0" y="1" width="394" height="136" fill="#FFFFFF"></rect></g>';
        // OrgChart.templates.ula.field_0 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 15px;font-weight: normal;" fill="#2E4765" x="125" y="30" text-anchor="left">{val}</text>';
        // OrgChart.templates.ula.field_1 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 20px;font-weight: bold;" fill="#2E4765" x="125" y="80" text-anchor="left">{val}</text>';
        // OrgChart.templates.ula.field_2 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 17px;font-weight: lighter;" fill="#2E4765" x="125" y="110" text-anchor="left">{val}</text>';
        // OrgChart.templates.ula.img_0 += '<g class="svg-btn123"><image preserveAspectRatio="xMidYMid slice" x="50" y="2" width="112" height="112"></image></g>'

        OrgChart.templates.ana.menuButton = '<div style="position:absolute;right:{p}px;top:{p}px; width:40px;height:40px;cursor:pointer" data-ctrl-menu=""  ><img width="40" height="40" src="' + exportIcon + '"/></div>';
        OrgChart.templates.ana.plus = '<circle cx="15" cy="15" r="15" fill="#ffffff" stroke="#aeaeae" stroke-width="1"></circle>'
            + '<text text-anchor="middle" style="font-size: 18px;cursor:pointer;" fill="#757575" x="15" y="22">{collapsed-children-count}</text>';
        OrgChart.templates.ana.field_0 = '<text data-width="230" data-text-overflow="multiline" style="font-size: 18px; text-transform: uppercase" font-weight="bold" fill="#ffffff" x="125" y="60" text-anchor="middle">{val}</text>';
        OrgChart.templates.ana.field_1 = '<text data-width="230" data-text-overflow="multiline-3-ellipsis" style="font-size: 14px;" x="125" y="80" fill="#ffffff" text-anchor="middle">{val}</text>';
        OrgChart.templates.ana.img_0 = '<clipPath id="{randId}"><circle cx="125" cy="10" fill="#000000" r="25"></circle></clipPath><image preserveAspectRatio="xMidYMid slice" clip-path="url(#{randId})" xlink:href="{val}" x="100" y="-15" width="50" height="50"></image>'

        // OrgChart.templates.department = Object.assign({}, OrgChart.templates.ana);
        // OrgChart.templates.department.field_0 = '<text style="font-size: 180px;" fill="#ecaf00" x="70" y="25" text-anchor="middle" data-width="260" data-text-overflow="multiline">{val}</text>';

        OrgChart.templates.department = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.department.size = [330, 50];
        // OrgChart.templates.department.node =
        //     '<rect x="0" y="0" width="330" height="50" fill="#ffffff" stroke-width="1" stroke="#aeaeae"></rect>';
        // OrgChart.templates.department.field_0 = '<text style="font-size: 50px;" fill="#aeaeae" x="165" y="30" text-anchor="middle">{val}</text>';
        // OrgChart.templates.department.field_1 = '<text style="font-size: 50px;" fill="#aeaeae" x="165" y="30" text-anchor="middle">{val}</text>';
        //
        // OrgChart.templates.department.img_0 = '<clipPath id="{randId}"><circle cx="60" cy="37" r="10"></circle></clipPath><image preserveAspectRatio="xMidYMid slice" clip-path="url(#{randId})" xlink:href="{val}" x="30" y="37"  width="20" height="20"></image>'
        OrgChart.templates.department.ripple = {
            radius: 0,
            color: "#F57C00",
            rect: null
        };

        OrgChart.templates.itTemplate = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.itTemplate.nodeMenuButton = "";
        OrgChart.templates.itTemplate.nodeCircleMenuButton = {
            radius: 18,
            x: 250,
            y: 60,
            color: '#fff',
            stroke: '#aeaeae'
        };

        OrgChart.templates.topManagement = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.topManagement.padding = [90, 20, 20, 20]
        OrgChart.templates.topManagement.field_0 = '<text data-text-overflow="multiline" data-width="290" style="font-size: 16px;" fill="#000000" x="145" y="25" text-anchor="middle">{val}</text>';

        OrgChart.templates.topManagementPerson = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.topManagementPerson.size = [250, 150];
        OrgChart.templates.topManagementPerson.img_0 = '<clipPath id="{randId}"><circle cx="125" cy="10" fill="#000000" r="45"></circle></clipPath><image preserveAspectRatio="xMidYMid slice" clip-path="url(#{randId})" xlink:href="{val}" x="80" y="-35" width="90" height="90"></image>'
            // '<image preserveAspectRatio="xMidYMid slice" xlink:href="{val}" x="80" y="-40" width="90" height="90"></image>'
        OrgChart.templates.topManagementPerson.field_0 = '<text data-text-overflow="multiline" data-width="230" style="font-size: 20px; text-transform: uppercase" font-weight="bold" fill="#000000" x="125" y="80" text-anchor="middle">{val}</text>';
        OrgChart.templates.topManagementPerson.field_1 = '<text data-width="230" data-text-overflow="multiline-3-ellipsis" style="font-size: 16px; text-transform: uppercase" x="125" y="110" fill="#ffffff" text-anchor="middle">{val}</text>';

        OrgChart.templates.mainTeam = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.mainTeam.padding = [70, 20, 20, 20]
        OrgChart.templates.mainTeam.field_0 = '<text data-text-overflow="multiline" data-width="290" style="font-size: 16px;" fill="#000000" x="145" y="25" text-anchor="middle">{val}</text>';

        OrgChart.templates.salesTeam = Object.assign({}, OrgChart.templates.ana);
        OrgChart.templates.salesTeam.padding = [70, 20, 20, 20]
        OrgChart.templates.salesTeam.field_0 = '<text data-text-overflow="multiline" data-width="290" style="font-size: 16px;" fill="#000000" x="145" y="25" text-anchor="middle">{val}</text>';

        // OrgChart.templates.invisibleGroup.padding = [20, 0, 0, 0];

        OrgChart.elements.hiddenElement = function (data, editElement, minWidth, readOnly) {
            let id = OrgChart.elements.generateId();
            return {
                html: ``,
                id: id,
                value: ''
            };
        };

        OrgChart.elements.multilineField = function(data, editElement, minWidth, readOnly) {
            let id = OrgChart.elements.generateId();
            // console.log('multiline data', data)
            let value = data[editElement.binding];
            if (value == undefined) value = '';
            if (readOnly && !value) {
                return {
                    html: ''
                };
            }
            //let rOnlyAttr = readOnly ? 'readonly' : '';
            //let rDisabledAttr = readOnly ? 'disabled' : '';

            let positionFileName = '';

            if (editElement.binding === 'position' && data['position_file_name']) {
                positionFileName = `<div class="orgchart-position-btn" style="cursor: pointer; margin-left: 10px; width: 20px; height: 20px; background-size: contain; background-image: url('data:image/png;base64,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')"></div>`;
            }

            return {
                html: `<div class="boc-form-field">
                        <div class="boc-input">
                            <label for="multiline${editElement.label}" class="hasval">${editElement.label}</label>
                            <div data-n-id="${data.position_file_name}" data-n-name="${data.name}" data-n-position="${data.position}" id="multiline${editElement.label}" style="padding: 24px 10px 2px 9px; color: #757575; font-size: 16px; line-height: 1.2; display: inline-flex">${value} ${positionFileName}</div>
                        </div>
                       </div>`,
                id: id,
                value: value
            }
        }

        /*let positionDescriptionIcon = `<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"  width="24" height="24"
            viewBox="0 0 512 512" style="enable-background:new 0 0 512 512;" xml:space="preserve">
            <g>
                <g>
                  <g>
                   <path fill="#fff" d="M281.408,434.944c1.365-0.853,2.496-2.048,3.328-3.413l13.952-23.253c1.835-3.051,2.027-6.827,0.491-10.048
                    c-1.877-3.947-3.093-8.085-3.605-12.309l-2.304-18.645c-1.237-9.493,0.981-19.179,6.165-27.307
                    c1.237-1.899,1.813-4.16,1.664-6.421c-0.085-1.387-0.128-2.688-0.128-3.819c0-21.76,8.085-58.987,62.208-63.915
                    c1.323-0.128,2.581-0.469,3.755-1.045c6.656-3.264,12.928-4.949,17.685-6.037c2.816-0.661,5.248-2.432,6.741-4.928l1.792-3.008
                    c0.981-1.664,1.493-3.541,1.493-5.461V10.667C394.645,4.779,389.867,0,383.979,0H149.312c-0.469,0-0.875,0.213-1.344,0.277
                    c-0.491,0.064-0.896,0.149-1.365,0.277c-1.835,0.491-3.541,1.28-4.843,2.581L13.781,131.115
                    c-1.301,1.301-2.091,3.008-2.603,4.843c-0.128,0.448-0.213,0.853-0.277,1.323c-0.021,0.469-0.235,0.896-0.235,1.387v320
                    c0,5.888,4.779,10.667,10.667,10.667h224.128c3.947,0,7.552-2.155,9.387-5.632C261.013,452.203,270.208,442.283,281.408,434.944z
                     M138.667,128H47.083l91.584-91.584V128z"/>
                   <path fill="#fff" d="M457.28,444.885l-32.021-8l-1.344-5.355c8.32-9.173,14.208-20.885,16.661-33.045c5.696-2.944,9.813-8.533,10.667-15.253
                    l2.304-18.56c0.704-5.632-1.024-11.307-4.757-15.573c-1.152-1.323-2.453-2.453-3.883-3.435l0.533-11.328l1.941-1.941
                    c5.504-5.845,12.928-18.325,1.173-36.331c-5.589-8.555-17.109-18.752-40.192-18.752c-6.784,0-22.123,0-37.013,9.344
                    c-43.904,1.536-49.067,25.195-49.067,43.072c0,3.52,0.619,10.112,1.237,15.616c-1.579,1.003-3.051,2.24-4.288,3.669
                    c-3.797,4.309-5.547,10.005-4.821,15.659l2.304,18.56c0.875,6.955,5.291,12.715,11.797,15.552
                    c2.389,11.627,7.979,22.891,15.765,31.829l-1.557,6.272l-32.021,8c-25.899,6.485-44.032,29.696-44.032,56.448
                    c0,5.888,4.779,10.667,10.667,10.667h213.333c5.888,0,10.667-4.8,10.667-10.688C501.333,474.581,483.2,451.371,457.28,444.885z"
                    />
                  </g>
                </g>
            </g>
        </svg>`;*/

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
        let chart = new OrgChart(divRef.current, {
            orderBy: {field: "order_no", desc: false},
            nodes: props.nodes,
            enableSearch: false,
            mouseScrool: OrgChart.none,
            template: "ana",
            enableDragDrop: true,
            assistantSeparation: 170,
            scaleInitial: 0.5,
            editForm: {
                generateElementsFromFields: false,
                readOnly: true,
                buttons: {
                    // positionDescription: {
                    //     icon: positionDescriptionIcon,
                    //     text: 'Албан тушаалын тодорхойлолт'
                    // },
                    pdf: null,
                    share: null
                },
                elements: [
                    // { type: 'hiddenElement', label: 'Нэр', binding: 'name'},
                    { type: 'textbox', label: 'Овог', binding: 'last_name'},
                    { type: 'textbox', label: 'Нэр', binding: 'first_name'},
                    { type: 'multilineField', label: 'Албан тушаал', binding: 'position'},
                    { type: 'textbox', label: 'Имэйл хаяг', binding: 'email'},
                    { type: 'textbox', label: 'Ажлын утас', binding: 'phone'},
                    { type: 'textbox', label: 'Гар утас', binding: 'mobile'},
                    { type: 'textbox', label: 'Зорилт', binding: 'goal' },
                    { type: 'multilineField', label: 'Зорилго', binding: 'purpose' }
                    // { type: 'hiddenElement', label: 'Зураг', binding: 'img'},
                    // { type: 'hiddenElement', label: 'Order No', binding: 'order_no'},
                    // { type: 'hiddenElement', label: 'Position file name', binding: 'position_file_name' }
                ]
            },
            // menu: {
            //     pdf: {
            //         text: "PDF файлаар татах",
            //         icon: OrgChart.icon.pdf(24, 24, '#7A7A7A'),
            //         // onClick: preview
            //     },
            //     png: {
            //         text: "PNG зургаар татах",
            //         icon: OrgChart.icon.png(24, 24, "#7A7A7A"),
            //         // onClick: png
            //     },
            //     csv: {
            //         text: "CSV файлаар татах" ,
            //         icon: OrgChart.icon.svg(24, 24, "#7A7A7A"),
            //     }
            // },
            align: OrgChart.ORIENTATION,
            toolbar: {
                fullScreen: true,
                zoom: true,
                fit: true,
                expandAll: true
            },
            nodeBinding: {
                field_0: "name",
                field_1: "position",
                img_0: "img"
            },
            tags: {
                "level0": {
                    subLevels: 0
                },
                "level1": {
                    subLevels: 1
                },
                "level2": {
                    subLevels: 2
                },
                "level3": {
                    subLevels: 3
                },
                "level4": {
                    subLevels: 4
                },
                "level5": {
                    subLevels: 5
                },
                "level6": {
                    subLevels: 6
                },
                "level7": {
                    subLevels: 7
                },
                "top-management": {
                    // template: "invisibleGroup",
                    template: "topManagement",
                    subTreeConfig: {
                        columns: 5,
                        orientation: OrgChart.normal,
                        collapse: {
                            level: 1
                        }
                    }
                },
                "top-management-person": {
                    template: "topManagementPerson"
                },
                "main-team": {
                    template: "mainTeam",
                    subTreeConfig: {
                        columns: 5,
                        layout: OrgChart.normal,
                        collapse: {
                            level: 1
                        },
                    },
                },
                "sales-team": {
                    template: "salesTeam",
                    subTreeConfig: {
                        columns: 5,
                        layout: OrgChart.normal,
                        collapse: {
                            level: 1
                        }
                    },
                },
                "department": {
                    template: "group"
                },
                // "it-team-member": {
                //     template: "itTemplate",
                // }
            },
            // clinks: [
            //     { from: 11, to: 18 }
            // ]
        });

        chart.on('exportstart', function(sender, args){
            args.styles += document.getElementById('exportStyle').outerHTML;
        });

        chart.editUI.on('button-click', function (sender, args) {
            if (args.name === 'positionDescription') {
                let data = chart.get(args.nodeId);
                console.log(data)
                props.positionDesc(data)
            }
        })

        chart.on('click', function(sender, args){
            // sender.editUI.show(args.node.id, true);  details mode

            if (typeof args.node.id === 'number') {
                sender.editUI.show(args.node.id, true);
            }

            if (typeof args.node.id === 'string') {
                let nodeId = args.node.id;
                let nodeIdNumber;

                // console.log('args',args)

                if (nodeId.includes('org')) {
                    nodeIdNumber = nodeId.replace(/\D/g, "");
                }
                console.log('call showOrgStructureAttributes', nodeIdNumber*1)
                props.showOrgStructureAttributes(nodeIdNumber*1);
            }

            // console.log(args.node.id, typeof args.node.id)
            return false; //to cansel the click event
        });

        chart.on("added", function (sender, id) {
            sender.editUI.show(id);
            // console.log('added', sender, id)
        });

        chart.on('drop', function (sender, draggedNodeId, droppedNodeId) {
            // console.log(props.user, !(props.user.roles[0].role_id === 1 || props.user.roles[0].role_id === 0))
            if (!(props.user.roles[0].role_id === 1 || props.user.roles[0].role_id === 0)) {
                return false;
            }

            // console.log('drag drop')

            let draNiOrg = draggedNodeId.toString().includes('org')
            let droNiOrg = droppedNodeId.toString().includes('org')

            if (draNiOrg && !droNiOrg) {
                return false;
            }

            let draggedNode = sender.getNode(draggedNodeId);
            let droppedNode = sender.getNode(droppedNodeId);

            OrganizationService.updateStructureAndWorker(draggedNodeId, droppedNodeId, droppedNode.stpid)

            if (droppedNode.tags.indexOf("department") !== -1 && draggedNode.tags.indexOf("department") === -1 || droppedNode.tags[0] === 'top-management' && draggedNode.stChildrenIds.length === 0) {
                let draggedNodeData = sender.get(draggedNode.id);
                draggedNodeData.pid = null;
                draggedNodeData.stpid = droppedNode.id;
                sender.updateNode(draggedNodeData);
                return false;
            }
        });

        chart.editUI.on('show', function () {

            setTimeout(function() {
                let btns = document.querySelectorAll('.orgchart-position-btn');
                // console.log('bnts', btns)
                for (let i = 0; i < btns.length; i++) {
                    btns[i].addEventListener('click', function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        let id = this.parentNode.getAttribute('data-n-id');
                        let name = this.parentNode.getAttribute('data-n-name');
                        let position = this.parentNode.getAttribute('data-n-position');
                        props.positionDesc({id, name, position})
                        // console.log('click')
                        // alert('click position profile :' + this.parentNode.getAttribute('data-n-id'));
                    })
                }
            }, 500);
        })
    }
    return (
      <div style={{height: '100%', width: '100%'}} ref={divRef}/>
    );
}
