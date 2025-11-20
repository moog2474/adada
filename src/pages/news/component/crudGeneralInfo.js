import React, { useState, useEffect, useRef } from "react";
import DataGrid, {
    Column,
    Editing,
    Popup as DataGridPopup,
    Form,
    Selection, Button as ActionButton, FormItem,
} from "devextreme-react/data-grid";
import {
    Item,
    Label,
    PatternRule,
    ButtonItem,
    Lookup,
    SearchPanel,
    RequiredRule as RequiredRuleForm,
} from "devextreme-react/form";
import { TreeList } from "devextreme-react";
import List from "devextreme-react/list";
import {Button as DevExtremeButton} from "devextreme-react/button"
import ArrayStore from "devextreme/data/array_store";
import { Template } from "devextreme-react/core/template";
import { Popup } from "devextreme-react/popup";
import docImage from "../../../assets/imgs/law-component-document.svg";
import notify from "devextreme/ui/notify";
import FileUploader from "devextreme-react/file-uploader";
import OgLoader from "../../../util/OgLoader";
import crudService from "../../../services/api/news";
import HtmlEditor, {Item as htmlItem, MediaResizing, Toolbar} from "devextreme-react/html-editor";
import DataSource from 'devextreme/data/data_source';
import _ from "lodash";
import { LoadPanel } from "devextreme-react/load-panel";

import { Button } from "devextreme-react/data-grid";
import ScrollView from "devextreme-react/scroll-view";
import OrganizationService from "../../../services/api/organization";
import lawServices from "../../../services/api/law";
import FileServices from "../../../services/api/file";
import { UserContext } from "../../../hooks/UserContext";
import { useContext } from "react";



