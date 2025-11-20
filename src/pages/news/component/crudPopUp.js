import React, { useContext, useRef, useState, useEffect } from "react";
import DataGrid, {
  Column,
  Editing,
  Popup as DataGridPopup,
  Form,
  Selection,
} from "devextreme-react/data-grid";
import {
  Item,
  Label,
  PatternRule,
  RequiredRule as RequiredRuleForm,
} from "devextreme-react/form";
import List from "devextreme-react/list";
import ArrayStore from "devextreme/data/array_store";
import { Template } from "devextreme-react/core/template";
import { Popup } from "devextreme-react/popup";
import docImage from "../../../assets/imgs/law-component-document.svg";
import notify from "devextreme/ui/notify";
import FileUploader from "devextreme-react/file-uploader";
import OgLoader from "../../../util/OgLoader";
import crudDetailData from "../../../services/api/remainingService";
import _ from "lodash";
import { LoadPanel } from "devextreme-react/load-panel";
import { Button } from "devextreme-react/data-grid";

const CrudPopUp = (props) => {
  const [crudDetailData, setData] = useState([]);
  const getCrudDetailData = async () => {
    // TODO try catch notify
    const payload = await crudDetailData.getCrudSelect(203);
    setData(payload.data);
    // console.log("asd");
    // console.log(payload);
  };
  useEffect(async () => {
    // console.log("asdsda");
    await getCrudDetailData();
  }, []);
  return <h1> Data from parent {props.id}</h1>;
};
export default CrudPopUp;
