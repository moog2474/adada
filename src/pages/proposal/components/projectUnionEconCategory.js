import React, {useState, useEffect, useRef} from "react";
import {TreeList, Column,HeaderFilter} from "devextreme-react/tree-list";
import ProposalService from "../../../services/api/proposal";
import _ from "lodash";
import {list_to_tree, subtotal_tree} from "../../../util";
import SelectBox from "devextreme-react/select-box";
import Button from "devextreme-react/button";
import LoadPanelComponent from "../../budget/components/loadPanel";

const ProjectUnionEconCategory = (props) => {

    const [dataSource, setDataSource] = useState([]);
    const [budgetProjectStatus, setBudgetProjectStatus] = useState([]);
    const [bps, setBPS] = useState(6);
    const [isLoading, setIsLoading] = useState(true);
    let myTreeList = useRef({});
    let economicCategoryArray = useRef({})

    const loadEza = async (bpsId) => {

        setIsLoading(true);
        const bps_data = await ProposalService.getBudgetProjectStatus();
        setBudgetProjectStatus(bps_data.data);
        const r = await ProposalService.listConfirmedBudgetProject(props.year,bpsId,props.selectedData.org_id);
        economicCategoryArray.current = _.sortBy(props.econArr, ['code']);
        const resp = helperConvertProposal(r.data);
        myTreeList.current = list_to_tree(resp);
        updateSubTotal();
        setDataSource(resp);
        setIsLoading(false);

    }

    useEffect(() => {
        loadEza(6);
    }, [props.selectedData]);


    const helperConvertProposal = (current) => {
        let res = [];
        economicCategoryArray.current.forEach(e => {
            res.push({...e})
        });

        let currCopy = [...current];
        // make sure to get the total sum amount by econ category id
        const currentDetailGrouped = _.groupBy(currCopy, 'id');
        const currentDetailEconIds = Object.keys(currentDetailGrouped);
        const summedDetail = {};
        currentDetailEconIds.forEach(econCategoryId => {
            let temp = {econCategoryId, amount: 0, ttz_amount: 0, tez_amount: 0}
            currentDetailGrouped[econCategoryId].forEach(detail => {
                temp.amount += detail.amount * 1;
                temp.ttz_amount += detail.ttz_amount * 1;
                temp.tez_amount += detail.tez_amount * 1;
            });
            summedDetail[econCategoryId] = temp;
        });


        Object.keys(summedDetail).forEach(econCatId => {
            let find = res.findIndex(el => el.id === summedDetail[econCatId].econCategoryId * 1);
            const { amount, ttz_amount, tez_amount } = summedDetail[econCatId];
            if (find !== -1) {
                res[find] = {...res[find], amount, ttz_amount, tez_amount};
            }
        });

        return res;
    };

    const updateSubTotal = (index = -1) => {
        if (index === -1) {
            myTreeList.current.forEach((item) => {
                subtotal_tree(item);
                return item;
            });
        } else {
            if (typeof myTreeList.current[index] == 'undefined') {
                console.error('out of bounds baby')
            } else {
                let item = myTreeList.current[index];
                subtotal_tree(item);
            }
        }
    }
    const cellRenderEza = (data) => {
        return <span
            className={`proposal-eza with-code code-${data.data.code.length}`}><span>{data.data.code}</span> - {data.displayValue}</span>;
    }

    const cellRenderValue = (data, type) => {
        return <div>{Number(parseFloat(data.value / 1000000).toFixed(2)).toLocaleString("en", {
            minimumFractionDigits: 2,
        })}</div>
    }

    return (
        <React.Fragment>
        <div>
            <LoadPanelComponent position={{of: '#dataGrid'}} visible={isLoading} />
            <div className="row" style={{paddingBottom:10, background: "white", paddingTop: "1.25rem", marginTop: "-.25rem"}}>
                <div style={{display: 'flex', marginRight: 20}}>
                    <div
                        style={{marginRight: 20, marginLeft: 20, display: 'flex', alignItems: 'center'}}>Төлөв
                    </div>
                    <div>
                        <SelectBox dataSource={budgetProjectStatus}
                                   width={'100%'}
                                   defaultValue={6}
                                   style={{marginRight: 10, display: 'inline-block', verticalAlign: 'middle', float: 'right'}}
                                   value={bps} displayExpr="name"
                                   valueExpr="id"
                                   onValueChanged={(e) => setBPS(e.value)} />
                    </div>
                </div>
                <div>
                    <Button icon="search" text="Хайх" onClick={() => loadEza(bps)}
                            width={100}
                            type="default" style={{alignment: "center", borderRadius: '7px'}}/>
                </div>
            </div>
            <TreeList
                id="ezaTreeList"
                dataSource={dataSource}
                keyExpr="id"
                parentIdExpr="parent_id"
                wordWrapEnabled={true}
            >
                <HeaderFilter visible={true} />
                <Column
                    dataField="name"
                    width={300}
                    caption="Эдийн засгийн ангилал"
                    cellRender={cellRenderEza}
                />
                <Column
                    dataField="amount"
                    format="#,##0.00"
                    alignment="right"
                    dataType="number"
                    caption={`ТШЗ санал`}
                    cellRender={(e) => cellRenderValue(e, 'difference')}
                />
                <Column
                    dataField="ttz_amount"
                    format="#,##0.00"
                    alignment="right"
                    dataType="number"
                    caption="ТТЗ санал"
                    cellRender={(e) => cellRenderValue(e, 'difference')}
                />
                <Column
                    dataField="tez_amount"
                    format="#,##0.00"
                    alignment="right"
                    dataType="number"
                    caption="ТЕЗ санал"
                    cellRender={(e) => cellRenderValue(e, 'difference')}
                />
                <Column
                    dataField="limitAmt"
                    format="#,##0.00"
                    alignment="right"
                    dataType="number"
                    caption="2024 оны хязгаар" visible={false}
                    cellRender={(e) => cellRenderValue(e, 'difference')}
                />
            </TreeList>
        </div>
        </React.Fragment>
    )
}

export default ProjectUnionEconCategory;
