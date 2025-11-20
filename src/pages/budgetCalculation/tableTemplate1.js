import React, { useEffect, useState } from 'react';
import { Button } from 'devextreme-react/button'

export default function TableTemplate1 (props) {
    const [header, setHeader] = useState([]);
    const [leftHeader, setLeftHeader] = useState([]);
    const [length, setLength] = useState(0);
    const [formattedTopHeader, setFormattedTopHeader] = useState([]);
    const [formattedLeftHeader, setFormattedLeftHeader] = useState([]);
    const [leftTotalColSpan, setLeftTotalColSpan] = useState(0);
    const [data, setData] = useState([]);

    useEffect(() => {
        console.log('useEffect', props.template);
        let data = props.template
        let mainHeader = data.header || {};
        let header = mainHeader.header || [];
        let leftHeader = mainHeader.leftHeader || [];
        setHeader(header);
        setLeftHeader(leftHeader);
    }, [props.template]);

    useEffect(() => {
        let formattedTopHeaderT = [];
        let formattedLeftHeaderT = [];
        let leftTotalColSpanT = 0;
        header.map((data2, index) => {
            if (0 === index) {
                data2.map((data1, index1) => {
                    for (let i=0; i<data1.colSpan; i++) {
                        let obj = {topName: data1.name, rowSpan: data1.rowSpan-1, colSpan: 1}; //data1.colSpan
                        if (data1.formula) {
                            obj.formula = data1.formula;
                        }
                        // console.log('push')
                        formattedTopHeaderT.push(obj);
                    }
                })
            } else {
                data2.map((d1, index1) => {
                    // console.log('d1',d1)
                    for (let i=0; i<d1.colSpan; i++) {
                        let addedField = false;
                        formattedTopHeaderT.map((d2, i2) => {
                            // console.log('1',d1, d2)
                            if (!d2['index'+index+'Set']) {
                                if (d2.rowSpan > 0) {
                                    // if (d1.formula) {
                                    //     console.log('formula set >0')
                                    // }
                                    d2.rowSpan -= 1;
                                    d2['index'+index+'Set'] = true;
                                } else if (d2.rowSpan === 0 && !d2['topName'+index] && addedField === false) {
                                    d2['topName'+index] = d1.name;
                                    d2.rowSpan = d1.rowSpan-1;
                                    addedField = true;
                                    d2['index'+index+'Set'] = true;


                                    if (d1.formula) {
                                        // console.log('formula set')
                                        d2.formula = d1.formula;
                                    }
                                }
                            }
                        })
                    }
                });
            }
        })

        let mainRowSpan = 0;
        let rowSpan = 0;
        leftHeader.map((data, index) => {
            let totalColSpan = 0;

            if (rowSpan === 0) {
                rowSpan = data[0].rowSpan;
                mainRowSpan = data[0].rowSpan;
            }

            if (rowSpan >= 1 && mainRowSpan > 1) {
                if (mainRowSpan === rowSpan) {
                    let flhData = [];
                    data.map((data1, index1) => {
                        totalColSpan += data1.colSpan;
                        if (index1 === 0) {
                            for (let i=0; i<data1.rowSpan; i++) {
                                let d = {leftName: data1.name, rowSpan: data1.rowSpan, colSpan: data1.colSpan};
                                flhData.push(d);
                            }
                        } else {
                            for (let i=0; i<mainRowSpan; i++) {
                                let si = index1-1;
                                if (i === 0) {
                                    si = index1;
                                }
                                flhData[i]['leftName'+index1] = leftHeader[index+i][si].name;
                            }
                        }
                    });
                    formattedLeftHeaderT = [...formattedLeftHeaderT, ...flhData]
                }

                rowSpan -= 1;
            } else if (rowSpan === 1 && mainRowSpan === 1) {
                let flhData = {};
                for (let i=0; i<data.length; i++) {
                    let data1 = data[i];
                    totalColSpan += data1.colSpan;
                    if (i === 0) {
                        flhData = {leftName: data1.name, rowSpan: data1.rowSpan, colSpan: data1.colSpan};
                    } else {
                        let tIndex = 0;
                        for (let i1=0; i1<i; i1++) {
                            tIndex += data[i1].colSpan;
                        }
                        flhData['leftName' + tIndex] = data1.name;
                    }
                }
                rowSpan = 0;
                formattedLeftHeaderT.push(flhData)
            }

            if (leftTotalColSpanT < totalColSpan) {
                leftTotalColSpanT = totalColSpan;
            }
        });

        // console.log('formattedTopHeaderT', formattedTopHeaderT)

        setFormattedTopHeader(formattedTopHeaderT);
        setFormattedLeftHeader(formattedLeftHeaderT);
        setLeftTotalColSpan(leftTotalColSpanT);
    }, [header, leftTotalColSpan]);

    const topSaveData = (field, value) => {
        let dataT = data;
        let fnd = dataT.find(d => {
            return Object.keys(field).every((key) => {
                return d[key] === field[key]
            })
        })

        if (value === 0) {
            console.log('zero')
            return;
        } else {
            console.log('not zero', field, value)
        }

        if (fnd) {
            if (fnd.value !== value*1) {
                fnd.value = value*1;
            }
        } else {
            let obj = {};
            Object.keys(field).map(key => {
                obj[key] = field[key];
            })
            obj.value = value*1;
            dataT.push(obj);
        }

        let result = Object.groupBy(dataT, ({ leftName }) => leftName);
        setLength(Object.keys(result).length);
        console.log('length', length);

        setData(dataT);
    }

    return(
        <div>
            {header.length > 0 && <Button text={'хадгалах'}/>}
            <div className={'dynamicTable-container'} style={{paddingLeft: 0, paddingRight: 0}}>
                <table className={'dynamicTable'}>
                    {
                        header.map((d, index) => {
                            return <tr key={index}>
                                {d.map((d1, index1) => {
                                    return <th key={index1} rowSpan={d1.rowSpan} colSpan={d1.colSpan}>{d1.name}</th>
                                })}
                            </tr>
                        })
                    }
                    {console.log('render', leftHeader.length, length+1)}
                    {leftHeader.length === 0 && Array.from({length: length+1}).map((d1, index) => {
                        // console.log('formattedTopHeader', formattedTopHeader)
                        return <tr>
                            {formattedTopHeader.length > 0 && formattedTopHeader.map((d2, index1) => {
                                let searchObject = {leftName: index};
                                Object.keys(d2).map((d3, i1) => {
                                    if (d3.indexOf("topName") !== -1) {
                                        searchObject[d3] = d2[d3]
                                    }
                                });

                                let mainValue = 0;
                                if (d2.formula) {
                                    // console.log('formula', d2)
                                    let formulaCharacters = d2.formula.match(/[+-/*]+|[0-9]+/g);
                                    let type = '+';
                                    let searchObject1 = {leftName: index};
                                    for (let i=0; i<formulaCharacters.length; i++) {
                                        let character = formulaCharacters[i];
                                        if (character*1) {
                                            let char = character*1;

                                            let topHeader = formattedTopHeader[char-1];
                                            Object.keys(topHeader).map((d3, i1) => {
                                                if (d3.indexOf("topName") !== -1) {
                                                    searchObject1[d3] = topHeader[d3]
                                                }
                                            });

                                            let fnd = data.find(d3 => {
                                                return Object.keys(searchObject1).every((key) => {
                                                    return d3[key] === searchObject1[key]
                                                })
                                            }) || {};

                                            // console.log('fnd', searchObject1, fnd);

                                            let sumValue = (fnd.value || 0);
                                            console.log('sumValue', sumValue)
                                            mainValue += sumValue;
                                            // console.log('character', searchObject, searchObject1, fnd, data, mainValue);

                                        }
                                    }

                                    let id = "cell"+index+''+index1;
                                    let element = document.getElementById(id);
                                    if (element) {
                                        let innerText = element.innerText*1;
                                        // console.log(id, element, element.innerText, innerText, mainValue);

                                        setTimeout(() => {
                                            console.log(id, innerText, mainValue);
                                            if (innerText !== mainValue) {
                                                console.log('changed')
                                                element.classList.add("changed");
                                                setTimeout(() => {
                                                    element.classList.remove("changed");
                                                }, 700);

                                                // console.log('topSaveData11', searchObject, mainValue);
                                                topSaveData(searchObject, mainValue);
                                            }
                                        }, 100);

                                    }
                                } else {
                                    let fnd = data.find(d => {
                                        return Object.keys(searchObject).every((key) => {
                                            return d[key] === searchObject[key]
                                        })
                                    }) || {};

                                    mainValue = fnd.value || 0;
                                    // console.log('not formula mainValue', mainValue, searchObject)
                                }

                                console.log('cell'+index+''+index1, mainValue)
                                return <td key={index1} rowSpan={1} colSpan={1} id={'cell'+index+''+index1} className={d2.formula ? 'disabledTD' : ''} contentEditable={!d2.formula} onBlur={(e) => topSaveData(searchObject, e.target.innerText)}>
                                    {mainValue}
                                </td>
                            })}
                        </tr>
                    })
                    }
                    {leftHeader.map((d2, index) => {
                        let leftFormattedData = formattedLeftHeader[index];
                        // console.log('left header', data)
                        return <tr>
                            {d2.map((data1, index1) => {
                                return <th rowSpan={data1.rowSpan} colSpan={data1.colSpan}>{data1.name}</th>
                            })}
                            {formattedTopHeader.slice(leftTotalColSpan, formattedTopHeader.length).map((d,indexCol) => {
                                let searchObject = {};
                                let rValue = 0;
                                let formula = d2[0].formula;

                                if (formula) {
                                    let searchObject1 = {};
                                    let formulaObject = {};
                                    let type = '+';
                                    formula.split(" ").map((v, fi) => {
                                        let formulaCharacters = v.match(/[+-/*]+|[0-9]+/g);
                                        for (let i=0; i<formulaCharacters.length; i++) {
                                            let item = formulaCharacters[i];
                                            let tIndex = item*1;

                                            if (tIndex) {
                                                let leftFormattedData1 = formattedLeftHeader[tIndex-1];
                                                Object.keys(leftFormattedData1).map((d1, i1) => {
                                                    if (d1.indexOf("leftName") !== -1) {
                                                        searchObject1[d1] = leftFormattedData1[d1];
                                                    }
                                                })

                                                Object.keys(d).map((d1, i1) => {
                                                    if (d1.indexOf("topName") !== -1) {
                                                        searchObject1[d1] = d[d1]
                                                    }
                                                });

                                                let fnd = data.find(data => {
                                                    return Object.keys(searchObject1).every((key) => {
                                                        return data[key] === searchObject1[key]
                                                    })
                                                }) || {};
                                                let sumValue = (fnd.value || 0);
                                                // console.log('type',type)
                                                switch (type) {
                                                    case '+':
                                                        rValue += sumValue;
                                                        break;
                                                    case '-':
                                                        rValue -= sumValue;
                                                        break;
                                                    case '/':
                                                        rValue /= sumValue;
                                                        break;
                                                    case '*':
                                                        rValue *= sumValue;
                                                        break;
                                                    default:
                                                        rValue += sumValue;
                                                        break;
                                                }

                                            } else {
                                                type = item;
                                            }
                                        }
                                        // console.log("", v.match(/[+-/*]+|[0-9]+/g))
                                    })

                                    //javascript add class
                                    let id = "cell"+index+''+indexCol;
                                    let element = document.getElementById(id);
                                    if (element) {
                                        let innerText = element.innerText*1;
                                        if (innerText !== rValue) {
                                            element.classList.add("changed");
                                            setTimeout(() => {
                                                element.classList.remove("changed");
                                            }, 700);

                                            if (rValue > 0) {
                                                let leftFormattedData = formattedLeftHeader[index];
                                                Object.keys(leftFormattedData).map((d1, i1) => {
                                                    if (d1.indexOf("leftName") !== -1) {
                                                        formulaObject[d1] = leftFormattedData[d1];
                                                    }
                                                })

                                                Object.keys(d).map((d1, i1) => {
                                                    if (d1.indexOf("topName") !== -1) {
                                                        formulaObject[d1] = d[d1]
                                                    }
                                                });

                                                this.saveData(formulaObject, rValue)
                                            }
                                        }
                                    }
                                } else {
                                    Object.keys(d).map((d1, i1) => {
                                        if (d1.indexOf("topName") !== -1) {
                                            searchObject[d1] = d[d1]
                                        }
                                    })

                                    Object.keys(leftFormattedData).map((d1, i1) => {
                                        if (d1.indexOf("leftName") !== -1) {
                                            searchObject[d1] = leftFormattedData[d1];
                                        }
                                    });

                                    let fnd = data.find(d => {
                                        return Object.keys(searchObject).every((key) => {
                                            return d[key] === searchObject[key]
                                        })
                                    }) || {};

                                    rValue = fnd.value || 0;
                                }

                                console.log('searchObject', searchObject)

                                return <td rowSpan={1} colSpan={1} id={'cell'+index + '' + indexCol} className={data[0].formula ? 'disabledTD': ''} contentEditable={true} onBlur={(e) => this.saveData(searchObject, e.target.innerText)}>
                                    {rValue}
                                </td>
                            })}
                        </tr>
                    })}

                    {/*</tbody>*/}
                </table>
            </div>
        </div>
    )
}
