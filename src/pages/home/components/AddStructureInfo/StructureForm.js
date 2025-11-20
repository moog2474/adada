/*
import {Fragment, useEffect, useState, useContext} from "react";

// component
import OrgSelectBox from "./FormItems/OrgSelectbox";
import StateSelectBox from "./FormItems/StateSelectBox";
import OccupationSelectBox from "./FormItems/OccupationSelectBox";
import Button from "../../../introduction/components/ButtonComponent";

// dev extreme
import { NumberBox } from 'devextreme-react/number-box';
import {LoadPanel} from "devextreme-react/load-panel";
import notify from "devextreme/ui/notify";

// static
import styles from "./StructureForm.module.css";

// service
import organization from "../../../../services/api/organization";
import {UserContext} from "../../../../hooks/UserContext";
import LoadPanelComponent from "../../../budget/components/loadPanel";

const StructureForm = (props) => {
    // data objects
    const [org, setOrg] = useState({});
    const [state, setState] = useState({});
    const [OccupationObj, setOccupationObj] = useState({});
    const [workerNumber, setWorkerNumber] = useState(1);
    const User = useContext(UserContext);

    // UI states
    const [disabled, setDisabled] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    useEffect( () => {
        if (OccupationObj.id !== undefined && OccupationObj.id !== null) {
            setDisabled(false);
        }
    }, [OccupationObj]);

    const checkForm = (body) => {
        let valid = false;
        if (body.stateId === undefined || body.Occupation === undefined) {
            return valid;
        } else {
            valid = true;
            return valid;
        }
    };

    // get the already existing worker count
    useEffect(async () => {
        setIsLoading(true);
        const body = {stateId: state.id, Occupation: OccupationObj.id}
        if (checkForm(body)) {
            const defaultWorkerNumber = (await organization.getWorkerCount(state.id, OccupationObj.id)).data; // pre-define the worker count
            if (defaultWorkerNumber.length === 0) {
                setWorkerNumber(1);
            } else {
                setWorkerNumber(Number(defaultWorkerNumber[0].count));
            }
        }
        setIsLoading(false);
    }, [OccupationObj, state])

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        const user_id = User.user.id;
        const data = {stateId: state.id, Occupation: OccupationObj.id, workerNumber: workerNumber, created_user_id: user_id}
        if (checkForm(data)) {
            try {
                setIsLoading(true);
                const res = await organization.submitOrgWorkerData(data);
                if (res.code === 200) {
                    setState({});
                    setOrg({});
                    setOccupationObj({});
                    setWorkerNumber(1);
                    // console.log(org, 'org')
                    // console.log(state, 'state')
                    // console.log(OccupationObj, 'org')
                    // console.log(workerNumber, 'num')
                    notify(res.message, "success", 3000);
                }
                else notify("Нэмэлт хийх амжилтгүй болсон байна!", "warning", 3000);
            } catch (e) {
                console.log(e);
                notify("Алдаа хийлээ", "warning", 3000);
            } finally {
                props.setIsVisible(false);
                setIsLoading(false);
            }
        } else {
            setIsLoading(false);
            return notify("Бүх талбарыг бөглөнө үү!", "warning", 4000);
        }
    };

    return (
        <Fragment>
            <LoadPanelComponent position={{of: '#mainLayout'}} visible={isLoading} />

            <form onSubmit={onSubmitHandler} className={styles.form}>
                <OrgSelectBox setOrg={setOrg} setIsLoading={setIsLoading} org={org}/>

                <StateSelectBox setState={setState} org={org} setIsLoading={setIsLoading} state={state} />

                <OccupationSelectBox setOccupationObj={setOccupationObj} state={state} OccupationObj={OccupationObj}/>

                <div className="dx-field">
                    <div className={`dx-field-label ${styles.label}`}>Алба хаагчдын тоо <span className={styles.star}>*</span></div>
                    <div className="dx-field-value">
                        <NumberBox
                            name='number'
                            defaultValue={workerNumber}
                            value={workerNumber}
                            min={1}
                            max={1000}
                            showSpinButtons={true}
                            showClearButton={true}
                            disabled={disabled}
                            onValueChanged={(e) => setWorkerNumber(e.value)}
                        />
                    </div>
                </div>

                <Button innerText={`Хадгалах`} styles={styles.button} />
            </form>
        </Fragment>
    )
};

export default StructureForm;*/
