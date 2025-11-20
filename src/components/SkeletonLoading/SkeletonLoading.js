import React, { useEffect, useState } from "react";

// Styles
import "./styles.css";

const SkeletonLoading = ({ positionId, isVisible }) => {
  const [height, setHeight] = useState();
  const [width, setWidth] = useState();
  const [loops, setLoops] = useState();

  useEffect(() => {
    if (!positionId) return;
    setWidth(() => document.getElementById(positionId).offsetWidth);
    setHeight(() => document.getElementById(positionId).offsetHeight);
    setLoops(Math.ceil(document.getElementById(positionId).offsetHeight / 32));
    // console.log(
    //   "width and height",
    //   document.getElementById(positionId).offsetHeight,
    //   "--",
    //   document.getElementById(positionId).offsetWidth
    // );
  }, []);

  return (
    <>
      {isVisible && (
        <div
          className={`skeleton-loading-main-context`}
          style={{ height: `${height}px`, width: `${width}px` }}
        >
          {Array.from(Array(loops && loops)).map((item, index) => {
            return <div key={index} className="skeleton-loading-content"></div>;
          })}
        </div>
      )}
    </>
  );
};

export default SkeletonLoading;
