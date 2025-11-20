/*
import {Fragment, useEffect, useContext} from "react";

// component
import { SelectBox} from "devextreme-react";

// custom hooks and services
import useSelectBox from "../../../../../hooks/useSelectBox";
import {UserContext} from "../../../../../hooks/UserContext";

// static
import styles from '../StructureForm.module.css';

const OrgSelectBox = (props) => {
    const {user} = useContext(UserContext);
    let value = user.roles[0].role_id; // user role id

    const {allDataSource, getAllData: getOrgService} = useSelectBox();

    const onChangeHandler = (e) => props.setOrg(e.value);

    useEffect( async () => {
        // console.log(allDataSource, '---> dataSource');
        // console.log(value, 'value')
        if (value === 1 || value === 0) {
            await getOrgService({type: 'ADMIN_ORG', value: value}); // get all org
        } else {
            // console.log('here: ')
            // console.log(user.org_id);
            await getOrgService({type: 'ORG', value: user.org_id}); // get organization list according to role_id
        }
        props.setIsLoading(false)
    }, [props.org]);

    return (
        <Fragment>
            <div className="dx-fieldset">
                <div className="dx-field">
                    <div className={`dx-field-label ${styles.label}`}>Байгууллага <span className={styles.star}>*</span></div>
                    <div className="dx-field-value">
                        <SelectBox dataSource={allDataSource}
                                   displayExpr="name"
                                   searchEnabled={true}
                                   searchMode="contains"
                                   searchExpr="name"
                                   searchTimeout={200}
                                   placeholder="Байгууллагын нэрээр хайх"
                                   showClearButton={false}
                                   name="orgSelectBox"
                                   onValueChanged={onChangeHandler}
                                   value={props.org}
                        />
                    </div>
                </div>
            </div>
        </Fragment>
    )
};

export default OrgSelectBox;*/
