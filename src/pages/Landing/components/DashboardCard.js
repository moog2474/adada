import React from "react"
import {useHistory} from "react-router-dom/cjs/react-router-dom.min"

function DashboardCard({title, link, children, description, bgColor, icon}) {
  const history = useHistory()

  return (
    <div
      onClick={() => history.push(link)}
      className="card dashboardCard"
      style={{background: bgColor}}
    >
      <div className="icon">{icon}</div>
      <div className="content">
        <div className="title">{title}</div>
        <div className="description">{description}</div>
        {children && <div className="children">{children}</div>}
      </div>
    </div>
  )
}

export default DashboardCard
