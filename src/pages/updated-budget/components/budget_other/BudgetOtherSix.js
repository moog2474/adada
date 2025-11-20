import React, { useState, useEffect, forwardRef, useImperativeHandle, useContext, useRef } from "react";
import notify from "devextreme/ui/notify";
import BudgetService from "../../../../services/api/budget";
import PivotGridDataSource from "devextreme/ui/pivot_grid/data_source";
import { numberWithCommas11 } from "../../../../util";
import PivotGrid from "devextreme-react/pivot-grid";
import { isNumber } from "lodash";
import { UserContext } from "../../../../hooks/UserContext";
import { exportPivotGrid } from "devextreme/excel_exporter";
import { Workbook } from "exceljs";
import moment from "moment";
import { saveAs } from "file-saver-es";

const BudgetOtherSix = forwardRef((props, ref) => {
    useImperativeHandle(ref, () => ({
        exportXlsx: onExportingPivot
    }))
    const [dataSource, setDataSource] = useState([]);
    const { year, chosenValue } = props;
    const { user } = useContext(UserContext)
    const _pivotRef = useRef(null)

    const loadData = async () => {
        try {
            let r = await BudgetService.getBudgetOtherSixth(year, chosenValue)
            const dataSource = new PivotGridDataSource({
                fields: [{
                    caption: 'Байгууллага',
                    dataField: 'name',
                    area: 'row',
                    width: "400"

                }, {
                    caption: 'agenda_name',
                    dataField: 'agenda_name',
                    area: 'row'
                }, {
                    caption: 'event_name',
                    dataField: 'event_name',
                    area: 'row'
                }, {
                    caption: 'econ_category_name_1',
                    dataField: 'econ_category_name_1',
                    area: 'row'
                }, {
                    caption: 'econ_category_name_2',
                    dataField: 'econ_category_name_2',
                    area: 'row'
                }, {
                    caption: 'econ_category_name_3',
                    dataField: 'econ_category_name_3',
                    area: 'row'
                }, {
                    caption: 'econ_category_name',
                    dataField: 'econ_category_name',
                    area: 'row'
                }, {
                    caption: 'Тоо',
                    dataField: 'amount',
                    dataType: 'number',
                    summaryType: 'sum',
                    area: 'data',
                }],
                store: r
            })
            setDataSource(dataSource);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }
    const onExportingPivot = (e) => {
        const workbook = new Workbook();
        const worksheet = workbook.addWorksheet('Төсвийн тайлан-Эдийн засгийн ангиллаар');

        worksheet.columns = [
            { width: 30 }, { width: 20 }, { width: 30 }, { width: 30 }, { width: 30 }, { width: 30 },
        ];

        exportPivotGrid({
            component: _pivotRef?.current?.instance,
            worksheet,
            topLeftCell: { row: 6, column: 3 },
            mergeRowFieldValues: true,
            keepColumnWidths: true,
            customizeCell: ({ pivotCell, excelCell }) => {
                const borderStyle = { style: 'thin', color: { argb: 'FF7E7E7E' } };
                excelCell.border = {
                    bottom: borderStyle,
                    left: borderStyle,
                    right: borderStyle,
                    top: borderStyle,
                };
                if ([0, 1].includes(pivotCell.rowIndex)) {
                    excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'EEF0F4' } };
                    excelCell.font = { color: { argb: '15186A' }, name: 'Segoe UI Semibold', size: 8 };
                }
                if (pivotCell.dataType === 'number') {
                    excelCell.alignment = { wrapText: false };
                    excelCell.font = { name: 'Segoe UI', size: 8 };
                    excelCell.numFmt = '#,##0.00';
                    excelCell.value = pivotCell.value;
                    if (pivotCell.rowPath.length < 3) {
                        excelCell.font.bold = true
                    }
                }
            },
        }).then(() => {
            Object.assign(worksheet.getRow(1).getCell(1), {
                value: 'Гарчиг:',
                font: { name: 'Arial', size: 8 },
            })
            Object.assign(worksheet.getRow(1).getCell(2), {
                value: `${props.year} оны ажиллагсдын тоо /байгууллага, хөтөлбөрөөр/`,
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
                saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'OG-ажиллагсдын тоо /байгууллага, хөтөлбөрөөр/.xlsx');
            });
        });
        _pivotRef.current.instance.cancel = true;
    };
    useEffect(() => {
        loadData()
    }, [year, chosenValue])

    const onCellPrepared = (e) => {
        if (e.area === 'row' || e.area === 'data') {
            e.cellElement.style.fontFamily = 'Segoe UI';
            e.cellElement.style.fontWeight = 'semibold';
            e.cellElement.style.color = e.area === 'data' ? '#000000' : '#15186A';
            // console.log(e);
        }
        if (isNumber(e.cell.value)) {
            e.cellElement.innerHTML = `<span>${numberWithCommas11(e.cell.value)}</span>`
        }
    }

    return (
        <div>
            <PivotGrid
                ref={_pivotRef}
                onExporting={exportPivotGrid}
                dataSource={dataSource}
                style={{ fontFamily: "Segoe UI" }}
                wordWrapEnabled={true}
                fieldChooser={false}
                onCellPrepared={onCellPrepared}
                texts={{
                    grandTotal: 'Нийт',
                    total: '{0} нийт'
                }}>
            </PivotGrid>
        </div>
    )
})

export default BudgetOtherSix
