import React from 'react'
import {
    TreeList, Column,
  } from 'devextreme-react/tree-list';
const list= [
    {id: 1,progress: 45, name: "Эрүүл мэндийн төвийн барилга, 15 ор /Өвөрхангай, Төгрөг сум, 1 дүгээр баг/", request: "1,451,325,635",  given: "1,451,325,635", perc: 45},
    {id: 2,progress: 10, name: "Эрүүл мэндийн төвийн барилга, 15 ор /Өвөрхангай, Төгрөг сум, 1 дүгээр баг/", request: "1,451,325,635", given: "1,451,325,635",perc: 10},
    {id: 3,progress: 90, name: "Эрүүл мэндийн төвийн барилга, 15 ор /Өвөрхангай, Төгрөг сум, 1 дүгээр баг/", request: "1,451,325,635",given: "1,451,325,635", perc: 90},
    
]
const renderPerc=(props)=>{
    return <span style={{fontSize: "1rem", textAlign: "center", fontWeight: "600"}}>{props.data.progress}%</span>    
}
const buttonRender=(props)=>{
    return <span>
         <div className='execution-button' style={{display: "flex", flexDirection: "column", justifyContent:"center", alignItems: "center"}}>
        <div ><svg style={{width: "2rem", height: "2rem"}} xmlns="http://www.w3.org/2000/svg" width="95" height="95" viewBox="1639 2708.95 95 95"><g data-name="Group 19013"><path d="M0 47.4a47.5 47.5 0 1 1 0 .1z" fill-rule="evenodd" fill="url(&quot;#a&quot;)" transform="translate(1639 2709)" data-name="Ellipse 2910"/><path d="M0 32.4a32.5 32.5 0 1 1 0 .1z" fill-rule="evenodd" fill="url(&quot;#b&quot;)" transform="translate(1654 2724)" data-name="Ellipse 2898"/><path d="m1689.181 2756.996-8.937-8.93a1.68 1.68 0 0 1 0-2.384 1.702 1.702 0 0 1 2.39 0l10.126 10.118c.64.64.654 1.667.05 2.328l-10.168 10.188c-.33.33-.766.492-1.195.492-.43 0-.865-.162-1.196-.492a1.68 1.68 0 0 1 0-2.384l8.93-8.936Z" fill="#fff" fill-rule="evenodd" data-name="Icon ionic-ios-arrow-forward"/></g><defs><linearGradient x1="1" y1="0" x2="0" y2="1" id="a"><stop stop-color="#ffebfe" offset="0"/><stop stop-color="#fff6e6" offset="1"/></linearGradient><linearGradient x1="1" y1="0" x2="0" y2="1" id="b"><stop stop-color="#f518e3" offset="0"/><stop stop-color="#fbae24" offset="1"/></linearGradient></defs></svg></div>
        <div style={{fontWeight: "600", fontSize: ".875rem", color: "var(--gray-text)"}}>дэлгэрэнгүй</div>
        </div>
    </span>
}
function Table() {
  return (
    <div style={{width: "100%", justifyContent: "center", alignItems: "center", padding: "0 1rem", marginTop: "1rem", overflowX: 'auto'}}>
        <TreeList
        dataSource={list}
        // columnAutoWidth={true}
        wordWrapEnabled={true}
        showBorders={true}
      >
           <Column
          width={50}
          dataField="id" 
          alignment="center"
            caption="№"
          />
        <Column
          width={80}
          cellRender={renderPerc}
          caption="Явц"
          alignment="center"
          dataField="progress" />
        <Column
          minWidth={300}
          alignment="center"
          dataField="name"
          caption="Төслийн нэр"

          defaultSortOrder="asc">
        </Column>
        <Column
          minWidth={120}
          dataField="request"
          caption="Хүсэлт /Сая/"
          alignment="center"
          defaultSortOrder="asc">
        </Column>
        <Column
        minWidth={120}
          dataField="given"
          alignment="center"
          caption="Олгосон /Сая/"
          defaultSortOrder="asc"></Column>
        <Column
          minWidth={120}
          dataField="perc"
          cellRender={renderPerc}
          alignment="center"
          caption="Ажлын гүйцэтгэл"
          defaultSortOrder="asc"></Column>
        <Column
          width={100}
          cellRender={buttonRender}
          caption="">

          </Column>
      </TreeList>
      </div>
  )
}

export default Table