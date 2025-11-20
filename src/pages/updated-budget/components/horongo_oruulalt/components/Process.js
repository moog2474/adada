import React from 'react'
import Steps from './Steps'
import Table from './Table'
const list = [
    { text: "Хуулийн дугаар", value: "XIX.6.69" },
    { text: "Эдийн засгийн ангилал", value: "I. Барилга байгууламж" },
    { text: "Эхлэх огноо", value: "2022/08/15" },
    { text: "Аймаг нийслэл", value: "Өвөрхангай" },
    { text: "Хүчин чадал", value: "-" },
    { text: "Дуусах огноо", value: "2022/09/12" },
    { text: "Сум дүүрэг", value: "Төгрөг" },
    { text: "Төсөвт өртөг", value: "348,254,154₮" },
    { text: "Хянагч байгууллага", value: "Өвөрхангай аймгийн ГХБХБГ" },
    { text: "ТЕЗ", value: "Эрүүл мэндийн сайд" },
    { text: "Хуулийн төсөлд", value: "-" },
    { text: "Эрх шилжүүлсэн байгууллага", value: "-" },
]
const list2 = [
    { text: "Гэрээний нэр", value: "Өвөрхангай аймгийн төгрөг сумын эрүүүл мэндийн төвийн барилгын угсралтын ажил гүйцэтгэх гэрээ" },
    { text: "Гэрээний дүн", value: "1,451,325,635₮" },
    { text: "Хүсэлтийн дүн", value: "354,154,351₮" },
    { text: "Компани нэр", value: "НОБЭ" },
    { text: "Төлөв", value: "Гүйцэтгэгч илгээсэн" },
]
const style = {
    title: {
        width: "100%", padding: "0 2rem", fontSize: "1.1rem", textTransform: "uppercase"
    }
}
function Process() {
    return (
        <div>
            <div><div style={{ fontWeight: 700, ...style.title }}>1. Ерөнхий мэдээлэл</div>
                <div className='process-grid-container' style={{ background: "#f2f6ff", overflowX: 'auto' }}>
                    {list.map((item, index) => (
                        <div className='process-grid-item' key={index}><span>{item.text}</span><span>{item.value}</span></div>
                    ))}
                </div>
            </div>
            <div style={{ fontWeight: 700, ...style.title }}>2. Явц</div>
            <div className='process-grid-container2' style={{ background: "#f2f6ff", overflowX: 'auto' }}>
                {list2.map((item, index) => (
                    <div className={`process-grid-item2 ${index} `} key={index}><span>{item.text}</span><span>{item.value}</span></div>
                ))}
            </div>
            <Steps />
            <div style={{ fontWeight: 700, marginTop: "3rem", ...style.title }}>3. Санхүүжилт хүсэлтүүд</div>
            <Table />
        </div>
    )
}

export default Process