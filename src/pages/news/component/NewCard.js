import React, {useEffect, useState} from "react"
import {BiTime} from "react-icons/bi"
import {BsFillPersonFill} from "react-icons/bs"
import {useHistory} from "react-router-dom"
import newsServices from "../../../services/api/news"
import {urlServer} from "../../../shared/lib/request"

function NewCard({createdAt, news_title, index, id, file_name, author, news_type}) {
  let date = new Date(createdAt)
    .toLocaleString("en-us", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2")
  const navigate = useHistory()
  
  const typeText= ()=>{
    switch(news_type){
      case 1:
        return "Үйл явдал"
      case 2:
        return "Зар"
      case 3:
        return "Төсвийн тойм"
      case 4:
        return "Инфографик"
    }
  }
  const directPage = () => {
    navigate.push(`/article/${id}`)
  }
  return (
    <div className="newCard" onClick={directPage}>
      <div className="img-container">
        <div className="img">
        <div className="type">{typeText()}</div>
          {file_name && (
            <img
              src={`${urlServer}/api/file/${file_name}`}
              alt={file_name}
            />
          )}
        </div>
      </div>
      <div className="text-container">
      <div className="title">{news_title}</div>
        <div className="meta">
          <div className="author">
            <BsFillPersonFill className="svg"/>
            {author && author}
          </div>
          <span className="date">
            <BiTime />
            {date}
          </span>
        </div>
        
      </div>
    </div>
  )
}

export default NewCard
