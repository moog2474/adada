import React, {useState, useEffect, useRef} from "react";
import notify from "devextreme/ui/notify";
import GeneralInfoService from "../../services/api/generalInfo";
import _ from "lodash";
import {Button} from "devextreme-react/button";
import {Popup} from "devextreme-react/popup";
import Form, {ButtonItem, Label, RequiredRule, SimpleItem} from "devextreme-react/form";
import GeneralInformationConnector from "./components/GeneralInformationConnector";

const GeneralInformation = (props) => {
    const [dataSource, setDataSource] = useState([]);
    const [chosenId, setChosenId] = useState(null);
    const [popUpVisible, setPopUpVisible] = useState(false);
    const [popUpLinkerVisible, setPopUpLinkerVisible] = useState(false);
    const [submitData, setSubmitData] = useState({
        val: ''
    })
    const [reloader, setReloader] = useState(false);
    const formRef = useRef(null);

    const loadDataSource = async () => {
        try {
            let r = await GeneralInfoService.loadOrganizationGeneralInfo();
            setDataSource(makeTree(r));
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    useEffect(() => {
        loadDataSource();
    }, [reloader])

    const makeTree = (data) => {
        const grouped = _.groupBy(data, (item) => item.parent_id);

        const childrenOf = (parent_id) => {
            return ( grouped[parent_id] || [] ).map((item) => ({
                id: item.id,
                parent_id: item.parent_id,
                val: item.val,
                child: childrenOf(item.id)
            }))
        }

        return childrenOf(null);
    }

    const addTree = (id) => {
        setChosenId(id);
        setPopUpVisible(true);
    }

    const openPopUpLinker = (id) => {
        setChosenId(id);
        setPopUpLinkerVisible(true)
    }

    const closePopUpLinker = () => {
        setPopUpLinkerVisible(false)
    }

    const onHiding = () => {
        setPopUpVisible(false);
        formRef.current.instance.resetValues();
    }

    const treeListRenderer = (data) => {
        return data && data.length !== 0 && data.map((item, index) => (
            <ul key={index} style={{ padding: 'revert' }}>
                <li>
                    <span>{item.val}</span>
                    <a style={{ color: '#5cb85c', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => addTree(item.id)}>&nbsp;+Нэмэх</a>
                    <a style={{ color: '#1c4e80', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => openPopUpLinker(item.id)}>&nbsp; ∞Холбох</a>
                    <a style={{ color: '#d5930a', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => console.log('ok')}>&nbsp; ∩Засварлах</a>
                </li>
                {treeListRenderer(item.child)}
            </ul>
        ))
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            let obj = {...submitData, parent_id: chosenId}
            await GeneralInfoService.addGeneralInformation(obj);
            formRef.current.instance.resetValues();
            setPopUpVisible(false);
            notify("Амжилттай", "success", 2000);
            setReloader(!reloader);
        } catch (e) {
            notify(e.message, "error", 2000);
        }
    }

    const popupRenderer = () => {
        return (
            <Popup
                onHiding={onHiding}
                visible={popUpVisible}
                hideOnOutsideClick={true}
            >
                <form onSubmit={handleSubmit}>
                    <Form formData={submitData} ref={formRef}>
                        <SimpleItem dataField="val" editorType="dxTextArea">
                            <RequiredRule message="Утга оруулна уу"/>
                            <Label text="Утга"/>
                        </SimpleItem>
                        <ButtonItem buttonOptions={{ useSubmitBehavior: true, text: 'Оруулах', type: 'success' }}/>
                    </Form>
                </form>
            </Popup>
        )
    }

    const popupLinkRenderer = () => {
        return (
            popUpLinkerVisible && <Popup
                onHiding={closePopUpLinker}
                visible={popUpLinkerVisible}
                hideOnOutsideClick={true}
            >
                <GeneralInformationConnector chosenId={chosenId}/>
            </Popup>
        )
    }

    return (
        <div>
            {popupRenderer()}
            {popupLinkRenderer()}
            <Button text="Нэмэх" type="success" onClick={() => addTree(null)}/>
            {treeListRenderer(dataSource)}
        </div>
    )
}

export default GeneralInformation;
