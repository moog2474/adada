import {Link} from "react-router-dom"
import {BiNews} from "react-icons/bi"
import React, {useEffect, useState} from "react"
import "../css/news.scss"
import {useParams} from "react-router-dom"
import newsServices from "../../../services/api/news"
import {BiTime} from "react-icons/bi"
import {CgAttachment}  from "react-icons/cg"
//Нэг мэдээн дээр дарж ороход дээр гарах буцах цонх. Устгах component
function BreadCrumbComponent({ news_type}) {
  const [selected, setSelected] = useState()
  const [isLoading, setIsLoading] = useState(false)
  const [fileNames, setFileNames] = useState([])
  const {id} = useParams()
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
  useEffect(() => {
    fetchData()
  }, [window.location.href])

  const getFileData = async (id) => {
    try {
      let res = await newsServices.getNewsFileNames(id)
      setFileNames(await res?.data)
    } catch (error) {
      // console.log(error)
    }
  }
  const dateConverter = (string) => {
    return new Date(string)
      .toLocaleString("en-us", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
      .replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2")
  }

  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await newsServices.getNewsById(id)
      setSelected(result?.[0])
      setIsLoading(false)
      getFileData(id)
    } catch (error) {
      // console.log("error", error)
    }
  }
  return (
    <div className="breadCrumb">
      <div className="type">{typeText().toUpperCase()}</div>
      {/* <span>/{title}</span> */}
      <div className="breadDate">
          <div className="breadCreated">
            <BiTime style={{color:"#172bd4"}}/>
            {selected &&
              selected.createdAt &&
              dateConverter(selected.createdAt)}
          </div>
      </div>
      <div className="author">
          <CgAttachment style={{color:"#172bd4"}} size={".7rem"}/>
          <span className="name">
            {selected && selected.author && selected.author}
          </span>
      </div>
    </div>
  )
}

export default BreadCrumbComponent
