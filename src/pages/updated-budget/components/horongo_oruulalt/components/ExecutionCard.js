import React from 'react'
import '../style.css'

const ExecutionCard = (props) => {
    const styles = {
        column: {
            display: "flex",
            flexDirection: "column"
        },
        row: {
            display: "flex",
            flexDirection: "row",
            alignItems: "center"
        },
        center: {
            display: "flex",
            justifyContent: "center",
            gap: "1rem"
        }
    }
    return (
        <div className='execution-card' style={{ border: `1px solid ${props.color}`, boxShadow: `0px 0px 5px ${props.color}` }}>
            <div className='execution-card-ball' style={{ backgroundColor: `${props.color}` }} />
            <div style={{ ...styles.row }} className="execution-card-top">
                <div className='titlee'>Гүйцэтгэл</div>
                <div style={{ background: "#F5F5F5", height: ".65rem", borderRadius: "1rem", width: "10rem", display: "flex", justifyContent: "flex-start" }}>
                    <div style={{ height: "100%", width: `${props.percent / 10}rem`, borderRadius: "1rem", background: props.color }}> </div>
                </div><span >{props.percent}</span>
            </div>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, ...styles.row }}>
                <div style={{ width: "50%" }}>Сургуулийн өргөтгөл 450 суудал /Улаанбаатар Чингэлтэй 24-р сургууль/</div>
                <div className='execution-card-bottom-right' >
                    <div className='execution-card-bottom-right-texts' ><div>Гүйцэтгэгч:</div><div>Идэвхтэй</div> </div>
                    <div className='execution-card-bottom-right-texts'><div>Төлөв:</div> <div>Идэвхтэй</div></div>
                    <div className='execution-card-bottom-right-texts'><div>Дүн:</div> <div>Идэвхтэй</div></div>
                </div>
            </div>
        </div>
    )
}

export default ExecutionCard