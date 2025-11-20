import React, {useState, useCallback, useRef, useContext} from 'react';

// components
import {Popup} from "devextreme-react/popup";
import HtmlEditor, { Toolbar, MediaResizing, Item } from "devextreme-react/html-editor";
import ScrollView from "devextreme-react/scroll-view";
import Form, {Item as FormItem, RequiredRule, Label, ButtonItem} from "devextreme-react/form";
import FileUploader from 'devextreme-react/file-uploader';
import notify from "devextreme/ui/notify";

// static
import '../css/styles.css';

// service and context
import newsServices from "../../../services/api/news";
import {UserContext} from "../../../hooks/UserContext";
import FileServices from "../../../services/api/file";

let markup = '';

const NewsForm = (props) => {

    const {user} = useContext(UserContext);

    const {formVisible, setFormVisible, news, getAllNews, setIsLoading} = props;

    const htmlEditorRef = useRef();
    const [img, setImg] = useState([]);
    const [newsObj, setNewsObj] = useState({...news});
    const formRef = useRef(null);

    const sizeValues = ['8pt', '10pt', '12pt', '14pt', '18pt', '24pt', '36pt'];

    const fontValues = ['Arial', 'Courier New', 'Georgia', 'Impact', 'Lucida Console', 'Tahoma', 'Times New Roman', 'Verdana'];

    const sizeOptions = { placeholder: 'Хэмжээ' }

    const fontOptions = { placeholder: 'Фонт' }

    const textOptions = { height: 90, placeholder: "Нийтлэлийн тайлбар..." }

    const titleOptions = { placeholder: "Нийтлэлийн гарчиг" }

    const buttonOptions = {
        text: 'Хадгалах',
        method: 'submit',
        type: 'success',
        useSubmitBehavior: true,
    };

    const onHtmlEditorPopupHiding = useCallback(() => {
        setFormVisible(false);
    }, []);

    const imgChangeHandler = (e) => {
        setImg(e.value);
    };

    const fileSubmit = async () => {
        try {
            let data = new FormData();
            data.append('file', img[0]);
            const res = await FileServices.uploadFile(data);
            return res.data.id;
        } catch (e) {
            console.log(e);
            return notify("Алдаатай Файл байна!", "warning", 3000);
        }
    };

    const cleanForm = async (result) => {
        formRef.current.instance.resetValues();
        await getAllNews();
        setIsLoading(false);
        return notify(result.message, "success", 4000)
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        if (img.length === 0) return notify("Зураг оруулна уу!", "warning", 3000);
        setFormVisible(false);
        setIsLoading(true);

        newsObj.file_id = await fileSubmit();
        newsObj.markup = markup;
        newsObj.created_user_id = user.id;
        newsObj.org_id = user.org_id;

        try {
            const result = await newsServices.addNews(newsObj);
            if (result.code === 200) {
                await cleanForm(result);
            } else {
                return notify(result.message, "warning", 4000);
            }
        } catch (e) {
            console.log(e, ' - > error')
            return notify("Хадгалах үйлдэл амжилтгүй боллоо!", "warning",4000)
        }
    };

    const consoleChange = (e) => {
        htmlEditorRef.current = e.value;
        markup = e.value;
    };

    return (
        <React.Fragment>
            <Popup
                visible={formVisible}
                onHiding={onHtmlEditorPopupHiding}
                showCloseButton={true}
                hideOnOutsideClick={true}
                title="Мэдээ мэдээлэл"
                width={1200}
                height={600}
                dragEnabled={false}
            >
                <ScrollView height="90%" width="100%">
                    <form onSubmit={submitHandler} className='form-container'>
                        <h1 className='html-editor-title'>Нийтлэлийн нүүр</h1>

                        <Form className="news-form" formData={newsObj} ref={formRef}>
                            <FormItem dataField="news_title" isRequired={true} editorOptions={titleOptions}>
                                <Label text="Гарчиг" />
                                <RequiredRule
                                    message="Гарчиг оруулна уу!"
                                />
                            </FormItem>
                            <FormItem dataField="news_text" isRequired={true} editorType="dxTextArea" editorOptions={textOptions}>
                                <Label text="Тайлбар" />
                                <RequiredRule
                                    message="Тайлбар оруулна уу!"
                                />
                            </FormItem>

                            <ButtonItem className='news-form-submit-btn' horizontalAlignment="center" buttonOptions={buttonOptions} />
                        </Form>

                        <div className="file-uploader-container">
                            <FileUploader onValueChanged={imgChangeHandler} selectButtonText="Select photo" labelText="Нийтлэлийн нүүр зураг оруулна уу." accept="image/*" uploadMode="useForm" />
                        </div>

                        <h1 className='html-editor-title'>Нийтлэл</h1>

                        <HtmlEditor
                            height="400px"
                            onValueChanged={consoleChange}
                            ref={htmlEditorRef}
                        >
                            <MediaResizing enabled={true} />
                            <Toolbar >
                                <Item name="undo" />
                                <Item name="separator" />
                                <Item name="redo" />
                                <Item name="separator" />
                                <Item name="size" acceptedValues={sizeValues} options={sizeOptions}/>
                                <Item name="separator" />
                                <Item name="font" acceptedValues={fontValues} options={fontOptions}/>
                                <Item name="separator" />
                                <Item name="bold" />
                                <Item name="italic" />
                                <Item name="strike" />
                                <Item name="underline" />
                                <Item name="separator" />
                                <Item name="alignLeft" />
                                <Item name="alignCenter" />
                                <Item name="alignRight" />
                                <Item name="alignJustify" />
                                <Item name="separator" />
                                <Item name="orderedList" />
                                <Item name="bulletList" />
                                <Item name="separator" />
                                <Item name="separator" />
                                <Item name="link" />
                                <Item name="separator" />
                            </Toolbar>
                        </HtmlEditor>
                    </form>
                </ScrollView>
            </Popup>
        </React.Fragment>
    )
};

export default NewsForm;