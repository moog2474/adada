import { DataGrid, FileUploader, LoadIndicator, Popup, ScrollView, SelectBox, TextBox } from "devextreme-react"
import { Column, Editing, FilterRow, Pager, Lookup, Paging, Button, HeaderFilter, Grouping, LoadPanel } from "devextreme-react/data-grid"
import Form, {
  Item as FormItem1,
  Label,
  RequiredRule,
} from "devextreme-react/form"
import { useEffect } from "react"
import { useState } from "react"
import portalServices from "../../../services/api/portal"
import { Button as DevExtremeButton } from "devextreme-react/button"
import { BsFileEarmarkText, BsFillTrashFill } from "react-icons/bs"
import { BiDownload } from "react-icons/bi"
import { AiFillEye, AiOutlinePaperClip } from "react-icons/ai"
import HtmlEditor, {
  Item,
  MediaResizing,
  Toolbar,
  ImageUpload,
} from "devextreme-react/html-editor"
import { useRef } from "react"
import notify from "devextreme/ui/notify"
import { useContext } from "react"
import { UserContext } from "../../../hooks/UserContext"
import FileServices from "../../../services/api/file"
import { urlServer } from "../../../shared/lib/request"
import styled from "styled-components"
import { BiSolidEditAlt } from "react-icons/bi"
import { custom } from "devextreme/ui/dialog"
import { IoIosApps, IoMdSettings } from "react-icons/io"
const allowedFileExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".docx",
  ".pdf",
  ".xlsx",
]
const ProjectButton = styled(DevExtremeButton)`
  padding: 0.5rem !important;
  background-color: white !important;
  outline: none !important;
  cursor: pointer;
  border: 1px solid #e1e2e3 !important;
  border-radius: 6px !important;
  color: black !important;
  font-weight: 600;
  &.long {
    padding: 0.125rem 1rem !important;
  }
  &.delete {
    background-color: #f66160 !important;
    color: white !important;
    &:hover {
      background-color: #ff6564 !important;
    }
  }
  .dx-button-content {
    padding: 0 !important;
  }
  transition: 0.3s ease;

  &:hover {
    background-color: #cbcfd6 !important;
  }

  &:active {
    background-color: #cfd3db !important;
  }
  svg {
    font-size: 1.2rem;
  }
`
function PagesManager({ orgId }) {
  const [pages, setPages] = useState([])
  const [subMenu, setSubMenu] = useState([])
  const [data, setData] = useState({})
  const [editToggle, setEditToggle] = useState(false)
  const [fileToggle, setFileToggle] = useState(false)
  const [addToggle, setAddToggle] = useState(false)
  const [content, setContent] = useState(null)
  const [title, setTitle] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedSubMenu, setSelectedSubMenu] = useState(null)
  const [showPage, setShowPage] = useState(false)
  const [menu, setMenu] = useState([])
  const { user } = useContext(UserContext)
  const [menuId, setMenuId] = useState(null)
  const [manageMenu, setManageMenu] = useState(false)
  const [manageSubMenu, setManageSubMenu] = useState(false)
  const [activeMenu, setActiveMenu] = useState([])
  const [multiple, setMultiple] = useState([])
  const [fileNames, setFileNames] = useState([])
  const [warningToggle, setWarningToggle] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const HtmlRef = useRef(null)
  const urlRef = useRef(null)

  const onContentChange = (e) => {
    HtmlRef.current = e.value
  }
  useEffect(() => {
    if (orgId) {
      fetchData()
    }
  }, [menuId, orgId])


  const fetchData = async () => {
    try {
      fetchMenu()
      fetchSubMenu()
      fetchPages()
      fetchActiveMenu()
    } catch (error) {
      console.log("error is", error)
    }
  }

  const fetchMenu = async () => {
    try {
      const result = await portalServices.getPortalMenu(orgId)
      if (menuId == null) {
        setMenuId(result?.data?.[0]?.id)
      }
      setMenu(result?.data)
    } catch (error) {
      console.log("error is", error)
    }
  }
  const fetchPages = async () => {
    if (menuId) {
      try {
        const pages = await portalServices.getPortalPages(menuId, orgId)
        setPages(pages?.data)
      } catch (error) {
        console.log("error is", error)
      }
    }
  }
  const fetchActiveMenu = async () => {
    try {
      const activeMenu = await portalServices.getActivePortalMenu(orgId)
      setActiveMenu(activeMenu?.data)
    } catch (error) {
      console.log("error is", error)
    }
  }

  const fetchSubMenu = async () => {
    if (menuId) {
      try {
        const res = await portalServices.getPortalCategories(menuId)
        setSubMenu(res?.data)
      } catch (error) {
        console.log("error is", error)
      }
    }
  }

  const onRemovingEvent = async (id) => {
    try {
      let result = await portalServices.deletePortalPage(id)
      if (result?.code === 200) {
        fetchPages()
        return notify("Амжилттай устгалаа", "success", 4000)
      }
    } catch (error) {
      console.log("the error is", error)
      return notify("Устгах үйлдэл амжилтгүй боллоо", "warning", 3000)
    }
  }

  const handleOnCellPrepared = (e) => {
    let cell = e.cellElement
    let style = cell.style
    style.fontSize = "13px"
    if (e.rowType === "header") {
      style.color = "#15186A"
      style.backgroundColor = "#EEF0F4"
      style.fontWeight = "700"
    }
    if (e.rowType === "data") {
      style.color = "black"
      style.verticalAlign = 'middle'
    }
  }
  const headerValues = [false, 1, 2, 3, 4, 5]
  const sizeValues = ["8pt", "10pt", "12pt", "14pt", "18pt", "24pt", "36pt"]
  const fontValues = [
    "Arial",
    "Courier New",
    "Georgia",
    "Impact",
    "Lucida Console",
    "Tahoma",
    "Times New Roman",
    "Verdana",
    "Montserrat",
  ]
  const ImageUploaderTabs = [{ name: "From This Device", value: ["file"] }]

  const fontOptions = { placeholder: "Фонт" }


  const onTitleChange = (e) => {
    setTitle(e.value)
  }
  const getFileData = async (id) => {
    try {
      const res = await portalServices.getPortalFileNames(id)
      setFileNames(await res.data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleAddPage = async () => {
    setIsLoading(true)
    try {
      let markup = HtmlRef.current

      if (selectedSubMenu == null) {
        notify("Дэд цэс сонгоно уу", "warning", 3000)
        return 0
      }
      if (markup == null) {
        notify("Хуудасны контент оруулна уу", "warning", 3000)
        return 0
      }

      if (title === "") {
        // console.log(title, "is null")
        notify("Гарчиг оруулна уу", "warning", 3000)
        return 0
      }

      let data = {
        portal_menu_category_id: selectedSubMenu,
        org_id: orgId,
        value: markup,
        status: 1,
        youtube_url: urlRef.current,
        created_user_id: user.id,
        title: title,
      }

      const res = await portalServices.addPortalPage(data)
      if (res?.code === 200) {
        if (res.data?.id && multiple.length > 0) {
          await multipleFileSubmit(multiple, res.data?.id, 1)
        }
        setAddToggle(false)
        HtmlRef.current = null
        setTitle("")
        fetchPages()
        return notify(res.message, "success", 4000)
      }
    } catch (error) {
      console.log("the error is", error)
      return notify("Хадгалах үйлдэл амжилтгүй боллоо", "warning", 3000)
    } finally {
      setIsLoading(false)
    }
  }
  const handleDeleteFile = async (file_id) => {
    try {
      let result = await FileServices.deletePortalStructureFile(file_id)
      if (result.code === 200) {
        setWarningToggle(false)
        await getFileData(data.id)
        return notify(result.message, "success", 4000)
      }
    } catch (error) {
      console.log("error", error)
      return notify("Устгах үйлдэл амжилтгүй боллоо", "warning", 3000)
    }
  }
  function FileUploaderCard(props) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div>{props.index + 1}.</div>
        <div className="portalImageCard">
          <div className="meta_data">
            <span className="file_type">
              {props.file_name
                .split(".")
              [props.file_name.split(".").length - 1].toUpperCase()}
            </span>
            <span className="file_size">
              {(props.file_size / 1024).toFixed(2)} kb
            </span>
          </div>
          {/* <img className="thumbnail" src={`${urlServer}/api/file/${props.file_name}`} alt="thumbnail"/> */}
          <div className="text">{props.file_name.slice(14)}</div>

          <div className="controllers">
            <a href={`${urlServer}/api/file/${props.file_name}`}>
              <BiDownload className="look" style={{ fontSize: "1.4rem" }} />
            </a>
            <BsFillTrashFill
              className="delete"
              onClick={() => {
                setSelectedId(props.id)
                setWarningToggle(true)
              }}
              style={{ fontSize: "1.2rem" }}
            />
          </div>
        </div>
      </div>
    )
  }

  const handleEditPage = async () => {
    setIsLoading(true)
    let pageData = {}
    try {
      if (selectedSubMenu !== null) {
        pageData.portal_menu_category_id = selectedSubMenu
      }
      if (title !== "") {
        pageData.title = title
      }
      if (HtmlRef.current !== null) {
        pageData.value = HtmlRef.current
      }
      if (urlRef.current !== null) {
        pageData.youtube_url = urlRef.current
      }
      if (Object.keys(pageData).length === 0) {
        setEditToggle(false)
        return 0
      }
      let res = await portalServices.editPortalPage(pageData, data.id)

      if (res?.code === 200) {
        if (multiple.length > 0) {
          await multipleFileSubmit(multiple, data.id, 2)
        }
        setEditToggle(false)
        HtmlRef.current = null
        setTitle("")
        fetchData()

        return notify(res.message, "success", 4000)
      }
    } catch (error) {
      return notify("Хадгалах үйлдэл амжилтгүй боллоо", "warning", 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const MarkupRender = () => {
    return (
      <HtmlEditor
        height="100%"
        style={{ minHeight: "35rem" }}
        //   width={}
        defaultValue={editToggle ? data.value : null}
        onValueChanged={onContentChange}
        valueType="html"
        id="htmlEditorEdit"
      >
        <MediaResizing enabled={true} />
        <ImageUpload fileUploadMode="base64" tabs={ImageUploaderTabs} />
        <Toolbar multiline={true}>
          <Item name="size" acceptedValues={sizeValues} />
          <Item name="separator" />
          <Item name="font" acceptedValues={fontValues} options={fontOptions} />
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
          <Item name="header" acceptedValues={headerValues} />
          <Item name="separator" />
          <Item name="color" />
          <Item name="background" />
          <Item name="separator" />
          <Item name="link" />
          <Item name="image" />
          <Item name="separator" />
          <Item name="clear" />
          <Item name="codeBlock" />
          <Item name="blockquote" />
          <Item name="separator" />
          <Item name="insertTable" />
          <Item name="deleteTable" />
          <Item name="insertRowAbove" />
          <Item name="insertRowBelow" />
          <Item name="deleteRow" />
          <Item name="insertColumnLeft" />
          <Item name="insertColumnRight" />
          <Item name="deleteColumn" />
          <Item name="separator" />
          <Item widget={"dxButton"} options={toolbarButtonOptions} />
        </Toolbar>
      </HtmlEditor>
    )
  }
  const requestFullscreen = () => {
    /* Get the element you want displayed in fullscreen */
    const element = document.getElementById("htmlEditorEdit")
    // Use a guard clause to exit out of the function immediately
    if (element.requestFullscreen) {
      element.requestFullscreen()
    } else if (element.webkitRequestFullscreen) {
      // Safari
      element.webkitRequestFullscreen()
    } else if (element.msRequestFullscreen) {
      // IE
      element.msRequestFullscreen()
    }
  }
  const toolbarButtonOptions = {
    icon: "fullscreen",
    stylingMode: "text",
    onClick: requestFullscreen,
  }
  const onValueSelectBox = (e) => {
    setSelectedSubMenu(e.value)
  }
  const SelectBoxRender = () => {
    return (
      <SelectBox
        dataSource={subMenu}
        displayExpr="name"
        valueExpr="id"
        width={"100%"}
        onInitialized={selectBoxInit}
        value={selectedSubMenu}
        onValueChanged={onValueSelectBox}
        placeholder="Сонгох"
      />
    )
  }

  const selectBoxInit = () => {
    if (editToggle) {
      setSelectedSubMenu(data.portal_menu_category_id)
    } else {
      setSelectedSubMenu(null)
    }
  }

  const TitleRender = () => {
    return (
      <TextBox
        onValueChanged={onTitleChange}
        defaultValue={editToggle ? data.title : null}
      />
    )
  }
  const renderHandleFile = () => {
    return (
      <Popup
        visible={fileToggle}
        onHiding={() => setFileToggle(false)}
        hideOnOutsideClick={true}
        showCloseButton
        height="auto"
        showTitle
        title="Хавсаргасан файл удирдах"
        width="60%"
        id="renderaddCategoryMenu"
      >
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            {fileNames?.length > 0 ? (
              fileNames?.map((item, index) => (
                <FileUploaderCard key={item.id} {...item} index={index} />
              ))
            ) : (
              <div
                style={{
                  display: "flex",
                  height: "10rem",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <span>Файл хавсаргаагүй байна.</span>
              </div>
            )}
          </div>
        </ScrollView>
      </Popup>
    )
  }
  const renderWarning = () => {
    return (
      <Popup
        visible={warningToggle}
        onHiding={() => setWarningToggle(false)}
        hideOnOutsideClick={true}
        showCloseButton
        height="10rem"
        showTitle
        title={"Устгахдаа итгэлтэй байна уу?"}
        width="22rem"
        id="renderaddCategoryMenu"
      >
        <div className="widget-container">
          <DevExtremeButton
            width={120}
            text="Тийм"
            className="saveButton"
            type="default"
            onClick={() => {
              handleDeleteFile(selectedId)
            }}
          />
          <DevExtremeButton
            width={120}
            text="Болих"
            type="default"
            style={{ borderRadius: "1rem" }}
            onClick={() => {
              setWarningToggle(false)
            }}
          />
        </div>
      </Popup>
    )
  }

  const deleteHandler = async (id) => {
    const customConfirm = custom({
      title: "Баталгаажуулалт",
      messageHtml: "<i>Устгахдаа итгэлтэй байна үү?</i>",
      buttons: [
        {
          text: "Тийм",
          onClick: (e) => {
            return true
          },
        },
        {
          text: "Үгүй",
          onClick: (e) => {
            return false
          },
        },
      ],
    })

    customConfirm.show().then((dialogResult) => {
      setIsLoading(true)
      if (dialogResult) {
        onRemovingEvent(id)
      }
      setIsLoading(false)
    })
  }

  const renderButton = (e, type) => {
    if (type === 1) {
      return (
        <ProjectButton
          hint="Хуудас харах"
          onClick={() => {
            setContent(e?.data?.value)
            setShowPage(true)
          }}
        >
          <AiFillEye />
        </ProjectButton>
      )
    } else if (type === 2) {
      return (
        <ProjectButton
          hint="Файл харах"
          onClick={async () => {
            setData(e.row.data)
            await getFileData(e.row.key)
            setFileToggle(true)
          }}
        >
          <BsFileEarmarkText />
        </ProjectButton>
      )
    } else if (type === 3) {
      return (
        <ProjectButton
          hint="Хуудас өөрчлөх"
          onClick={async () => {
            setData(e.row.data)
            await getFileData(e.row.key)
            setEditToggle(true)
          }}
        >
          <BiSolidEditAlt />
        </ProjectButton>
      )
    } else if (type === 4) {
      return (
        <ProjectButton
          hint="Хуудас устгах"
          className="delete"
          onClick={() => deleteHandler(e.data.id)}
        >
          <BsFillTrashFill />
        </ProjectButton>
      )
    }
  }
  const onUrlChange = (e) => {
    urlRef.current = e.value
  }
  const UrlRender = () => {
    return (
      <TextBox
        label={"Хавсаргах бичлэг /Youtube link оруулна уу/"}
        onValueChanged={onUrlChange}
        defaultValue={editToggle ? data.youtube_url : ""}
      />
    )
  }

  const renderCreateMenu = () => {
    return (
      <Popup
        visible={addToggle}
        onHiding={() => setAddToggle(false)}
        hideOnOutsideClick
        showCloseButton
        height="90vh"
        showTitle
        title={"Хуудас нэмэх"}
        width="60%"
        id="renderCreateMenu"
      >
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            {addToggle && (
              <Form>
                <FormItem1 itemType={"group"} colCount={1} colSpan={2}>
                  <FormItem1 itemType={"group"} colCount={4}>
                    <FormItem1 render={SelectBoxRender} colSpan={3}>
                      <Label text="Дэд цэс сонгох" />
                      <RequiredRule message="Дэд цэс сонгоно уу!" />
                    </FormItem1>
                  </FormItem1>
                  <FormItem1 dataField="title" render={TitleRender}>
                    <Label text="Хуудасны нэр" />
                    <RequiredRule message="Гарчиг оруулна уу!" />
                  </FormItem1>
                  <FormItem1 dataField="markup" render={MarkupRender}>
                    <Label text="Нийтлэл" />
                    <RequiredRule message="Нийтлэл оруулна уу!" />
                  </FormItem1>
                  <FormItem1 render={UrlRender}>
                    <Label text="Бичлэг хавсаргах" />
                  </FormItem1>
                  <FormItem1 render={MultipleImageUploader}>
                    <Label text="Файл хавсаргах" />
                    <RequiredRule message="Зураг оруулна уу!" />
                  </FormItem1>
                </FormItem1>
              </Form>
            )}
            <DevExtremeButton
              icon="plus"
              text={"Нийтлэх"}
              type="default"
              style={{ marginTop: "1rem" }}
              className="saveButton"
              onClick={() => handleAddPage()}
            >
              <span className="dx-button-text">
                <LoadIndicator
                  style={{ height: 20, width: 20 }}
                  visible={isLoading}
                />
                {!isLoading && <span>Хадгалах</span>}
              </span>
            </DevExtremeButton>
          </div>
        </ScrollView>
      </Popup>
    )
  }

  const MultipleImageUploader = () => {
    return (
      <div style={{ transform: "translateY(-.85rem)" }}>
        <div style={{ display: "flex", position: "relative", fontWeight: 700 }}>
          <AiOutlinePaperClip
            style={{
              zIndex: 10,
              position: "absolute",
              top: ".7rem",
              left: ".5rem",
              strokeWidth: 2
            }}
          />
          <FileUploader
            allowedFileExtensions={allowedFileExtensions}
            onValueChanged={onMultiplePhotoChange}
            selectButtonText="‎‎ Файл"
            multiple={true}
            labelText=""
            accept="*"
            uploadMode="useForm"
          />{" "}
        </div>
        <div className="note" style={{ marginTop: ".25rem" }}>
          {"Файлын өргөтгөл: "}
          <span>.jpg, .jpeg, .png .pdf .docx .xlsx</span>
        </div>
      </div>
    )
  }
  const onMultiplePhotoChange = (e) => {
    setMultiple(e.value)
  }
  const multipleFileSubmit = async (fileData, id, type) => {
    try {
      let data = new FormData()
      for (let i = 0; i < fileData.length; i++) {
        data.append("file", fileData[i])
      }
      const res = await FileServices.uploadMultiplePortalFiles(data, id, type)
      if (res.code === 200) {
        setMultiple([])
        return res.data
      }
    } catch (error) {
      return notify("Хадгалах үйлдэл амжилтгүй боллоо", "warning", 3000)
    }
  }

  const renderStatus = (e) => {
    let check = e.data.hasOwnProperty("pmo_status")
    let status = check ? e?.data?.pmo_status : e?.data?.status
    let style = {
      padding: ".5rem 0",
      borderRadius: ".4rem",
      margin: "0 .5rem",
    }
    let activeStyle = {
      backgroundColor: "#50C687",
      color: "white",
    }
    let inactiveStyle = {
      backgroundColor: "#EEF0F4",
      color: "#CFCFCF",
    }
    if (status === 1) {
      return <div style={{ ...activeStyle, ...style }}>Идэвхитэй</div>
    }
    return <div style={{ ...inactiveStyle, ...style }}>Идэвхигүй</div>
  }

  const onSavedMain = async (e) => {
    const { changes } = e;
    if (!changes.length) return;

    const { type, data, key } = changes[0];
    setIsLoading(true);

    try {
      switch (type) {
        case "insert": {
          const exists = await portalServices.getPortalMenuByPath(data.menu_path);
          if (exists?.code === 200) {
            notify("Цэсийн зам давхардаж байна", "warning", 3000);
            return;
          }

          const payload = {
            name: data.name,
            menu_path: data.menu_path,
            status: 1,
            menu_type: [1],
            created_user_id: user.id,
          };

          const res = await portalServices.actionMenu(orgId, null, "create", payload);
          if (res?.code === 200) notify("Амжилттай үүсгэлээ", "success", 4000);
          break;
        }

        case "update": {
          const res = await portalServices.actionMenu(orgId, key, "update", data);
          if (res?.code === 200) notify("Амжилттай заслаа", "success", 4000);
          break;
        }

        case "remove": {
          const res = await portalServices.actionMenu(orgId, key, "remove");
          if (res?.code === 200) notify("Амжилттай устгалаа", "success", 4000);
          break;
        }

        default:
          break;
      }
    } catch (error) {
      const messages = {
        insert: "Хадгалах үйлдэл амжилтгүй боллоо",
        update: "Өөрчлөх хүсэлт амжилтгүй боллоо",
        remove: "Устгах үед алдаа гарлаа",
      };
      notify(messages[type] || "Алдаа гарлаа", "warning", 3000);
    } finally {
      setIsLoading(false);
      fetchData();
    }
  };

  const onSaved = async (e) => {
    const { changes } = e;
    if (!changes.length) return;

    const { type, data, key } = changes[0];
    setIsLoading(true);

    try {
      let payload = type === 'remove' ? {key: key} : data;

      let action = type;
      let messages = {
        insert: {
          success: "Дэд цэс амжилттай үүсгэлээ",
          error: "Дэд цэс үүсгэхэд алдаа гарлаа"
        },
        update: {
          success: "Дэд цэс амжилттай заслаа",
          error: "Дэд цэс засах явцад алдаа гарлаа"
        },
        remove: {
          success: "Дэд цэс амжилттай усгалаа",
          error: "Дэд цэс утсгахад алдаа гарлаа"
        }
      };

      if (type === "insert") {
        payload = {
          ...data,
          created_user_id: user.id,
          start_of_ancestry: user.start_of_ancestry,
          portal_menu_id: menuId
        };
      }
      
      const res = await portalServices.actionSubMenu(payload, action);

      if (res.code === 200) {
        notify(messages[type].success, "success", 3000);
      } else {
        notify(messages[type].error, "error", 3000);
      }
    } catch (err) {
      notify(
        type === "insert"
          ? "Дэд цэс үүсгэхэд алдаа гарлаа"
          : "Дэд цэс засах явцад алдаа гарлаа",
        "error",
        3000
      );
    } finally {
      setIsLoading(false);
      fetchSubMenu();
      fetchPages();
    }
  };

  const onEditorPreparing = (e) => {
    if (e.parentType === "dataRow") {
        if (['createdAt', 'created_user_name'].includes(e.dataField)) {
          e.allowEditing = false;
          e.editorOptions.readOnly = true;
          e.editorOptions.disabled = true;
        }
    }
  }
  const dateGridTexts = {
    addRow: 'Нэмэх',
    cancelAllChanges: "Болих",
    cancelRowChanges: "Болих",
    confirmDeleteTitle: "Баталгаажуулах",
    deleteRow: "Устгах",
    saveAllChanges: "Хадгалах",
    saveRowChanges: "Хадгалах",
    undeleteRow: "Буцаах",
    validationCancelChanges: "Баталгаажуулах болих",
    trueText: "Тийм",
    falseText: "Үгүй",
  }
  const renderManageMenu = () => {
    return (
      <Popup
        visible={manageMenu}
        onHiding={() => setManageMenu(false)}
        hideOnOutsideClick
        showCloseButton
        height="auto"
        showTitle
        title={"Үндсэн цэс"}
        width="60rem"
        id="renderEditMenu"
      >
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            <DataGrid
              id="dataGrid"
              dataSource={activeMenu}
              keyExpr="id"
              wordWrapEnabled={true}
              grouping={true}
              noDataText="Дата байхгүй байна."
              // onRowRemoved={onRemovingActiveMenu}
              showBorders={true}
              style={{ flexWrap: "wrap" }}
              showRowLines={true}
              onSaved={onSavedMain}
              onCellPrepared={handleOnCellPrepared}
              hoverStateEnabled={true}
              onEditorPreparing={onEditorPreparing}
              allowColumnResizing={true}
            >
              <FilterRow visible={true} />
              <HeaderFilter
                visible={true}
                texts={{
                  emptyValue: "Хоосон",
                  cancel: "Болих",
                }}
              />
              <Grouping />
              <Editing
                allowAdding={true}
                allowUpdating={true}
                allowDeleting={true}
                mode="row"
                height="20rem"
                useIcons
                texts={{...dateGridTexts, confirmDeleteMessage: "Үндсэн цэс устгах уу?"}}
              >
              </Editing>
              <Pager
                allowedPageSizes={[10, 20, 50, 100]}
                showPageSizeSelector={true}
                showNavigationButtons={true}
                visible="true"
              />
              <Paging defaultPageSize={10} />

              <Column
                dataField="createdAt"
                dataType="date"
                colCount={1}
                colSpan={2}
                caption="Үүсгэсэн огноо"
                alignment={"center"}
                // allowEditing={false}
                allowFiltering={true}
                format='yyyy-MM-dd'
                width={"10rem"}
              />
              <Column
                dataField="created_user_name"
                colCount={1}
                // allowEditing={false}
                colSpan={2}
                alignment="center"
                caption="Нийтлэсэн"
                allowFiltering={true}
              />
              <Column
                dataField="name"
                colCount={1}
                allowGrouping={true}
                // allowEditing={false}
                colSpan={2}
                alignment={"center"}
                caption="Цэс"
              />
              <Column
                dataField="menu_path"
                colCount={1}
                colSpan={2}
                alignment={"center"}
                caption="Цэсийн зам"
                allowFiltering={true}
                cellRender={(e) => `/${e.value}`}
              />
              <Column
                colCount={1}
                colSpan={2}
                dataField="pmo_status"
                caption="Идэвхитэй эсэх"
                alignment="center"
                cellRender={renderStatus}
              >
                <Lookup
                  dataSource={[
                    { id: 1, status_name: "Идэвхитэй" },
                    { id: 0, status_name: "Идэвхигүй" },
                  ]}
                  valueExpr="id"
                  displayExpr="status_name"
                />
              </Column>
              <Column
                type="buttons"
                buttons={[
                  {
                    name: "edit",
                    icon: "edit",
                    hint: "Засах"
                  },
                  {
                    name: "delete",
                    icon: "remove",
                    visible: (e) => !e.row.isEditing
                  }
                ]}
              />
            </DataGrid>
          </div>
        </ScrollView>
      </Popup>
    )
  }
  const renderManageSubMenu = () => {
    return (
      <Popup
        visible={manageSubMenu}
        onHiding={() => setManageSubMenu(false)}
        hideOnOutsideClick
        showCloseButton
        height="auto"
        showTitle
        title={"Дэд цэс удирдах"}
        width="60rem"
        id="renderEditMenu"
      >
           <LoadPanel
          visible={isLoading}
          shading={true}
          showIndicator={true}
          showPane={true}
          message="Түр хүлээнэ үү..."
          shadingColor="rgba(0,0,0,0.4)"
          position={{ of: '#renderEditMenu' }}
        />
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            <DataGrid
              id="dataGrid"
              dataSource={subMenu}
              keyExpr="id"
              wordWrapEnabled={true}
              grouping={true}
              noDataText="Дата байхгүй байна."
              // onRowRemoved={onRemovingActiveMenu}
              showBorders={true}
              style={{ flexWrap: "wrap" }}
              showRowLines={true}
              onSaved={onSaved}
              onCellPrepared={handleOnCellPrepared}
              hoverStateEnabled={true}
              onEditorPreparing={onEditorPreparing}
              allowColumnResizing={true}
            >
              <FilterRow visible={true} />
              <HeaderFilter
                visible={true}
                texts={{
                  emptyValue: "Хоосон",
                  cancel: "Болих",
                }}
              />
              <Editing
                allowAdding={true}
                allowUpdating={true}
                allowDeleting={true}
                mode="row"
                height="20rem"
                useIcons
                texts={{...dateGridTexts, confirmDeleteMessage: "Дэд цэс устгах уу?"}}
              >
              </Editing>
              <Paging defaultPageSize={10} />
              <Column
                dataField="createdAt"
                dataType="date"
                colCount={1}
                colSpan={2}
                caption="Үүсгэсэн огноо"
                alignment={"center"}
                // allowEditing={false}
                allowFiltering={true}
                format='yyyy-MM-dd'
                width={"10rem"}
              />
              <Column
                dataField="name"
                colCount={1}
                allowGrouping={true}
                // allowEditing={false}
                colSpan={2}
                alignment={"center"}
                caption="Дэд цэс"
              />
              <Column
                colCount={1}
                colSpan={2}
                dataField="status"
                caption="Идэвхитэй эсэх"
                alignment="center"
                cellRender={renderStatus}
              >
                <Lookup
                  dataSource={[
                    { id: 1, status_name: "Идэвхитэй" },
                    { id: 0, status_name: "Идэвхигүй" },
                  ]}
                  valueExpr="id"
                  displayExpr="status_name"
                />
              </Column>
              <Column
                type="buttons"
                buttons={[
                  {
                    name: "edit",
                    icon: "edit",
                    hint: "Засах"
                  },
                  {
                    name: "delete",
                    icon: "remove",
                    visible: (e) => !e.row.isEditing
                  }

                ]}
              />
            </DataGrid>
          </div>
        </ScrollView>
      </Popup>
    )
  }
  const renderEditMenu = () => {
    return (
      <Popup
        visible={editToggle}
        onHiding={() => setEditToggle(false)}
        hideOnOutsideClick
        showCloseButton
        height="90vh"
        showTitle
        title={"Хуудас засах"}
        width="65%"
        id="renderEditMenu"
      >
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            {editToggle && (
              <Form>
                <FormItem1 itemType={"group"} colCount={1} colSpan={2}>
                  <FormItem1 render={SelectBoxRender}>
                    <Label text="Дэд цэс сонгох" />
                    <RequiredRule message="Дэд цэс сонгоно уу!" />
                  </FormItem1>
                  <FormItem1 dataField="title" render={TitleRender}>
                    <Label text="Гарчиг" />
                    <RequiredRule message="Гарчиг оруулна уу!" />
                  </FormItem1>
                  <FormItem1 dataField="markup" render={MarkupRender}>
                    <Label text="Нийтлэл" />
                    <RequiredRule message="Нийтлэл оруулна уу!" />
                  </FormItem1>
                  <FormItem1 render={UrlRender}>
                    <Label text="Бичлэг хавсаргах" />
                  </FormItem1>
                  <FormItem1 render={MultipleImageUploader}>
                    <Label text="Файл хавсаргах" />
                    <RequiredRule message="Зураг оруулна уу!" />
                  </FormItem1>
                </FormItem1>
              </Form>
            )}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "flex-start",
                marginTop: "2rem",
                gap: ".25rem",
              }}
            >
              <span style={{ width: 143 }}>Хавсаргасан файлууд:</span>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  gap: ".5rem",
                }}
              >
                {fileNames &&
                  fileNames.map((item) => (
                    <a href={`${urlServer}/api/file/${item.file_name}`}>
                      {item.file_name.slice(14)}
                    </a>
                  ))}
              </div>
            </div>
            <DevExtremeButton
              icon="plus"
              text={"Нийтлэх"}
              type="default"
              style={{ marginTop: "1rem" }}
              className="saveButton"
              onClick={() => handleEditPage()}
            >
              <span className="dx-button-text">
                <LoadIndicator
                  style={{ height: 20, width: 20 }}
                  visible={isLoading}
                />
                {!isLoading && <span>Хадгалах</span>}
              </span>
            </DevExtremeButton>
          </div>
        </ScrollView>
      </Popup>
    )
  }
  const onTypeInit = () => {
    setMenuId(menu?.[0]?.id)
  }
  const renderShowPage = () => {
    return (
      <Popup
        visible={showPage}
        onHiding={() => setShowPage(false)}
        hideOnOutsideClick={true}
        showCloseButton
        height="90vh"
        showTitle
        title="Хуудас харах"
        width="65%"
        id="renderaddCategoryMenu"
      >
        <ScrollView height="100%" width="100%">
          <div className="widget-container">
            {content && (
              <div
                style={{ width: "100%", height: "100%" }}
                dangerouslySetInnerHTML={{ __html: content }}
              ></div>
            )}
          </div>
        </ScrollView>
      </Popup>
    )
  }
  const cardStyle = {
    margin: "0 1rem",
    padding: "1rem",
    border: "1px solid #eff0f3",
    borderTop: "none",
    borderBottomLeftRadius: "15px",
    borderBottomRightRadius: "15px",
  }
  return (
    <>
      <div style={cardStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <div style={{ display: 'flex', gap: 20 }}>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontWeight: 700 }}>Цэс:</span>
              <SelectBox
                id="custom-templates"
                dataSource={menu}
                displayExpr="name"
                valueExpr="id"
                placeholder="Сонгох... "
                value={menuId}
                onValueChanged={(e) => {
                  setMenuId(e.value)
                }}
                onInitialized={onTypeInit}
              />
              <ProjectButton
                hint="Цэс удирдах"
                type="default"
                onClick={() => {
                  setManageMenu(true)
                }}
              >
                <IoMdSettings />
              </ProjectButton>
              <ProjectButton
                hint="Дэд цэс удирдах"
                type="default"
                onClick={() => {
                  setManageSubMenu(true)
                }}
              >
                <IoIosApps />
              </ProjectButton>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {/* <span style={{ fontWeight: 700 }}>Дэд цэс:</span>
              <SelectBox
                id="custom-templates"
                dataSource={subMenu}
                displayExpr="name"
                valueExpr="id"
                placeholder="Сонгох... "
                value={subMenuId}
                onValueChanged={(e)=>{
                  setSubMenuId(e.value)
                }}
                // onInitialized={onTypeInit}
              /> */}

            </div>
          </div>
          <ProjectButton
            width={200}
            text="Хуудас нэмэх"
            className="projectButton"
            type="default"
            onClick={() => {
              setSelectedSubMenu(null)
              setContent(null)
              setAddToggle(true)
            }}
          />
        </div>
        <DataGrid
          id="dataGrid"
          dataSource={pages}
          keyExpr="id"
          focusedRowEnabled={true}
          wordWrapEnabled={true}
          grouping={{ autoExpandAll: true, expandMode: "rowClick" }}
          noDataText="Дата байхгүй байна."
          showBorders={true}
          style={{ flexWrap: "wrap" }}
          showRowLines={true}
          onCellPrepared={handleOnCellPrepared}
          hoverStateEnabled={true}
          allowColumnResizing={true}
        >
          <FilterRow visible={true} />
          <HeaderFilter
            visible={true}
            texts={{
              emptyValue: "Хоосон",
              cancel: "Болих",
            }}
          />
          <Editing
            allowUpdating={true}
            allowDeleting={true}
            mode="popup"
            height="20rem"
            texts={{
              cancelAllChanges: "Болих",
              cancelRowChanges: "Болих",
              confirmDeleteMessage: "Энэ хуудсыг устгах уу?",
              confirmDeleteTitle: "Баталгаажуулах",
              deleteRow: "Устгах",
              saveAllChanges: "Хадгалах",
              saveRowChanges: "Хадгалах",
              undeleteRow: "Буцаах",
              validationCancelChanges: "Баталгаажуулах болих",
              trueText: "Тийм",
              falseText: "Үгүй",
            }}
          >
            <Button name="save" text="Хадгалах" />
            <Button name="cancel" text="Цуцлах" />
            <Button />
          </Editing>
          <Pager
            allowedPageSizes={[10, 20, 50, 100]}
            showPageSizeSelector={true}
            showNavigationButtons={true}
            visible="true"
          />
          <Paging defaultPageSize={10} />
          <Column
            dataField="createdAt"
            dataType="date"
            colCount={1}
            colSpan={2}
            width="10rem"
            alignment={"center"}
            caption="Үүсгэсэн огноо"
            allowEditing={false}
            allowFiltering={true}
          />
          <Column
            dataField="updatedAt"
            dataType="date"
            alignment={"center"}
            colCount={1}
            colSpan={2}
            width="12rem"
            caption="Шинэчилсэн огноо"
            allowEditing={false}
          />
          <Column
            dataField="created_user_name"
            colCount={1}
            colSpan={2}
            alignment="center"
            caption="Нийтлэсэн"
            allowFiltering={true}
          />
          <Column
            dataField="category_name"
            colCount={1}
            colSpan={2}
            alignment={"center"}
            caption="Дэд цэс"
            defaultGroupIndex={0}
            allowFiltering={true}
          />

          {/* </Column> */}
          <Column
            dataField="title"
            colCount={1}
            colSpan={2}
            allowFiltering={true}
            alignment="center"
            caption="Гарчиг"
          />
          {/* <Column
            colCount={1}
            colSpan={2}
            caption="Хуудас"
            alignment="center"
            cellRender={renderPage}
          /> */}
          <Column type="buttons" caption={"Үйлдэл"}>
            <Button render={(e) => renderButton(e, 1)} />
            <Button render={(e) => renderButton(e, 2)} />
            <Button render={(e) => renderButton(e, 3)} />
            <Button render={(e) => renderButton(e, 4)} />
            <Button name="save" text="Хадгалах" />
            <Button name="cancel" text="Цуцлах" />

            <Button />
          </Column>
        </DataGrid>
      </div>
      {renderShowPage()}
      {renderEditMenu()}
      {renderCreateMenu()}
      {renderManageMenu()}
      {renderManageSubMenu()}
      {renderHandleFile()}
      {renderWarning()}
    </>
  )
}

export default PagesManager
