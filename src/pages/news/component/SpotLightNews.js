import React from "react"
import {BiTime} from 'react-icons/bi'
function SpotLightNews({news}) {
  // console.log("news", news)
  const list = [
    "https://images.unsplash.com/photo-1607778417094-1fef13315e6e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1373&q=80",
    "https://images.unsplash.com/photo-1594581979864-36977b15d0dc?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=956&q=80",
    "https://images.unsplash.com/photo-1536181783029-1097aaf179de?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1472&q=80",
    "https://images.unsplash.com/photo-1606408251833-883be0862848?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
    "https://images.unsplash.com/photo-1606408251833-883be0862848?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80",
  ]
  return (
    <div className="spotLightNews">
      {news.slice(0, 5).map((item, index) => (
        <div className={`news item${index + 1} ${index!==1 ? "small" : "big"}`} key={index} 
        // style={{background: `url(${list[index]})`}}
        >
          <img src={list[index]} className="bg" alt="news-bg" />
          <div className="text">
            <div className="date"><BiTime/>{item.createdAt}</div>
            <div className="title">{item.news_title}</div>
            <div className="desc">{item.news_text}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default SpotLightNews
