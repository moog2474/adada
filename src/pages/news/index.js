/*
import React, { useState, useEffect } from "react";

// static
import "./css/styles.css";
import docImage from "../../assets/imgs/law-component-document.svg";

// components
import NewsDetail from "./component/newsDetail";
import NewsItem from "./component/newsItem";
import NewsForm from "./component/newsForm";
import NewsHeader from "./component/newsHeader";
import NewsTopNav from "./component/newsTopNav";
import BigNews from "./component/bigNews";
import NewsItemList from "./component/NewsItemList";
import OgLoader from "../../util/OgLoader";
// services
import newsServices from "../../services/api/news";
const base_image_url = "http://localhost:3002/api/file/getImage/";
// const base_image_url = "/file/getImage/";

export default function NewsHome() {
  const [visibleDetail, setVisibleDetail] = useState(false);
  const [newsDetail, setNewsDetail] = useState(null);
  const [allNews, setAllNews] = useState([]);
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(async () => {
    await services();
  }, []);

  const services = async () => {
    setIsLoading(true);
    await getAllNews();

    setIsLoading(false);
  };

  const getAllNews = async () => {
    setAllNews([]);
    try {
      const allNewsService = (await newsServices.getAllNews());
      setAllNews(allNewsService);
      // console.log(allNewsService)
      if (allNewsService.length > 0) setShow(true);
    } catch (e) {
      console.error(e);
    }
  };

  const selectionChange = (data) => {
    setNewsDetail(data);
    setVisibleDetail(true);
  };

  return (
    <div>
      <OgLoader
        isLoading={isLoading}
        position={{ of: "#gridLoad" }}
        message=""
      />
      <div>
        <NewsHeader />
      </div>

      <div className="fragment-container">
        <NewsTopNav
          show={show}
          allNews={allNews}
          setAllNews={setAllNews}
          setIsLoading={setIsLoading}
        />

        <div>
          {visibleDetail && (
            <div className="news-form-container-div">
              <NewsDetail
                data={newsDetail}
                visible={visibleDetail}
                setVisibleDetail={setVisibleDetail}
                url={base_image_url}
              />
            </div>
          )}
        </div>

        <div>
          {show ? (
            <BigNews
              data={allNews}
              selectionChange={selectionChange}
              url={base_image_url}
            />
          ) : !isLoading ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                color: "#1352B5",
              }}
            >
              <img src={docImage} style={{ height: "3rem" }} />
              <div
                style={{
                  fontSize: "1.3rem",
                  fontWeight: "200",
                  marginTop: "2rem",
                }}
              >
                Мэдээлэл алга байна.
              </div>
            </div>
          ) : null}
        </div>

        <div className="news-list-sm-container">
          <NewsItemList
            className="new-news-sm"
            selectionChange={selectionChange}
            list={allNews}
          />
        </div>
        <div className="pinned-news-container">
          {allNews.length > 3 && (
            <div className="col-12">
              <span className="small-news-title">Онцлох Мэдээлэл</span>
            </div>
          )}
          <div className="smallNewsContainer">
            {allNews.length > 3 &&
              allNews.slice(3).map((data, index) => {
                return (
                  <NewsItem
                    url={base_image_url}
                    key={index}
                    data={data}
                    selectionChange={selectionChange}
                  />
                );
              })}
          </div>
        </div>
      </div>
    </div>

  );
}
*/
