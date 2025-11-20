import React, { useState, useEffect } from "react";
import { LoadIndicator } from 'devextreme-react/load-indicator';

const TableWithPagination = ({ data, customColumns, loading }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10; // Show 10 rows per page
    const customColumnsTitle = {
        'tariff_type.name': 'Тогтмол утгын төрөл',
        'amount': 'Дүн',
        'unit_measure_obj.name': 'Хэмжих нэгж',
        'value.car_mark': 'Марк',
        'value.car_model': 'Загвар',
        'value.engine_capacity': 'Хөдөлгүүрийн багтаамж',
        'value.fuel': 'Шатахууны төрөл',
        'value.continent': 'Тив',
        'value.country': 'Улс',
        'value.food': 'Хоолны зардал',
        'value.hotel': 'Байрны зардал'
    }

    // Calculate total pages
    const totalPages = Math.ceil(data.length / rowsPerPage);

    // Get current rows
    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = data.slice(indexOfFirstRow, indexOfLastRow);

    // Page navigation
    const handlePrev = () => {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
    };

    const handleNext = () => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    };

    useEffect(() => {
        // console.log('useEffect data', data)
        setCurrentPage(1)
    },[data])

    return (
        <div style={{width: '100%'}}>
            <table border="1" width="100%" className={'resultTableHistory'}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Маягтын нэр</th>
                        {customColumns.map((cc, i) => {
                            return <th key={i}>{customColumnsTitle[cc]}</th>
                        })}
                        <th>Хууль тогтоомж</th>
                    </tr>
                </thead>
                <tbody>
                    {loading && <tr>
                        <td colSpan={customColumns.length+3} style={{textAlign: 'center'}}>
                            <LoadIndicator
                                id="small-indicator"
                                height={20}
                                width={20}
                            />
                        </td>
                    </tr>}
                    {currentRows.length === 0 && !loading && <tr>
                        <td colSpan={customColumns.length+3} style={{textAlign: 'center'}}>
                            Мэдээлэл байхгүй байна.
                        </td>
                    </tr>}
                    {currentRows.map((sd, i) => {
                        return <tr key={i}>
                            <td>{indexOfFirstRow + i + 1}</td>
                            <td>{sd.tariff_type?.name}</td>
                            {customColumns.map((cc, cci) => {
                                let value = cc.split(".").reduce((obj, key) => obj && obj[key], sd);
                                return <td key={cci}>{value}</td>
                            })}
                            <td>{sd.law_link && <a href={sd.law_link}>Хууль</a>}</td>
                        </tr>
                    })}
                </tbody>
            </table>

            <div style={{ marginTop: "10px" }}>
                <button onClick={handlePrev} disabled={currentPage === 1} className={"budgetCalcButton"}>
                    Өмнөх
                </button>
                <span style={{ margin: "0 10px" }}>
                    Хуудас {currentPage} of {totalPages}
                </span>
                <button onClick={handleNext} disabled={currentPage === totalPages} className={"budgetCalcButton"}>
                    Дараагийх
                </button>
            </div>
        </div>
    );
};

export default TableWithPagination;
