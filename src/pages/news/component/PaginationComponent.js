import React from "react"
import {AiOutlineLeft, AiOutlineRight} from "react-icons/ai"

export const generateSequence = (n) => {
  let l = []
  for (let i = 1; i <= n; i++) {
    l.push(i)
  }
  return l
}

function PaginationComponent({selected, setSelected, pageNumber, setPostsPerPage, postsPerPage, news}) {
  // console.log('selected', selected, "postsPerPage", postsPerPage)
  const prevHandler = () => {
    if (selected !== 1) {
      setSelected((prev) => prev - 1)
    }
  }
  const selectHandler=(e)=>{
    setPostsPerPage(e.target.value)
  }
  const nextHandler = () => {
    if (selected !== pageNumber) {
      setSelected((prev) => prev + 1)
    }
  }
  return (
    <div className="news-controllers">
        {/* <select value={postsPerPage} id="pageNumber" onChange={selectHandler}>
          {generateSequence(8).map((item) => (
            <option value={item}>{item}</option>
          ))}
        </select> */}
      <div className="pagination-container">
        <button className="prev btn" onClick={prevHandler}>
          <span>
            <AiOutlineLeft />
          </span>
        </button>
        {generateSequence(pageNumber).map((item) => (
          <button
            key={item}
            onClick={() => setSelected(item)}
            className={`btn number ${item} ${item === selected && "active"}`}
          >
            <span>{item}</span>
          </button>
        ))}
        <button className="next btn" onClick={nextHandler}>
          <span>
            <AiOutlineRight />
          </span>
        </button>
      </div>
    </div>
  )
}

export default PaginationComponent
