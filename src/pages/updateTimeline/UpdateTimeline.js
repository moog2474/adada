import React, { useState, useEffect, useCallback } from "react";
import Button from "devextreme-react/button"
import {DataGrid, Column, Button as DButton} from "devextreme-react/data-grid";
import {TextBox} from "devextreme-react/text-box";
import {TextArea} from "devextreme-react/text-area"
import {DateBox} from "devextreme-react";
import {SelectBox} from "devextreme-react/select-box";
import { Toast, Position } from 'devextreme-react/toast';
import { confirm, custom } from 'devextreme/ui/dialog';
import Popup from "devextreme-react/popup";
import PortalServices from "../../services/api/portal"

const TimelineDetailPopup = (props) => {
  console.log('props', props)
  return (<div style={{display: "flex", gap: 10, flexDirection: "column"}}>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Гарчиг:</div><div style={{flex: 1}}><TextBox value={props.data?.title} valueChangeEvent={"keyup"} onValueChanged={(e) => props.onChange({type: 'title', value: e.value})} maxLength={200}/></div>
    </div>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Агуулга:</div><div style={{flex: 1}}><TextArea value={props.data?.description} valueChangeEvent={"keyup"} onValueChanged={(e) => props.onChange({type: 'description', value: e.value})} height={100} maxLength={500}/></div>
    </div>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Бүлэг:</div><div style={{flex: 1}}><TextBox value={props.data?.group} valueChangeEvent={"keyup"} onValueChanged={(e) => props.onChange({type: "group", value: e.value})}/></div>
    </div>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Төрөл:</div><div style={{flex: 1}}><SelectBox valueExpr={"id"} displayExpr={"name"} placeHolder={"сонгох"} value={props.data?.type} valueChangeEvent={"keyup"}  onValueChanged={(e) => props.onChange({type: 'type', value: e.value})} items={[{id: 1, name: "Portal"}, {id: 2, name: "Opengov"}]}/></div>
    </div>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Шинэчлэгдсэн огноо:</div><div style={{flex: 1}}><DateBox value={props.data?.portalUpdateDate} valueChangeEvent={"keyup"} onValueChanged={(e) => props.onChange({type: 'portalUpdateDate', value: e.value})}/></div>
    </div>
    <div style={{display: "flex", gap: 20, alignItems: "center"}}>
      <div style={{minWidth: 150}}>Эрэмбэ:</div><div style={{flex: 1}}><TextBox value={props.data?.order} valueChangeEvent={"keyup"} onValueChanged={(e) => props.onChange({type: "order", value: e.value})}/></div>
    </div>
    <div style={{display: "flex", gap: 10, justifyContent: "flex-end"}}>
      <Button
          text={"Хадгалах"}
          type="success"
          stylingMode="contained"
          onClick={(e) => props.addData()}
      />
      <Button
          text={"Буцах"}
          type="danger"
          stylingMode="contained"
          onClick={(e) => props.closePopup()}
      />
    </div>
  </div>)
}

const typeCell = (cellData) => {
  switch (cellData.value) {
    case 1: return "Portal";
    case 2: return "Opengov"
  }
}

