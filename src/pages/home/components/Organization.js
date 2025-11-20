import React, {useEffect, useState, useContext} from 'react';
import TreeList, {Column, Editing} from "devextreme-react/tree-list";
import {Button as FormButton} from "devextreme-react/data-grid";
import OrganizationService from "../../../services/api/organization";
import StructureChart from "./orgType/orgChart/structureChart";
import docImage from "../../../assets/imgs/law-component-document.svg";

export default function Organization(props){
  const [orgList, setOrgList] = useState([]);
  const expandedRowKeys = [1];

  useEffect(() => {
    getOrganization();
  }, []);

  const getOrganization = async () => {
    const data = await OrganizationService.getList();
    setOrgList(data.data);
  }

  const handleChange = (newValue) => {

  }

  const addWork = (data) => {
    console.log("work data: ", data);
  }


  return(
    <React.Fragment>
      {orgList.length ?
        <div className="col-12">
          <StructureChart nodes={orgList} onChange={handleChange} onChangeWork={addWork}/>
        </div>
        :
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#1352B5', height: 300}}>
          <img src={docImage} style={{height: '3rem'}}/>
          <div style={{fontSize: '1.3rem', fontWeight: '200', marginTop: '2rem'}}>Мэдээлэл алга
            байна.
          </div>
        </div>
      }
      <div className="col-12" style={{ marginTop: 30 }}>
        <TreeList
          id="employees"
          dataSource={orgList}
          defaultExpandedRowKeys={expandedRowKeys}
          // rootValue={-1}
          columnAutoWidth={false}
          itemsExpr="items"
          dataStructure="tree"
        >
          <Column dataField="main_org" caption="Яам"/>
          <Column dataField="organization_name" caption="Ерөнхий газар"/>
          <Column dataField="org_name" caption="Байгууллага"/>
          <Column dataField="state_structure_name" caption="Хэлтэс"/>
          <Column dataField="department_name" caption="Алба / Тасаг"/>
          <Editing
            allowUpdating={true}
            allowDeleting={true}
            allowAdding={true}
            mode="row"
            useIcons={true}
            texts={{
              addRow: 'Хэлтэс нэмэх',
              cancelAllChanges: 'Болих',
              cancelRowChanges: 'Болих',
              confirmDeleteMessage: 'Энэ мэдээллийг устгах уу?',
              confirmDeleteTitle: 'Баталгаажуулах',
              deleteRow: 'Устгах',
              editRow: 'Өөрчлөх',
              saveAllChanges: 'Хадгалах',
              saveRowChanges: 'Хадгалах',
              undeleteRow: 'Буцаах',
              validationCancelChanges: 'Баталгаажуулах болих',
            }}
          />
          <Column type="buttons" width={160} fixed={true} fixedPosition="right" caption='Үйлдэл'>
            <FormButton name="edit"/>
          </Column>
        </TreeList>
      </div>
    </React.Fragment>
  )
}
