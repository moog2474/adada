import React, { useEffect, useState } from "react";
import BudgetService from "../../../../services/api/budget";
import notify from "devextreme/ui/notify";
import LoadPanelComponent from "../../../budget/components/loadPanel";
import styled from "styled-components";
import EmptyData from "../../../budget/components/empty";

const ZarlageDiv = styled.div`
 table {
        table-layout: fixed;
        margin-bottom: 10px;
    }
    table, th, td {
        border: 1px solid #DEDEDE;
        border-collapse: collapse;
    }
    thead{
        background-color: #F4F5F7;
    }
    .justify {
        text-align: justify;
        padding: 3px;
    }
`
const BudgetZarlagaAgenda = (props) => {
  const [neverChangingData, setNeverChangingData] = useState([]);
  const [loader, setLoader] = useState(true);
  const [targetYear, setTargetYear] = useState(null)
   const loadAgendaData = async () => {
    try {
      setLoader(true);
      let r = await BudgetService.getBudgetAgendaByYear(
        props.year,
        props.orgId
      );

      r && r[0]?.law_link && props.setEnclosure(r[0].law_link)
      setTargetYear(r[0]?.budget_year)
      setNeverChangingData(r);
      setLoader(false);
    } catch (e) {
      notify(e.message, "error", 2000);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    props.setEnclosure(null)
    loadAgendaData();
  }, [props.year, props.orgId]);
  return (
    <ZarlageDiv id="load30">
      <LoadPanelComponent
        shadingColor="rgba(0,0,0,0.2)"
        position={{ of: "#load30" }}
        visible={loader}
        message=""
        showPane={false}
      />
      {neverChangingData && neverChangingData.length >0 ?
      <table>
        <thead style={{ backgroundColor: '#EEF0F4' }}>
          <tr style={{ fontWeight: 'bold', color: '#15186a', fontSize: 12 }}>
            <td style={{ padding: 5 }} align="center">д/д</td>
            <td style={{ padding: 5 }} align="center">Төсвийн ерөнхийлөн захирагч</td>
            <td style={{ padding: 5 }} align="center">Хөтөлбөр</td>
            <td style={{ padding: 5 }} align="center">Хөтөлбөрийн зорилт, хүрэх үр дүн</td>
            <td style={{ padding: 5 }} align="center">Шалгуур үзүүлэлтийн дугаар</td>
            <td style={{ padding: 5 }} align="center">Шалгуур үзүүлэлт</td>
            <td style={{ padding: 5 }} align="center">Хэмжих нэгж</td>
            <td style={{ padding: 5 }} align="center">Суурь он</td>
            <td style={{ padding: 5 }} align="center"> Суурь түвшин</td>
            <td style={{ padding: 5 }} align="center">{targetYear} оны зорилтот түвшин</td>
          </tr>
        </thead>
        <tbody>
          {neverChangingData.map((e, i) => {
            return (
              <>
                <tr className={`rowIndex-${i}`} key={i}>
                  <td rowSpan={e.rowCount} width={40} align="center">{i + 1}</td>
                  <td colSpan={9} style={{ textTransform: 'uppercase', fontWeight: 'bold' }}>{e.org_name}</td>
                </tr>
                {e.agendas.map((item1, index1) => {
                  return (
                    <>
                      <tr className={`rowIndex-${i}-${index1}`} key={`agenda-${index1}`}>
                        <td rowSpan={item1.rowCount} align="center">{i + 1}.{index1 + 1}</td>
                        <td style={{ paddingLeft: 10, fontWeight: 500 }} colSpan={8}>{item1.agenda_code}-{item1.agenda_name}</td>
                      </tr>
                      {item1.zorilts.map((item2, index2) => {
                        return (
                          <>
                            {item2.shalguurs.map((item3, index3) => {
                              return (
                                <>
                                  <tr className={`rowIndex-${i}-${index1}-${index2}-${index3}`} key={`shalguur-${index3}`}>
                                    {index3 === 0 && (
                                      <>
                                        <td rowSpan={item2.rowCount} align="center">
                                          {i + 1}.{index1 + 1}.{index2 + 1}
                                        </td>
                                        <td rowSpan={item2.rowCount} className="justify">
                                          {item2.zorilt_name}
                                        </td>
                                      </>
                                    )}
                                    <td align="center">{i + 1}.{index1 + 1}.{index2 + 1}.{index3 + 1}</td>
                                    <td className="justify">{item3.shalguur_name}</td>
                                    <td align="center">{item3.measure_unit}</td>
                                    <td align="center">{item3.base_year}</td>
                                    <td align="center">{item3.base_level}</td>
                                    <td align="center">{item3.target_level}</td>
                                  </tr>
                                </>
                              );
                            })}
                          </>
                        );
                      })}
                    </>
                  );
                })}
              </>
            );
          })}
        </tbody>
      </table>
      :
      <EmptyData/>
      }
    </ZarlageDiv>
  );
};

export default BudgetZarlagaAgenda;