//Main High Order Component for landing section news text context, CRUD control dashboard.
//add dependency array on row ID change
const CrudGeneralInfo = () => {
    const [crudData, setCrudData] = useState([]);
    const [popUpModal, setPopUpModal] = useState(false);
    const [currentSelectedRow, setCurrentSelectedRow] = useState({});
    const [popUpId, setPopUpId] = useState(0);
    const [childData, setChildData] = useState([]);
    const [branchListData, setBranchData] = useState([]);
    const [parentData, setParentData] = useState([]);
    const [policyDesc, setPolicyDesc] = useState([]);
    const [newsObj]= useState({})
    const [img, setImg]= useState([])
    const htmlEditorRef = useRef();
    const formRef = useRef(null);

    const [parentOrgs, setParentOrgs]= useState([]);
    const [childOrgs, setChildOrgs]= useState([])

    let markup = "";
    
  const titleOptions = { placeholder: "Нийтлэлийн гарчиг" };
  const {user}= useContext(UserContext)
  const sizeValues = ["8pt", "10pt", "12pt", "14pt", "18pt", "24pt", "36pt"];
  

  useEffect(()=>{
    const fetchData= async()=>{
        await getParentOrgs()
        await getChildOrgs(278)
    }
    fetchData()
  },[])

  const getParentOrgs= async()=>{
    const Orgs= await OrganizationService.getParentOrgs()
    setParentOrgs(Orgs.data)
    // console.log(Orgs.data)
  }
  const getChildOrgs= async(org_id)=>{
    const childOrgs= await OrganizationService.getChildOrgs(org_id)
    setChildOrgs(childOrgs.data)
    // console.log(childOrgs.data)

  }
  const fontValues = [
    "Arial",
    "Courier New",
    "Georgia",
    "Impact",
    "Lucida Console",
    "Tahoma",
    "Times New Roman",
    "Verdana",
  ];

  const sizeOptions = { placeholder: "Хэмжээ" };

  const fontOptions = { placeholder: "Фонт" };

  const textOptions = { height: 90, placeholder: "Нийтлэлийн тайлбар..." };


  const allowedPageSizes= [10,20,50,100]


    //Data Store object uses complex state management of dx.
    //description data table doesnt have field for state_structure_id, led to requirement of reverse mapping.
    const dataSourceOptions = {
        store: childData
    };

    const buttonOptions= {
        text: ""
    }
    //datasource store implementation is for JQUERY based frameworks not for react. Usage will be duplication of axios library, plus complex token management
    const dataSource = new DataSource({
        // ...
        // DataSource is configured here
        // ...
    });

    const getCrudData = async () => {
        try {
            const payload = await crudService.getCrudData();
            // console.log("payload===>", payload.data)
            setCrudData(payload.data);
        }
        catch (error) {
            notify(error);
        }
    };
    
  const cleanForm = async (result) => {
    formRef.current.instance.resetValues();
    // htmlEditorRef.current.instance.resetValues();
    return notify(result.message, "success", 4000);
  };


    //datasource store data shaping for treelist branches
    //same format for each joint query
    // use data source option to inject update remove functionalities.
    const getRowDetail = async (id) => {
        const payload = await crudService.getCrudDetail(id);
        // console.log('payloadpayloadpayloadpayloadpayloadpayloadpayloadv -> ');
        console.table(payload.data);
        // console.log('<- payloadpayloadpayloadpayloadpayloadpayloadpayloadv ');
        const headTemp = await addHeadId(payload.data);
        const childTemp = await filterBranchJSON(payload.data);
        const treeListDataStructure = _.union(headTemp,childTemp);
        setChildData(treeListDataStructure);
        setCurrentSelectedRow(payload);
        // console.log(treeListDataStructure);
        // console.log('childata -> ')
        console.table(treeListDataStructure);
    };
    const addHeadId = async (treeListHeadData) => {

        for(let i =0; i < treeListHeadData.length; i ++)
        {
            treeListHeadData[i].sattr_id= 0;
            // console.log(treeListHeadData[i]);
        }

        return treeListHeadData;
        // setChildData(treeListHeadData);
        // console.table(treeListHeadData);
    }

    //function to flatten json into datasource mappable format
    const filterBranchJSON = async (payload) => {
        let lstat = [];
        for (let i = 0; i < payload.length; i++) {
            if(payload[i].attribute_details.length !== 0)
            {
                lstat.push(...payload[i].attribute_details);
            }
            
        }

        for (let i = 0; i < lstat.length; i++)
        {
            lstat[i].treelist_parent_id = lstat[i].sattr_id;
        }
        
        return lstat;
        //setParentData(payload);

        //should be moved to backend
        //setBranchData(JSON.stringify(lstat));

        //policy_desc datasource
        //setBranchData(lstat);
        //console.table(lstat);
    }
    // console.log(user)
    const onClickEdit = async (e) => {
        //setPopUpId(e.data.currentSelectedRow.id);
        let response = getRowDetail(e.data.id);
        // console.log("Anchor click event triggered:...");
        // console.log(response);
        // console.log(typeof e.data);
        // console.log(e.data);
        setCurrentSelectedRow(e.data);
        // console.log("type of state is : " + typeof currentSelectedRow);
        // console.log("Current selected state is : " + JSON.stringify(currentSelectedRow));
        console.table(dataSourceOptions);
        setPopUpModal(true);
    }
    const submitHandler= async (e)=>{
        e.preventDefault()
        if (img.length === 0) return notify("Зураг оруулна уу!", "warning", 3000)
        try {
            let data= new FormData()
            data.append("image", img[0])
            const res= await FileServices.uploadBannerPicture(data)
            // console.log(res)
        } catch (error) {
            
        }
    }

    const submitNews= async(e)=>{
        e.preventDefault()
        if (img.length === 0) return notify("Зураг оруулна уу!", "warning", 3000);
        // setNewsObject(newsObj.file_id)= await submitHandler()
        newsObj.markup = markup;

    }

    const handleImg=(e)=>{
        setImg(e.value)
    }
    const consoleChange = (e) => {
        htmlEditorRef.current = e.value;
        markup = e.value;
      };
    return (

        <div>
            <Popup
                dragEnabled={false}
                hideOnOutsideClick={true}
                showCloseButton={true}
                showTitle={true}
                visible={popUpModal}
                onHiding={()=>setPopUpModal(false)}
                title="Дэлгэрэнгүй мэдээлэл"
            >
                <ScrollView width='100%' height='90%'>
                {/* <h1>Ерөнхий мэдээлэл нэмэх</h1> */}
                <form onSubmit={submitHandler}>
                    <div>
                            <FileUploader
                                labelText="Зураг оруулна уу?"
                                onValueChanged={handleImg}
                                selectButtonText="Зураг оруулах"
                                accept="image/*"
                                uploadMode="useForm"
                            />
                        </div>
                        <HtmlEditor
                height="400px"
                onValueChanged={consoleChange}
                ref={htmlEditorRef}
            >
              <MediaResizing enabled={true} />
              <Toolbar>
                <Item name="undo" />
                <Item name="separator" />
                <Item name="redo" />
                <Item name="separator" />
                <Item
                    name="size"
                    acceptedValues={sizeValues}
                    options={sizeOptions}
                />
                <Item name="separator" />
                <Item
                    name="font"
                    acceptedValues={fontValues}
                    options={fontOptions}
                />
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

                        <button type="submit">Мэдээ оруулах</button>
                    </form>

                </ScrollView>
            </Popup>
            <DevExtremeButton text="Оруулах" style={{color: "blue", padding: "1rem"}} onClick={()=>setPopUpModal(true)}/>
            {parentOrgs && parentOrgs.map((item, index)=>(
                <p>{item.name}</p>
            ))}
            <h1>Child orgs</h1>
            {childOrgs && childOrgs.map((item, index)=>(
               <> <p>{item.name}</p><span>{item.id}</span></>
            ))}
        </div>

    );

};
export default CrudGeneralInfo;




