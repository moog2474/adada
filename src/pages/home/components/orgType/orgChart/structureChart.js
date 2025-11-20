import React, { useEffect} from 'react';
import OrgChart from '@balkangraph/orgchart.js';

export default function StructureChart(props) {
    const divRef = React.useRef()
    const editFormRef = React.useRef()

    useEffect(() => {
        setTimeout(
            chartFunction
            , 100);
    }, []);

    const chartFunction = () => {
        OrgChart.templates.company = Object.assign({}, OrgChart.templates.olivia);
        OrgChart.templates.company.size = [400, 150];

        OrgChart.templates.company.field_0 = '<text width="250" text-overflow="multiline" style="font-size: 18px;font-weight: bold;" fill="#2D2D2D" x="105" y="40" text-anchor="left">{val}</text>';
        OrgChart.templates.company.field_1 = '<text width="200" text-overflow="multiline"  style="font-size: 15px;" fill="#2D2D2D" x="105" y="60" text-anchor="right">{val}</text>';
        OrgChart.templates.company.field_2 = '<text width="250" text-overflow="multiline"  style="font-size: 14px;font-weight: bold;" fill="#2D2D2D" x="105" y="110" text-anchor="right">{val}</text>';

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
            nodes: props.nodes,
            template: "ula",
            mouseScrool: OrgChart.none,
            nodeBinding: {
                field_0: "sur_name",
                field_1: 'org_position_name',
                field_2: 'name',
                img_0: "img"
            },
            collapse: {
                level: 3
            },
            nodeMenu: {
                details: { text: "Дэлгэрэнгүй" },
                edit: { text: "Засварлах" },
                add: { text: "Нэмэх" },
                remove: { text: "Устгах" }
            },
            editForm: {
                generateElementsFromFields: true,
                elements: [
                    { type: 'textbox', label: 'Овог', binding: 'last_name' },
                    { type: 'textbox', label: 'Нэр', binding: 'first_name' },
                    { type: 'textbox', label: 'Бүтэн нэр', binding: 'sur_name' },
                    { type: 'textbox', label: 'И-мэйл', binding: 'email' },
                    { type: 'textbox', label: 'Утас', binding: 'phone' },
                ]
            }
            // editUI: editFormRef.current
        });
        chart.remote = null;
        chart.on('click', tt);
        chart.on('init', initData);
        chart.on('updated', editData);
    }

    const editData = (sender, args) => {
        props.onChangeWork(args)
    }

    const initData = (sender, args) => {
       // sender.editUI.show(args.node.id);
    }

    const tt = (sender, args) => {
        handleChange(args.node.id);
    }

    function handleChange(event) {
        props.onChange(event);
    }

    return (
        <div>
            <div style={{height: '100%', width: '100%'}} ref={divRef}></div>
        </div>
    );
}
// }
