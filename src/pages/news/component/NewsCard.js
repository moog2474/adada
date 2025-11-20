import React, {useState} from 'react'

function NewsCard({createdAt, news_title, news_text, id, markup}) {
  const [isActive, setIsActive]= useState(false) 

  return (
    <div onClick={()=>setIsActive(!isActive)} className={`newsCard ${isActive ? "active" : ""}`}>
    <div className="text">
      <div>
        {news_title?.substring(0, 80)}
        {news_title?.length > 80 && "..."}
      </div>
      <p>{createdAt}</p>
    </div>
    <div className="button">
      <div>
        <button>Дэлгэрэнгүй</button>
      </div>
    </div>
  </div>
  )
}

export default NewsCard