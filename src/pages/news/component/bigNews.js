import React from "react";
import styles from "../css/newsItem.module.css";

import NewsItemList from "./NewsItemList";
import NewsItem from "./newsItem";

const BigNews = ({ selectionChange, data, url }) => {
  const bigNews = data[0];
  const selectBig = () => {
    selectionChange(bigNews);
  };

  return (
    <div className={styles.bigNewsContainer}>
      {data[0] === undefined ? (
        <h1>Уншиж байна түр хүлээнэ үү.</h1>
      ) : (
        <div
          className={`${styles.container} ${styles.firstNews}`}
          onClick={selectBig}
        >
          <div
            className={styles.bigNewsItemImage}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <img
              alt={bigNews.file.file_name}
              src={url + bigNews.file.file_name}
              style={{
                borderTopRightRadius: "10px",
                borderTopLeftRadius: "10px",
                height: "80%",
                width: "95%",
                borderRadius: "0.25rem",
                objectFit: "cover",
              }}
            />
          </div>

          <h3 style={{ marginTop: "10px" }} className={styles.title}>
            {data[0].news_title.slice(0, 150)}...
          </h3>

          <p className={`${styles.text} ${styles.bigNewsText}`}>
            {data[0].news_text.slice(0, 200)}...
          </p>
        </div>
      )}

      <div>
        <div style={{ marginBottom: "1.5rem" }}>
          {data[1] && (
            <NewsItem
              pos={"top"}
              selectionChange={selectionChange}
              data={data[1]}
              url={url}
            />
          )}
        </div>
        {data[2] && (
          <NewsItem
            pos={"top"}
            selectionChange={selectionChange}
            data={data[2]}
            url={url}
          />
        )}
      </div>

      <NewsItemList
        className={styles.newNewsBg}
        selectionChange={selectionChange}
        list={data}
      />
    </div>
  );
};

export default BigNews;
