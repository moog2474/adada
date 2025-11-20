import './nav-style.css';

export default function TusuvTimeline() {
    let currentYear = new Date().getFullYear()
    let currentMonth = new Date().getMonth() + 1;
    // let [timeline, setTimeline] = useState({});

    const data = [
        {
            title: null,
            color: "#448EF7",
            children: [
                {
                    id: 1,
                    month: 1,
                    date: null,
                    detail: 'Санхүү, төсвийн асуудал эрхэлсэн Засгийн газрын гишүүн улсын төсөв, Ирээдүйн өв сангийн төсөв, Нийгмийн даатгалын сангийн төсөв, Эрүүл мэндийн даатгалын сангийн, жилийн төсвийн хуваарийг жил бүрийн 1 дүгээр сарын 1-ний дотор батлах;',
                    dateFormat: `${currentYear}-01-01`
                }
            ]
        },
        {
            title: null,
            color: "#eef0f4",
            children: [
                {
                    id: 2,
                    month: 2,
                    date: null,
                    detail: null,
                    dateFormat: `${currentYear}-02-01`
                }
            ]
        },
        {
            title: "Дунд хугацааны төсвийн хүрээний мэдэгдэл боловсруулах, батлах",
            color: "#003696",
            children: [
                {
                    id: 3,
                    month: 3,
                    date: "3 сарын 15",
                    detail: "Төсвийн тогтвортой байдлын зөвлөл дунд хугацааны төсвийн хүрээний мэдэгдлийн төслийг боловсруулахад ашиглах макро эдийн засгийн үндсэн үзүүлэлт, төлөв байдлын таамаглалын тооцоог хийж, жил бүрийн 03 дугаар сарын 15-ны дотор санхүү, төсвийн болон эдийн засаг, хөгжлийн асуудал эрхэлсэн төрийн захиргааны төв байгууллагад хүргүүлэх;",
                    dateFormat: `${currentYear}-03-15`,
                },
                {
                    id: 4,
                    month: 4,
                    date: "4 сарын 15",
                    detail: "Санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага Стратегийн баримт бичгийн төслийг, эдийн засаг, хөгжлийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага дунд хугацааны төсвийн хүрээний мэдэгдлийн төслийг Төсвийн тогтвортой байдлын зөвлөлөөс ирүүлсэн макро эдийн засгийн үндсэн үзүүлэлт, төлөв байдлын таамаглалд үндэслэн боловсруулж, жил бүрийн 04 дүгээр сарын 15-ны дотор Засгийн газарт хүргүүлэх;",
                    dateFormat: `${currentYear}-04-15`,
                },
                {
                    id: 5,
                    month: 5,
                    date: "5 сарын 1",
                    detail: "Засгийн газар Стратегийн баримт бичиг, дунд хугацааны төсвийн хүрээний мэдэгдлийн төслийг хэлэлцэн жил бүрийн 5 дугаар сарын 1-ний дотор Улсын Их Хуралд өргөн мэдүүлж, мөн хугацаанд дунд хугацааны төсвийн хүрээний мэдэгдлийн төслийг Төсвийн тогтвортой байдлын зөвлөлд хүргүүлэх;",
                    dateFormat: `${currentYear}-05-01`,
                },
                {
                    id: 6,
                    month: 6,
                    date: "6 сарын 1",
                    detail: "Улсын Их Хурал Стратегийн баримт бичиг, дунд хугацааны төсвийн хүрээний мэдэгдлийн төслийг жил бүрийн 6 дугаар сарын 1-ний дотор хэлэлцэж, батлах;",
                    dateFormat: `${currentYear}-06-01`,
                },
                {
                    id: 7,
                    month: 6,
                    date: "6 сарын 5",
                    detail: "Улсын Их Хурал Стратегийн баримт бичиг, дунд хугацааны төсвийн хүрээний мэдэгдлийг баталснаас хойш ажлын долоон өдрийн дотор хэвлэн нийтлэх;",
                    dateFormat: `${currentYear}-06-05`,
                }
            ],
        },
        {
            title: "Төсвийн хязгаар батлах",
            color: "#F99D4B",
            children: [
                {
                    id: 8,
                    month: null,
                    date: '6 сарын 10​',
                    detail: 'Төсвийн ерөнхийлөн захирагч дунд хугацааны төсвийн хүрээний мэдэгдэлд суурилсан жилийн төсвийн хязгаарын саналаа санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллагад жил бүрийн 6 дугаар сарын 10-ны дотор хүргүүлэх;',
                    dateFormat: `${currentYear}-06-10`
                },
                {
                    id: 9,
                    month: null,
                    date: '6 сарын 20​',
                    detail: 'Санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага төсвийн ерөнхийлөн захирагчийн жилийн төсвийн хязгаарын саналыг нэгтгэн боловсруулж, жил бүрийн 6 дугаар сарын 20-ны дотор Засгийн газарт хүргүүлэх;​',
                    dateFormat: `${currentYear}-06-20`
                },
                {
                    id: 10,
                    month: 7,
                    date: '7 сарын 1',
                    detail: 'Засгийн газар төсвийн ерөнхийлөн захирагчийн жилийн төсвийн хязгаарын төслийг хэлэлцэн жил бүрийн 7 дугаар сарын 1-ний дотор батлах;​',
                    dateFormat: `${currentYear}-07-01`
                },
                {
                    id: 11,
                    month: null,
                    date: '7 сарын 5​',
                    detail: 'Санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага Засгийн газрын баталсан жилийн төсвийн хязгаарыг төсвийн удирдамжийн хамт жил бүрийн 7 дугаар сарын 5-ны дотор төсвийн ерөнхийлөн захирагчид хүргүүлэх;',
                    dateFormat: `${currentYear}-07-05`
                }
            ],
        },
        {
            title: "Төсвийн төсөл боловсруулах батлах",
            color: "#AAC8FF",
            children: [
                {
                    id: 12,
                    month: null,
                    date: '7 сарын 9​',
                    detail: 'Төсвийн төвлөрүүлэн захирагчид харьяалагддаг төсвийн шууд захирагч нь жилийн төсвийн төслөө жил бүрийн 7 дугаар сарын 09-ний дотор харьяалах төсвийн төвлөрүүлэн захирагчид хүргүүлэх;​',
                    dateFormat: `${currentYear}-07-09`
                }, {
                    id: 13,
                    month: null,
                    date: '7 сарын 20',
                    detail: 'Төсвийн төвлөрүүлэн захирагч, төсвийн төвлөрүүлэн захирагчид харьяалагддаггүй төсвийн шууд захирагч жил бүрийн 07 дугаар сарын 20-ны дотор жилийн төсвийн төслөө харьяалагдах төсвийн ерөнхийлөн захирагчид хүргүүлэх;',
                    dateFormat: `${currentYear}-07-20`
                }, {
                    id: 14,
                    month: null,
                    date: '7 сарын 25​',
                    detail: 'Төсвийн ерөнхийлөн захирагч жилийн төсвийн саналаа жил бүрийн 07 дугаар сарын 25-ны дотор санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага, төрийн аудитын байгууллага, Улсын Их Хуралд хүргүүлж, нийтэд ил тод мэдээлэх;​',
                    dateFormat: `${currentYear}-07-25`
                }, {
                    id: 15,
                    month: 8,
                    date: null,
                    detail: 'Засгийн газар жилийн төсвийн төслийг Улсын Их Хуралд өргөн мэдүүлснээс хойш ажлын гурван өдрийн дотор нийтэд мэдээлэх;',
                    dateFormat: `${currentYear}-08-01`
                }, {
                    id: 16,
                    month: null,
                    date: '8 сарын 15​',
                    detail: 'Санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллага энэ хуулийн 8.4.3-т заасан жилийн төсвийн саналыг дунд хугацааны төсвийн хүрээний мэдэгдэл, улсын хөгжлийн жилийн төлөвлөгөөнд нийцүүлэн нэгтгэн боловсруулж, эдийн засаг, хөгжлийн асуудал эрхэлсэн төрийн захиргааны төв байгууллагаар хянуулж, жил бүрийн 08 дугаар сарын 15-ны дотор Засгийн газарт өргөн мэдүүлж, нийтэд ил тод мэдээлэх;​',
                    dateFormat: `${currentYear}-08-15`
                }, {
                    id: 17,
                    month: 9,
                    date: null,
                    detail: 'Засгийн газар жилийн төсвийн төслийг жил бүрийн 09 дүгээр сарын 01-ний дотор Төрийн аудитын байгууллагад хүргүүлж, Улсын Их Хуралд өргөн мэдүүлэх;​',
                    dateFormat: `${currentYear}-09-01`
                }, {
                    id: 18,
                    month: null,
                    date: '9 сарын 15​',
                    detail: 'Төрийн аудитын төв байгууллага жилийн төсвийн төслийн талаарх дүгнэлтийг Улсын Их Хуралд жил бүрийн 09 дүгээр сарын 15-нд хүргүүлж, нийтэд мэдээлэх;​',
                    dateFormat: `${currentYear}-09-15`
                },
                {
                    id: 18,
                    month: null,
                    date: null,
                    detail: 'Төсвийн тогтвортой байдлын зөвлөл төсвийн төслийн талаарх дүгнэлтийг Улсын Их Хуралд жил бүрийн 09 дүгээр сарын 15-нд хүргүүлж, нийтэд мэдээлнэ;​',
                    dateFormat: `${currentYear}-09-15`
                },  {
                    id: 20,
                    month: 10,
                    date: null,
                    detail: null,
                    dateFormat: `${currentYear}-10-01`
                }, {
                    id: 21,
                    month: 11,
                    date: '11 сарын 15',
                    detail: 'Улсын Их Хурал жилийн төсвийн төслийг хэлэлцэн жил бүрийн намрын ээлжит чуулганаар хэлэлцэн 11 дүгээр сарын 15-ны дотор батлах.​',
                    dateFormat: `${currentYear}-11-15`
                }
            ],
        },
        {
            title: "Төсвийн хуваарийн санал хүргүүлэх, батлах",
            color: "#448EF7",
            children: [
                {
                    id: 22,
                    month: 12,
                    date: '12 сарын 15',
                    detail: 'Төсвийн төвлөрүүлэн захирагч болон төсвийн төвлөрүүлэн захирагчид харъяалагддаггүй төсвийн шууд захирагч төсвийн хуваарийн саналаа жил бүрийн 12 дугаар сарын 15-ны дотор харьяалагдах төсвийн ерөнхийлөн захирагчид хүргүүлэх;​​',
                    dateFormat: `${currentYear}-12-15`
                }, {
                    id: 23,
                    month: null,
                    date: '12 сарын 25​',
                    detail: 'Төсвийн ерөнхийлөн захирагч төсвийн хуваарийн саналаа жил бүрийн 12 дугаар сарын 25-ны дотор санхүү, төсвийн асуудал эрхэлсэн төрийн захиргааны төв байгууллагад хүргүүлэх;​',
                    dateFormat: `${currentYear}-12-25`
                }
            ],
        },
    ]

    // useEffect(() => {
    //     getTimeline();
    // }, []);

    // const getTimeline = async () => {
    //     let r = await PortalService.getOGUpdateTimeline();
    //     console.log("getOGUpdateTimeline", r);
    //     let grouped = _.groupBy(r.data, "title");
    //     setTimeline(grouped);
    //     console.log("getOGUpdateTimeline grouped", grouped);
    // }

    // function renderTimeline(dataSets, mIndex) {
    //     // console.log("renderTimeline", dataSets)
    //     return dataSets.map((e, index) => {
    //         let date = "";
    //         if (e.portalUpdateDate) {
    //             let mDate = new Date(e.portalUpdateDate);
    //             date = `${currentYear}-${mDate.getMonth()+1}-${mDate.getDate()}`
    //         }
    //         e.month = index+1;
    //         return (
    //             <div key={index} style={{ display: 'flex', gap: '1rem', paddingBottom: '0.5rem', width: '95%'}}>
    //                 <div style={{ width: '5%' }}>
    //                     {/*<span className='color_line' style={{ borderColor: e.color }}></span>*/}
    //                     <span className={"color_line"} style={{ borderColor: colorList[mIndex] }}/>
    //                     <span className='vr_line'/>
    //                 </div>
    //                 {e.month ? <span className={`timeline_month month_span ${currentMonth === e.month && 'current_month'}`}>{e.month}</span> : <span className='month_span'/>}
    //                 <div style={{ fontSize: 14, width: '80%' }}>
    //                     <div style={{ fontWeight: 'bold' }}>{date}</div>
    //                     <div style={{ color: 'black' }}>{e.description}</div>
    //                 </div>
    //             </div>
    //         );
    //     });
    // }

    return (
        <div style={{ fontFamily: 'Segoe UI' }}>
            <div className='timeline-container' style={{ overflowY: 'hidden' }}>
                {/* {Object.keys(timeline).map((key, index) => {
                            return <>
                                {key !== 'null' && <div className='timeline_header'>{key}</div>}
                                {renderTimeline(timeline[key], index)}
                            </>
                        })} */}
                <div>
                    {
                        data.map((parent, index) => {
                            return (
                                <div key={index} style={{ position: 'relative' }}>
                                    {parent.title && <div className='timeline_header'>{parent.title}</div>}
                                    {parent.children.map((child) => {
                                        return (
                                            <div className='d-flex' key={child.id} style={{ paddingBottom: 12, gap: 10 }}>
                                                <div className='color_line' style={{ borderColor: parent.color }}></div>
                                                <span className='vr_line'></span>
                                                {child.month ?
                                                    <span className={`timeline_month month_span ${currentMonth === child.month && 'current_month'}`}>{child.month}</span>
                                                    :
                                                    <span className='month_span'></span>
                                                }
                                                <div style={{ width: '80%' }}>
                                                    <b>{child.date}</b>
                                                    <div>{child.detail}</div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            );
                        })
                    }
                </div>
            </div>
        </div>
    )
}

