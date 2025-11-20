import React from 'react'

function HeaderCard({ text, type }) {
  return (
    <div className='execution-header-card'
      style={{ background: `linear-gradient(to right, ${type === 1 ? "#f518e3" : "#1887f5"},${type === 1 ? "#fbae24" : "#65c17d"})` }}
    >{text}</div>
  )
}

export default HeaderCard