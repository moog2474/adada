import {Button} from "devextreme-react/button";
import React, {useCallback} from "react";
import '../css/topNavStyles.css';

const NewsTopNav = ({ show, setAllNews, allNews, setIsLoading}) => {

    const orderChangeHandler = () => {
        setIsLoading(true);
        let newNews = [...allNews].reverse();
        setAllNews(newNews);
        setIsLoading(false);
    }

    return (
        <div className = 'top-nav-grid'>
            {show &&
                <div className='news-title-div'>
                    <span className='news-title-text'>Сүүлд нэмэгдсэн</span>
                </div>
            }

            <div className = 'news-filter-by-date'>
                <select className = 'news-select-filter' onChange={orderChangeHandler}>
                    <option>Сүүлийнх</option>
                    <option>Эхэнд нэмэгдсэн </option>
                </select>
            </div>
        </div>
    )
};

export default NewsTopNav;