import React from "react"
import NewCard from "./NewCard"
import {useEffect} from "react"
import {useState} from "react"
import { useLocation } from "react-router-dom"
import PaginationComponent from "./PaginationComponent"
import newsServices from "../../../services/api/news"
import NewsMenu from "./NewsMenu"
import { ScrollView } from "devextreme-react"

function NewsContainer({newsType, setNewsType}) {
  const [pageNumber, setPageNumber] = useState()
  const [isLoading, setIsLoading]= useState(false)
  const [selected, setSelected] = useState(1)
  const [postsPerPage, setPostsPerPage] = useState(6)
  const [news, setNews] = useState([])
  const location = useLocation();
  let nt = location.state &&  location.state.newsType? location.state.newsType : 0;

  
  
 
  useEffect(() => {
    fetchData()
    // console.log("data from newscontainer", location);
  }, [selected, pageNumber, postsPerPage, newsType, setNewsType])


  const fetchData = async () => {
    try {
      setIsLoading(true)
      const result = await newsServices.getAllNews()
      let data= []
      // console.log("data type", newsType)

      if(nt && nt.length !== 0){
        setNewsType(nt)
        nt = '';
      }
      // console.log("data", data);
      if (newsType === 0 ){
        data= result
      } else if (newsType === 1){
        data = result.filter((item)=> item.news_type===1)
      }
      else if (newsType=== 2){
        data= result.filter((item)=> item.news_type===2)
      } else if (newsType===3){
        data= result.filter((item)=> item.news_type===3)
      }
      else if (newsType===4){
        data= result.filter((item)=> item.news_type===4)
      } else{
        data = result
      }
      // console.log("newstype test",location.state.newsType)
      setNews(data)
      // console.log("news", news);
      let pageNumber = []

      pageNumber = Math.ceil(data.length / postsPerPage)
      setPageNumber(pageNumber)
      setIsLoading(false)
    } catch (error) {
      // console.log("error", error)
    }
  }

  return (
    <div className="left-container card" style={{height:"100%"}}>
      <div className="cards">
        <div className="leftmenu">
          <NewsMenu newsType={newsType} setNewsType={setNewsType}/>
        </div>
          {news && news.length > 0 && (
              <div className="rightcards">
                {news.slice(
                    selected * postsPerPage - postsPerPage,
                    selected * postsPerPage
                  ).map((item, index) => (
                    <NewCard key={index} index={index} {...item} />
                  ))}
                <div style={{display: "flex", position:"absolute", right:"2em", justifyContent: "flex-end", padding: "1rem 0", bottom:'1em'}}>
                  <PaginationComponent
                      selected={selected}
                      news={news}
                      setSelected={setSelected}
                      postsPerPage={postsPerPage}
                      pageNumber={pageNumber}
                      setPageNumber={setPageNumber}
                      setPostsPerPage={setPostsPerPage}
                    />
                </div>
              </div>
            )
          }
      </div>
    </div>
  )
}

export default NewsContainer
