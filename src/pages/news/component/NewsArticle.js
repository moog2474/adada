import React, {useEffect, useState} from "react"
import {useParams} from "react-router-dom"
import newsServices from "../../../services/api/news"
import RightContainer from "./RightContainer"
import "../css/news.scss"
import BreadCrumbComponent from "./BreadCrumbComponent"
import ImageViewer from "../../../components/ImageViewer"
import SocialLinks from "./SocialLinks"
import NewsMenu from "./NewsMenu"
import { useHistory } from "react-router-dom"
import YoutubePlayerComponent from "../../../components/YoutubePlayer"

function NewsArticle(props) {
  const [newsType, setNewsType]= useState(5)
  const [selected, setSelected] = useState()
  const [isLoading, setIsLoading] = useState(false)
  const [fileNames, setFileNames] = useState([])
  const [postsPerPage, setPostsPerPage] = useState(8)
  const {id} = useParams()
  let history = useHistory();

  useEffect(() => {
    fetchData()
  }, [window.location.href, selected, postsPerPage, newsType])

  const getFileData = async (id) => {
    try {
      let res = await newsServices.getNewsFileNames(id)
      setFileNames(await res?.data)
    } catch (error) {
    }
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
            // console.log("news",news);
  // const directPage = () => {
  //   navigate.push(`/article/${id}`)
  // }
  return (
      <div className="newsArticle" style={{boxSizing:"border-box", height:"100vh"}}>
        <div className="leftArticle">
          <div style={{width:"23%", borderRight:"5px solid #e8edf6"}}>
            <div className="link">
              <NewsMenu setNewsType={setNewsType}  newsType={selected && selected.news_type}/>
            </div>
          </div>
          <div className="right">
              {selected && selected.news_title && (
                <BreadCrumbComponent news_type={selected.news_type} />
              )}
              <div className="newsArticle_content">
                <div className="title">
                  <div className="news_title">
                    {selected && selected.news_title && selected.news_title}
                  </div>
                </div>
                <div className="img-container">
                    {selected && selected.file_name && (
                      <ImageViewer
                        array={[selected]}
                        filename="file_name"
                        height="100%"
                      />
                    )}
                </div>
                <div className="article">
                  {selected && (
                    <div style={{marginBottom: "1rem"}} dangerouslySetInnerHTML={{__html: selected.markup}}></div>
                  )}
                  {fileNames && (
                    <ImageViewer
                      array={fileNames}
                      filename="file_name"
                      height="8vw"
                      margin="10px"
                    />
                  )}
                </div>
                {selected?.youtube_url && 
                <YoutubePlayerComponent url={selected?.youtube_url}/>}
                <SocialLinks/>
              </div>
          </div> 
        </div>
        <div style={{height:"inherit"}}>
          <RightContainer />
        </div>
      </div>
  )
}

export default NewsArticle
