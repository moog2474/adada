import React from "react"
import CustomTabComponent from "../../../components/CustomTabComponent"
import PagesManager from "./PagesManager"


function PortalPages({orgId}) {
  return (
    <div>
      <CustomTabComponent
      titleWidth="20rem"
        list={["Үйлчилгээ", "Үйл ажиллагаа"]}
        children={[
        <PagesManager type={2} orgId={orgId}/>,
        <PagesManager type={1} orgId={orgId}/>,
        ]}
      />
    </div>
  )
}

export default PortalPages
