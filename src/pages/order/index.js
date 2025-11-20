import {Fragment, useState, createRef, useContext} from 'react';

// Components
import OrderData from './components/OrderData';
import OrderPopup from "./components/OrderPopup";
import OrderHeader from './components/OrderHeader';

// Devextreme
import notify from "devextreme/ui/notify";

// Services
import lawServices from "../../services/api/law";

// Context
import {UserContext} from "../../hooks/UserContext";
import UpdatedLawForIntro from "./components/updatedLawForIntro";

export default function Order() {
    // States
    const [popupVisible, setPopupVisible] = useState(false);
    const [docTypes, setDocTypes] = useState([]);
    const [docFile, setDocFile] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [laws, setLaws] = useState([]);
    const {user} = useContext(UserContext);

    // Refs
    const formElement = createRef();

    // toggle popup visibility
    const changeVisible = () => setPopupVisible(!popupVisible);

    // change file if it is modified
    const onSelectedFilesChanged = async (e) => setDocFile(e.value);

    // getting all laws for data grid
    const getAllOrderLaws = async () => {
        try {
            const allOrderLaws = await lawServices.getOrderLaws();
            setLaws(allOrderLaws.data);
            // console.log(allOrderLaws, '== laws');
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    // get all docTypes
    const getDocTypes = async () => {
        try {
            const docTypes = (await lawServices.getDocTypes()).data;
            const types = docTypes.filter(type => type.id === 1 || type.id ===2);
            // console.log(types, 'types')
            setDocTypes(types);
        } catch (e) {
            console.error(e);
        }
    }
    const checkForm = (payload) => {
        // console.log(payload);
        const {law_doc_type, legal_url, law_no, submitted_date, name} = payload;
        return !(law_doc_type === '' || legal_url === '' || law_no === '' || submitted_date === '' || name === '');
    }

    // submit file
    const submitFile = async () => {
        // console.log("submit file RUNNING")
        try {
            //upload file
            let data = new FormData();
            data.append('file', docFile[0]);
            const document = await lawServices.submitFile(data);
            // console.log(document)
            return document;
        } catch (e) {
            console.log(e);
            return notify("Алдаатай Файл байна!", "warning", 3000);
        }
    }
    // when a row is inserted
    const onRowInserted = async (event) => {
        event.preventDefault(); // just hide the popup
        setIsLoading(true); // load panel
        // prep data
        let {law_name, law_no, submitted_date, law_doc_type, legal_url} = formElement.current;
        let payload = {law_no: law_no.value, name: law_name.value, law_doc_type: law_doc_type.value, legal_url: legal_url.value, submitted_date: submitted_date.value, created_by: user.id,}
        if (!checkForm(payload)) {
            setIsLoading(false);
            return notify("Бүх талбарыг бөглөнө үү!", "error", 3000);
        }

        // submit the law file
        let document = null;
        // console.log(docFile)
        if (docFile !== undefined && docFile.length !== 0) {
            document = (await submitFile()).data;
            payload.document_name = document;
        }

        // console.log(payload, 'payload')
        // request to insert data in db
        try {
            event.target.reset();
            const res = await lawServices.addLaw(payload);
            notify(res.message, "success", 2000);
            await getAllOrderLaws(); // reset the data grid
            changeVisible();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
            notify("warning", 2000);
        }
    }

    return (
        <Fragment>
            {/*<OrderHeader changeVisible={changeVisible}/>*/}

            <UpdatedLawForIntro/>

            {/*<OrderData*/}
            {/*    user={user}*/}
            {/*    changeVisible={changeVisible}*/}
            {/*    onRowInserted={onRowInserted}*/}
            {/*    getAllOrderLaws={getAllOrderLaws}*/}
            {/*    isLoading={isLoading}*/}
            {/*    setIsLoading={setIsLoading}*/}
            {/*    laws={laws}*/}
            {/*    getDocTypes={getDocTypes}*/}
            {/*/>*/}

            {/*<OrderPopup*/}
            {/*    changeVisible={changeVisible}*/}
            {/*    onSelectedFilesChanged={onSelectedFilesChanged}*/}
            {/*    onRowInserted={onRowInserted}*/}
            {/*    popupVisible={popupVisible}*/}
            {/*    formElement={formElement}*/}
            {/*    setIsLoading={setIsLoading}*/}
            {/*    isLoading={isLoading}*/}
            {/*    docTypes={docTypes}*/}
            {/*/>*/}
        </Fragment>
    )
};