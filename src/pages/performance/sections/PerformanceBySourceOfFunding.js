import React, { useState, useEffect } from 'react'
import BudgetService from '../../../services/api/budget'
import notify from 'devextreme/ui/notify'
import _ from 'lodash'
import LoadPanelComponent from '../../budget/components/loadPanel'
import { IoIosArrowDown } from 'react-icons/io'


const PerformanceBySourceOfFunding = (props) => {

    const [data, setData] = useState([])
    const [data1, setData1] = useState([])
    const [loader, setLoader] = useState(false)
    const [selectedEza, setSelectedEza] = useState(null)
    const [index, setIndex] = useState(0)

    const fetchData = async () => {
        try {
            setLoader(true);
            let r = await BudgetService.getExpensePivotData(props.year, props.filterOrgText, props.chosenMinistry, props.econType);
            let pp = _(r)
                .groupBy('econ_category_name_1')
                .map((item, key) => {
                    return {
                        eza: key,
                        amount: _.sumBy(item, "amount") / 1000000,
                        guitsetgel: _.sumBy(item, "guitsetgel") / 1000000,
                        percent: (_.sumBy(item, "guitsetgel") * 100) / _.sumBy(item, "amount")
                    }
                })
                .orderBy(['eza'],['asc'])
                .value();

            let pp1 = _(r)
                .groupBy('econ_category_name_2')
                .map((item, key) => {
                    return {
                        eza: item[0].econ_category_name_1,
                        eza1: key,
                        amount: _.sumBy(item, "amount") / 1000000,
                        guitsetgel: _.sumBy(item, "guitsetgel")/ 1000000,
                        percent: (_.sumBy(item, "guitsetgel") * 100) / _.sumBy(item, "amount")
                    }
                })
                .orderBy(['eza1'], ['asc'])
                .value();
            setData(pp) // Эдийн засгийн ангилал 2-н дата (Урсгал зардал, Хөрөнгийн зардал г.м)
            setData1(pp1) // Эдийн засгийн ангилал 3-н дата (ЭЗА 2-н задаргаа)
            setLoader(false);
        } catch (e) {
            setLoader(false);
            notify(e.message, "error", 2000);
        }
    }


    useEffect(() => {
        fetchData()
    }, [props.year, props.chosenMinistry, props.filterOrgText])

    const color = ['#6639b6', '#795548', '#fc5720', '#9c26af', '#1fb7ab']
    const color1 = ['#585123', '#772f1a', '#ff0a54', '#0099ff',  '#006494', '#471ca8', '#f0c808', '#d8a47f', '#ff0000' , '#8b939c', '#5e548e','#38405f','#086375', '#000000' ]
    
    const groupedData1 = _.groupBy(data1, 'eza');
    const handleClick = (eza)=>{
        setSelectedEza(eza)
    }

    return (
        <div id='load'>
            <LoadPanelComponent position={{ of: '#load' }} visible={loader} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginBottom: '1rem' }}>
                {data && data.length > 0 ?
                data.map((e, index) => {
                    return <div className='mainContainerOfCard' key={index} onClick={()=>{
                        handleClick(e.eza)
                        setIndex(index)
                    }
                    }>
                        {/* <div className='cardOfPerformance'> */}
                            <div className='frontOfCard'>
                                <div className='leftOfFront' style={{ backgroundColor: `${color[index]}` }}><h3>{e.eza.replace(/[0-9-]/g, '')}</h3></div>
                                <div className='rightOfFront'>
                                    <h2 style={{ color: `${color[index]}`, fontWeight: 'bold', margin: '0 0 3px 0' }}>{e.amount.toFixed(2)}</h2>
                                    <p style={{ fontWeight: 'bold' }}>сая төгрөг</p>
                                    <hr style={{ backgroundColor: 'black' }}></hr>
                                    <p style={{ display: 'flex', gap: '5px', }}>Гүйцэтгэл<p style={{ color: `${color[index]}`, fontWeight: 'bold' }}> {e.percent.toFixed(2)}%</p></p>
                                    <p style={{ display: 'flex', gap: '5px' }}><p style={{ color: `${color[index]}`, fontWeight: 'bold' }}>{e.guitsetgel.toFixed(2)}</p>сая ₮    </p>
                                    <div className='bouncePerformance'>
                                        <IoIosArrowDown color={`${color[index]}`} size={20} />
                                    </div>
                                </div>
                            </div>
                            <div className='backOfCard' style={{ backgroundColor: `${color[index]}` }}>
                                <h3>{e.eza}</h3>
                            </div>
                            
                        </div>
                    // </div>
                })
                :
                <div>Мэдээлэл байхгүй байна</div>
            }
            </div>
            {selectedEza && (<>
                <h3 style={{fontSize: '1rem', fontWeight: 'bold', color: `${color[index]}`}}>{selectedEza.replace(/[0-9-]/g, '')}</h3>
             <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
             {groupedData1[selectedEza].map((e, index) => (
                 <div className='mainContainerOfCard' key={index}>
                     <div className='cardOfPerformance'>
                         <div className='frontOfCard'>
                             <div className='leftOfFront' style={{ backgroundColor: `${color1[index]}` }}><h3 style={{ fontSize: '1rem' }}>{e.eza1.replace(/[0-9-]/g, '')}</h3></div>
                             <div className='rightOfFront'>
                                 <h2 style={{ color: `${color1[index]}`, fontWeight: 'bold', margin: '0 0 3px 0' }}>{e.amount.toFixed(2)}</h2>
                                 <p style={{ fontWeight: 'bold' }}>сая төгрөг</p>
                                 <hr style={{ backgroundColor: 'black' }}></hr>
                                 <p style={{ display: 'flex', gap: '5px', }}>Гүйцэтгэл<p style={{ color: `${color1[index]}`, fontWeight: 'bold' }}> {e.percent.toFixed(2)}%</p></p>
                                 <p style={{ display: 'flex', gap: '5px' }}><p style={{ color: `${color1[index]}`, fontWeight: 'bold' }}>{e.guitsetgel.toFixed(2)}</p>сая ₮    </p>
                             </div>
                         </div>
                         <div className='backOfCard' style={{ backgroundColor: `${color1[index]}` }}>
                             <h3>{e.eza1.replace(/[0-9-]/g, '')}</h3>
                         </div>
                         
                     </div>
                  </div>
             ))}
         </div>
         </>

           )}
        </div>
    )
}

export default PerformanceBySourceOfFunding