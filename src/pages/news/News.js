import React, {useState, useEffect} from "react"
import "./css/news.scss"
import newsServices from "../../services/api/news"
import NewsContainer from "./component/NewsContainer"
import RightContainer from "./component/RightContainer"
import NewsMenu from "./component/NewsMenu"

function News() {
  const [newsType, setNewsType]= useState(0)
  const windowHeight = window.innerHeight;

  return (
      <div className="newsContainer" style={{height:{windowHeight}}}>
        <NewsContainer newsType={newsType} setNewsType={setNewsType} />
        <div className="newsRight" style={{display: "flex", flexDirection: "column", gap: "1rem", marginTop:"5px", height:"100%"}}>
          <RightContainer />
        </div>
      </div>
  )
}

export default News
