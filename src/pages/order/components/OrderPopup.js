import React, {Fragment} from "react";

// Devextreme
import TextBox from "devextreme-react/text-box";
import {RequiredRule as Rule, Validator} from "devextreme-react/validator";
import DateBox from "devextreme-react/date-box";
import SelectBox from "devextreme-react/select-box";
import FileUploader from "devextreme-react/file-uploader";
import {Button} from "devextreme-react/button";
import {Popup} from "devextreme-react/popup";
import {LoadPanel} from "devextreme-react/load-panel";


// Static
import styles from "../static/OrderPopup.module.css";

// Components
import SkeletonLoading from "../../../components/SkeletonLoading/SkeletonLoading";
import LoadPanelComponent from "../../budget/components/loadPanel";

export default function OrderPopup (props) {

    return (
        <div className={styles.popupContainer} id='order-popup-big-div'>
            <LoadPanelComponent position={{ of: "#mainLayout" }} visible={props.isLoading} />

            <SkeletonLoading positionId={`order-popup-big-div`} isVisible={props.isLoading}/>
            <Popup
                visible={props.popupVisible}
                onHiding={props.changeVisible}
                hideOnOutsideClick={true}
                width={900}
                height={600}
            >
                <form id="form" onSubmit={props.onRowInserted} ref={props.formElement} encType="multipart/form-data">
                    <h3>Тушаал, шийдвэр бүртгэх</h3>
                    <div className="dx-fieldset">
                        <div className="dx-field">
                            <div className="dx-field-label">Дугаар:</div>
                            <TextBox name="law_no" className="dx-field-value" placeholder="жишээ нь: А-123">
                                <Validator>
                                    <Rule message="number required" />
                                </Validator>
                            </TextBox>
                        </div>

                        <div className="dx-field">
                            <div className="dx-field-label">Товч утга:</div>
                            <TextBox name="law_name" className="dx-field-value" placeholder="Монгол улсын 2019 оны 12 дугаар сард экспортлох стратеги...">
                                <Validator>
                                    <Rule message="Утга оруулна уу"/>
                                </Validator>
                            </TextBox>
                        </div>

                        <div className="dx-field">
                            <div className="dx-field-label">Батлагдсан огноо:</div>
                            <div className="dx-field-value">
                                <DateBox
                                    name="submitted_date"
                                    placeholder="2018-12-31"
                                    showClearButton={true}
                                    useMaskBehavior={true}
                                    type="date"
                                    displayFormat="yyyy-MM-dd">
                                    <Validator>
                                        <Rule message="Огноо сонгоно уу"/>
                                    </Validator>
                                </DateBox>
                            </div>
                        </div>

                        <div className="dx-field">
                            <div className="dx-field-label">Хуулийн төрөл:</div>
                            <div className="dx-field-value" >
                                <SelectBox dataSource={props.docTypes} name="law_doc_type" displayExpr="name" valueExpr="id">
                                    <Validator>
                                        <Rule message="Хуулийн төрөл сонгоно уу" />
                                    </Validator>
                                </SelectBox>
                            </div>
                        </div>

                        <div className="dx-field">
                            <div className="dx-field-label">Мэдээлэл авах хаяг:</div>
                            <TextBox name="legal_url" className="dx-field-value" placeholder="жишээ нь: https://legalinfo.mn/mn/detail/" defaultValue="https://legalinfo.mn"/>
                        </div>
                    </div>

                    <div style={{position: 'relative'}}>
                            <FileUploader className={styles.fileUploader} name="file" selectButtonText="Хавсаргах файл" onValueChanged={props.onSelectedFilesChanged} labelText="Хавсаргах файл сонгох" accept="*" uploadMode="useForm" />
                    </div>

                    <div className={`dx-fieldset ${styles.buttonDiv}`}>
                        {/*<ValidationSummary id="summary"></ValidationSummary>*/}
                        <Button
                            // onClick={()=>props.setIsLoading(true)}
                            className={styles.button}
                            id="button"
                            text="Хадгалах"
                            type="success"
                            useSubmitBehavior={true} />
                    </div>
                </form>
            </Popup>
        </div>
    )
}