const UpdateTimeline = (props) => {
  const [timelineList, setTimelineList] = useState([]);
  const [popupVisible, setPopupVisible] = useState(false);
  const [currentTimeline, setCurrentTimeline] = useState({
    portalUpdateDate: new Date()
  });
  const [toastConfig, setToastConfig] = useState({
    isVisible: false,
    type: 'info',
    message: ''
  })

  useEffect(() => {
    getUpdateTimeline();
  }, []);

  const getUpdateTimeline = () => {
    PortalServices.getUpdateTimeline()
        .then((r) => {
          // console.log('r', r);
          setTimelineList(r?.data || []);
        })
        .catch((e) => {
          console.log('e', e)
          setTimelineList([]);
        });
  }

  const showPopup = useCallback(
      (timeline) => {
        setCurrentTimeline(timeline);
        setPopupVisible(true);
      },
      [setCurrentTimeline, setPopupVisible],
  );
  const handlePopupHidden = useCallback(() => {
    setCurrentTimeline({portalUpdateDate: new Date()})
    setPopupVisible(false);
  }, [setPopupVisible]);

  const onEditIconClick = useCallback((e) => {
    console.log('onEditIconClick', e.row.data);
    showPopup(e.row.data);
  });

  const onRemoveIconClick = useCallback((e) => {
    let data = e.row.data;
    // console.log('onRemoveIconClick', data);
    // let result = confirm(`<i>Та '${data.title}' цагалбарыг устгах уу ?</i>`, "Устгах");
    // result.then((dialogResult) => {
    //   alert(dialogResult ? "Confirmed" : "Canceled");
    // });

    let myDialog = custom({
      title: "Устгах",
      messageHtml: `<i>Та '${data.title}' цагалбарыг устгах уу ?</i>`,
      buttons: [{
          text: "Тийм",
          onClick: (e) => {
            return { buttonText: "yes" }
          }
        },
        {
          text: "Үгүй",
          onClick: (e) => {
            return { buttonText: "no" }
          }
        }
      ]
    });
    myDialog.show().then((dialogResult) => {
      console.log(dialogResult, dialogResult.buttonText, data.id);

      if (dialogResult.buttonText === "yes") {
        PortalServices.removeUpdateTimeline(data.id).then(v => {
          getUpdateTimeline();
          setToastConfig({
            ...toastConfig,
            isVisible: true,
            type: "success",
            message: "Амжилттай устгалаа",
          });
        }).catch(e => {
          setToastConfig({
            ...toastConfig,
            isVisible: true,
            type: "warning",
            message: "Устгахад алдаа гарлаа",
          });
        })
      }
    });
  })

  const onChangeData = useCallback((data) => {
    // console.log('onChangeData', data);
    switch (data.type) {
      case "title":
        setCurrentTimeline({
          ...currentTimeline,
          title: data.value
        })
        break;
      case "description":
        setCurrentTimeline({
          ...currentTimeline,
          description: data.value
        })
        break;
      case "type":
        setCurrentTimeline({
          ...currentTimeline,
          type: data.value
        })
        break;
      case "order":
        setCurrentTimeline({
          ...currentTimeline,
          order: data.value
        })
        break;
      case "group":
        setCurrentTimeline({
          ...currentTimeline,
          group: data.value
        })
        break;
      case "portalUpdateDate":
        setCurrentTimeline({
          ...currentTimeline,
          portalUpdateDate: data.value
        })
        break;
    }
  });

  const addData = useCallback(() => {
    PortalServices.addUpdateTimeline(currentTimeline).then((r) => {
      getUpdateTimeline();
      let message = "Амжилттай нэмэгдлээ";
      if (currentTimeline.id) {
        message = "Амжилттай шинэчлэгдлээ"
      }
      setToastConfig({
        ...toastConfig,
        isVisible: true,
        type: "success",
        message,
      });
      handlePopupHidden();
    }).catch(e => {
      console.log('addUpdateTimeline error', e);
      let message = "Мэдээлэл нэмэхэд алдаа гарлаа";
      if (currentTimeline.id) {
        message = "Мэдээлэл шинэчлэхэд алдаа гарлаа";
      }
      setToastConfig({
        ...toastConfig,
        isVisible: true,
        type: "warning",
        message
      });
    })
  });

  const onHiding = useCallback(() => {
    setToastConfig({
      ...toastConfig,
      isVisible: false,
    });
  }, [toastConfig, setToastConfig]);

  return (<div style={{display: "flex", flexDirection: "column", padding: 20, gap: 20}} id={"updateTimeline"}>
    <h3>Улсын төсвийн цагалбар</h3>
    <Button text="Үүсгэх" width={100} onClick={() => setPopupVisible(true)}/>

    <DataGrid
        dataSource={timelineList}
        showBorders={true}
        rowAlternationEnabled={true}
        columnAutoWidth={true}
        wordWrapEnabled={true}
    >
      <Column dataField={"id"} caption={"№"} width={50}/>
      <Column dataField={"title"} caption={"Гарчиг"}/>
      <Column dataField={"description"} caption={"Агуулга"}/>
      <Column dataField={"group"} caption={"Бүлэг"}/>
      <Column dataField={"type"} caption={"Төрөл"} cellRender={typeCell}/>
      <Column dataField={"order"} caption={"Эрэмбэ"} width={70}/>
      <Column dataField={"portalUpdateDate"} caption={"Огноо"} dataType={"date"} format={"yyyy-MM-dd"} width={150}/>
      <Column caption={"Үйлдэл"} width={110} type="buttons">
        <DButton
            hint="Засварлах"
            icon="edit"
            // visible={isCloneIconVisible}
            // disabled={isCloneIconDisabled}
            onClick={onEditIconClick}
        />
        <DButton
            hint="Delete"
            icon="trash"
            // visible={isCloneIconVisible}
            // disabled={isCloneIconDisabled}
            onClick={onRemoveIconClick}
        />
      </Column>
    </DataGrid>

    <Popup
        width={660}
        height={465}
        showTitle={true}
        title={"Системийн шинэчлэл оруулах"}
        dragEnabled={false}
        hideOnOutsideClick={true}
        visible={popupVisible}
        onHiding={handlePopupHidden}
        contentRender={() => {
          return <TimelineDetailPopup
              data={currentTimeline}
              onChange={onChangeData}
              addData={addData}
              closePopup={handlePopupHidden}
          />
        }}
        showCloseButton={true}
    />

    <Toast
        visible={toastConfig.isVisible}
        message={toastConfig.message}
        type={toastConfig.type}
        onHiding={onHiding}
        width={300}
        height={50}
        displayTime={1500}
    >
      <Position my={"top right"} at={"top right"} of={"updateTimeline"} offset={"40 20"}/>
    </Toast>
  </div>)
}

export default UpdateTimeline;
