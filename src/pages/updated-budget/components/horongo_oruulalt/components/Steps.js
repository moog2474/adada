import React from 'react'
import icon1 from '../assets/icon1.png'
import icon2 from '../assets/icon2.png'
import arrowBtn from '../assets/arrowButton.svg'

const list= [
    {title: <span><span style={{fontWeight: 700, textTransform: "uppercase", textAlign: "center"}}>Гүйцэтгэгч</span><br/> /гүйцэтгэл явуулах/</span>, text: "Журамд заасны дагуу гүйцэтгэлийн санхүүжилтийн хүсэлтийг албан бичгээр болон цахим системээр илгээнэ."},
    {title: <span><span style={{fontWeight: 700, textTransform: "uppercase", textAlign: "center"}}>Захиалагчийн хяналт</span><br/> /Гүйцэтгэл хянах/</span>, text_title: "5 хоногт", text: "Журамд заасны дагуу гүйцэтгэлийн материалын ажлын 5 хоногт багтаан хянаж шийдвэрлэх"},
    {title: <span style={{fontWeight: 700, textTransform: "uppercase", textAlign: "center"}}>Захиалагч</span>, text_title: "2 хоногт", text: "Захилагчийн хяналт тавьж буй байгууллагаас ирүүлсэн гүйцэтгэлийг ажлын 2 хоногт багтаан хянан шийдвэрлэх СЯ-д хүргүүлнэ."},
    {title: <span><span style={{fontWeight: 700, textTransform: "uppercase", textAlign: "center"}}>СЯ-ТХОХ</span> <br/>/Санхүүжилтийн эрх нээх/</span>,text_title: "3 хоногт", text: "Захиалагчаас ирүүлсэн гүйцэтгэлийн санхүүжилтийн эрхийг ажлын 3 хоногт багтаан нээх"},
    {title: <span style={{fontWeight: 700, textTransform: "uppercase", textAlign: "center"}}>СЯ-ТСГ</span>, text_title: "2 хоногт", text: "Санхүүжилтийн гүйлгээг ажлын 2 хоногт багтаан шилжүүлэх"},
]
function Step(props){
    return (
        <div className='nationalAssets-stepcard'>
            <div className='nationalAssets-stepcard-title'>
                <span style={{fontWeight: 700}}>{props.index+1}.</span> {props.title}
            </div>
            <div className='nationalAssets-stepcard-connector'>
               <img style={{width: "1.3rem"}} src={props.index===0? icon1: icon2}/> <div/>
            </div>
            <div className='nationalAssets-stepcard-text'>
                {props.text_title && <div className='nationalAssets-stepcard-textTitle'>{props.text_title}</div>}
                <div style={{display: "flex", justifyContent: "center", alignItems: "center", width: "100%", height: "auto"}}><span>{props.text}</span></div>
            </div>
        </div>
    )
}

function Steps() {
  return (
    <div style={{display: "flex", justifyContent: "center", overflowX: 'auto'}}>
    <div className='nationalAssets-stepcards'>
    {list.map((item, index)=>(
        <Step index={index} {...item}/>
    ))}
    <div className='nationalAssets-stepcard btn'>
            <div className='nationalAssets-stepcard-title'>
            </div>
            <div className='nationalAssets-stepcard-connector'>
            <div/> <img style={{width: "4rem", height: "4rem"}} src={arrowBtn}/>  <div style={{background: "transparent"}}/>
            </div>
            <div className='nationalAssets-stepcard-text btn'>
               дэлгэрэнгүй
            </div>
        </div>
    </div></div>
  )
}

export default Steps