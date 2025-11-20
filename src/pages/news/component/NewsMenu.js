import React from "react"
import { useState } from "react"

import { useHistory } from "react-router-dom"

function NewsMenu({newsType, setNewsType}) {
  const history = useHistory()
  const list = ["Үйл явдал", "Зар", "Төсвийн тойм", "Инфографик"]
  const onClickHandler = (text) => {
    // console.log("text", text)
    let n =0
    if (text === "Үйл явдал") {
      if (newsType === 1) {
        setNewsType(0)
        n =0
      } else {
        setNewsType(1)
        n=1
      }
    } else if (text === "Зар") {
      if (newsType === 2) {
        setNewsType(0)
        n=0
      } else {
        setNewsType(2)
        n=2
      }
    } else if (text === "Төсвийн тойм") {
      if (newsType === 3) {
        setNewsType(0)
        n=0
      } else {
        setNewsType(3)
        n=3
      }
    }
    else if (text === "Инфографик") {
      if (newsType === 4) {
        setNewsType(0)
        n=0
      } else {
        setNewsType(4)
        n=4
      }
    } 
    // console.log("n from newsmenu", n)

    history.push({
      pathname: "/news",
      state: {
        newsType: n
      }
    })
  }
  return (
    <div className="NewsMenuCard">
       <div className="newsContainerTitle">
          <span onClick={() => setNewsType(0)} style={{cursor:"pointer", fontSize:"18px", fontWeight:"600"}}>Мэдээ, мэдээлэл</span>
        </div>
      <div className="title-cards" style={{fontFamily:"montserrat", cursor:"pointer", fontSize:"14px", fontWeight:"light"}}>
      {list.map((item, index) => (
        <div onClick={() => {
          onClickHandler(item)
        }}  className={`menuCard ${index+1 === newsType && "active"}`}>
          <span>{item}</span>
          {index!== list.length-1}
        </div>
      ))}
      </div>
    </div>
  )
}

export default NewsMenu
