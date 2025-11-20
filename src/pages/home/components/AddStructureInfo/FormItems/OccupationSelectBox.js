/*
import {Fragment, useEffect, useState} from "react";

// component
import { SelectBox} from "devextreme-react";

// custom hooks
import useSelectBox from "../../../../../hooks/useSelectBox";

// static
import styles from '../StructureForm.module.css';

const StateSelectBox = (props) => {
    const [disable, setIsDisable] = useState(true);

    const {allDataSource, getAllData: getOccupationService} = useSelectBox();

    const onChangeHandler = (e) => props.setOccupationObj(e.value);

    useEffect(async () => {
        // console.log(allDataSource, 'allJobData');
        await getOccupationService({type: 'JOB', value: 0});
    }, []);

    useEffect(() => {
        // console.log('STATE CHANGED!!!')
        if (props.state.id !== undefined && props.state.id !== null) {
            setIsDisable(false);
        }
    }, [props.state])


    return (
        <Fragment>
            <div className="dx-fieldset">
                <div className="dx-field">
                    <div className={`dx-field-label ${styles.label}`}>Албан тушаал <span className={styles.star}>*</span></div>
                    <div className="dx-field-value">
                        <SelectBox dataSource={allDataSource}
                                   displayExpr="name"
                                   searchEnabled={true}
                                   searchMode="contains"
                                   searchExpr="name"
                                   searchTimeout={200}
                                   placeholder="Албан тушаалаар хайх"
                                   showClearButton={false}
                                   name="occupationSelectBox"
                                   onValueChanged={onChangeHandler}
                                   disabled={disable}
                                   value={props.OccupationObj}
                        />
                    </div>
                </div>
            </div>
        </Fragment>
    )
};

export default StateSelectBox;*/
