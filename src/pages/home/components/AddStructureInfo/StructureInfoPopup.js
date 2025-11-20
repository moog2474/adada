/*
import { Fragment, useState } from "react";

// component
import StructureForm from "./StructureForm";
import { PlusButton } from "../../../../components/+Button";

// dev extreme
import Popup from "devextreme-react/popup";

// static
import styles from "./StructureInfoPopup.module.css";

const StructureInfoPopup = () => {
    const [isVisible, setIsVisible] = useState(false);

    const onClickHandler = () => {
        setIsVisible(true);
    };

    return (
        <Fragment>
            <PlusButton
                onClick={() => setIsVisible(true)}
                Class={styles.plusBTN}
            />
            <Popup
                visible={isVisible}
                title={`Мэдээлэл нэмэх`}
                onHiding={() => setIsVisible(false)}
                showTitle={true}
                hideOnOutsideClick={true}
                width={700}
                height={450}
            >
                <div className={styles.container}>
                    <StructureForm setIsVisible={setIsVisible} />
                </div>
            </Popup>
        </Fragment>
    )
};

export default StructureInfoPopup;*/
