import React from 'react'
import hook from '../assets/hook.svg'
import sketch from '../assets/sketch.svg'
import brickwall from '../assets/brickwall.svg'
import warning from '../assets/warning.svg'
import StatCard from './StatCard'
function Stats() {
  const list= [
    {icon: hook, text: "Барилга байгууламж", perc: 77.6},
    {icon:brickwall , text: "Их засвар", perc: 7.9},
    {icon: warning , text: "Тоног төхөөрөмж", perc:12.4},
    {icon: sketch, text: "ТЭЗҮ Зураг Төсөл", perc: 2.4},
  ]
  return (
    <div className='stats-container'>
        <div className='stats-header'>188,282,233,0₮</div>
        <div className='stats-connector' style={{display: "flex", justifyContent: "center"}}><svg style={{width: "50%"}} xmlns="http://www.w3.org/2000/svg" width="1000.507" height="76.657" viewBox="406.441 523.71 1175.507 76.657"><g data-name="CompositeLayer"><path d="M407.499 600.141h-1.058v-40.405h471.856V523.71h1.058v37.083H407.499v39.348Z" fill="#c1c1c1" fill-rule="evenodd" data-name="Path 34377"/><path d="M774.14 600.367h-1.058v-31.412h183.74v-43.677h1.057v44.734h-183.74v30.355Z" fill="#c1c1c1" fill-rule="evenodd" data-name="Path 34378"/><path d="M1177.077 600.051h-1.057v-27.46h-124.427v-48.542h1.057v47.485h124.427v28.517Z" fill="#c1c1c1" fill-rule="evenodd" data-name="Path 34379"/><path d="M1581.949 600.345h-1.058v-45.161h-479.1v-30.255h1.057v29.198h479.1v46.218Z" fill="#c1c1c1" fill-rule="evenodd" data-name="Path 34380"/></g></svg></div>
        <div className='stat-cards'>
            {list.map((item, index)=>(
                <StatCard key={index} index={index} {...item}/>
            ))}
        </div>
    </div>
  )
}

export default Stats