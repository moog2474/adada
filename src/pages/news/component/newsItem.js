import React from "react";
import styles from "../css/newsItem.module.css";

const NewsItem = (props) => {
  const selectNewsItem = () => {
    props.selectionChange(props.data);
  };



  return (
    <>
      {props.data !== undefined && (
        <div
          className={`${styles.container} ${
            props.pos === "top" && styles.heightLimit
          }`}
          onClick={selectNewsItem}
        >
          <div>
            <img
              className={styles.newsItemImage}
              src={props.url + props.data.file.file_name}
              alt={props.data.file.file_name}
            />
          </div>

          <h3
            className={`${styles.title} ${
              props.pos === "top" && styles.topTitle
            }`}
          >
            {props.data.news_title.slice(0, 60)}
          </h3>

          {props.pos !== "top" && (
            <p className={styles.text}>{props.data.news_text.slice(0, 100)}</p>
          )}
        </div>
      )}
    </>
  );
};

export default NewsItem;
