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

    const {allDataSource, getAllData: getStateService} = useSelectBox();

    const onChangeHandler = (e) => props.setState(e.value);


    useEffect(async () => {
        // console.log(allDataSource, 'allStateData');
        // console.log("ORG CHANGED")
        if (props.org.id !== undefined) {
            props.setIsLoading(true);
            await getStateService({type: 'STATE', value: props.org.id}); // get states according to org_id
            props.setIsLoading(false);
        }
    }, [props.org]);

    useEffect(() => {
        if (props.org.id !== undefined && allDataSource !== undefined) {
            setIsDisable(false);
        }
    }, [props.org])


    return (
        <Fragment>
            <div className="dx-fieldset">
                <div className="dx-field">
                    <div className={`dx-field-label ${styles.label}`}>Алба хэлтэс <span className={styles.star}>*</span></div>
                    <div className="dx-field-value">
                        <SelectBox dataSource={allDataSource}
                                   displayExpr="name"
                                   searchEnabled={true}
                                   searchMode="contains"
                                   searchExpr="name"
                                   searchTimeout={200}
                                   placeholder="Алба, хэлтэсээр нэрээр хайх"
                                   showClearButton={false}
                                   name="stateSelectBox"
                                   onValueChanged={onChangeHandler}
                                   disabled={disable}
                                   value={props.state}
                        />
                    </div>
                </div>
            </div>
        </Fragment>
    )
};

export default StateSelectBox;*/
