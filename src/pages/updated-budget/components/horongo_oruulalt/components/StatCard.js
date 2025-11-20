import React from 'react'

function StatCard(props) {
  return (
    <div className='stat-card d-flex responsive-flex'>
      <div><img style={{ height: "2rem", width: "2rem" }} src={props.icon} /></div>
      <div className='stat-card-text'><div>{props.index + 1}</div><div>{props.text}</div></div>
      <div className='stat-card-perc'>{props.perc}%</div>
    </div>
  )
}

export default StatCard