import React from "react";

import List from "devextreme-react/list";
import "../css/styles.css";

const NewsItemList = ({ list, selectionChange, className }) => {
  const select = (item) => {
    selectionChange(item);
  };

  const NewsItemListItem = (item) => {
    return (
      <div
        style={{ borderBottom: "1px solid gray", overflow: "hidden" }}
        onClick={() => select(item)}
      >
        <h5 style={{ fontSize: ".75rem" }}>
          {item.news_title}
          <span>{item.news_title.length > 40 && "..."}</span>
        </h5>
        <p style={{ fontSize: "11px" }}>
          {item.news_text.slice(0, 60)}
          <span>{item.news_text.length > 60 && "..."}</span>
        </p>
      </div>
    );
  };

  return (
    <div className={`list-container_div ${className}`}>
      <div className="list-title-div">
        <h1 className="list-title">ШИНЭ МЭДЭЭ</h1>
      </div>
      <div className="list-container">
        <List dataSource={list} height="100%" itemRender={NewsItemListItem} />
      </div>
    </div>
  );
};

export default NewsItemList;
