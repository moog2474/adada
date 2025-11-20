import { Button, SelectBox } from 'devextreme-react';
import React, { useState, useContext, useEffect } from 'react'
import styled from 'styled-components';
import CreateFeedbackProposal from './createFeedbackProposal';
import CitizenFeedbackList from './citizenFeedbackList';
import { FaLongArrowAltRight } from 'react-icons/fa';
import { getYears } from '../../../util/index';
import { UserContext } from '../../../hooks/UserContext';
import OtherFeedbackList from './otherFeedbackList';
import CitizenFeedbackService from '../../../services/api/citizenFeedback';
import CreatedFeedbacks from './createdFeedback';
import _ from 'lodash';

const TabComponent = styled.div`
  display: flex;
  width: 100%;
  font-family: 'Segoe UI';
  font-weight: bold;
  .tab {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    padding: 0.5rem;
    background-color: #f5f5f5;
    transition: 0.3s all ease-in;
    border-bottom: 1px solid #ddd;
    &:nth-child(4) {
      border-top-right-radius: 15px;
      border-bottom: 1px solid #ddd;
      border-left: 1px solid #ddd;
    }
    &:nth-child(1) {
      border-top-left-radius: 15px;
      border-bottom: 1px solid #ddd;
    }
    .title {
      font-size: 1rem;
    }
    &:hover {
      background-color: #ebf1ff;
    }
    &.active {
      color: black;
      background-color: white;
      font-weight: 700;
      border-color: transparent;
      text-decoration-line: underline;
    }
  }
  `

function CitizenFeedback() {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const { user } = useContext(UserContext)
    const [show, setShow] = useState(false)
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear() + 1);
    const [proposalList, setProposalList] = useState([]);
    const [selected, setSelected] = useState('all');

    const tabs = [
        {
            id: 0,
            text: 'Төсвийн төслийн санал үүсгэх',
            defaultYear: currentYear,
        },
        {
            id: 1,
            text: 'Төсвийн төслийн саналын жагсаалт',
            defaultYear: currentYear
        },
        {
            id: 2,
            text: 'Үүсгэсэн саналууд',
            defaultYear: new Date().getFullYear()
        },
        {
            id: 3,
            text: 'Бусад санал асуулгын жагсаалт',
            defaultYear: new Date().getFullYear()
        },
    ];

    const dateRange = [`${currentYear - 1}-08-01`, `${currentYear - 1}-08-${user.start_of_ancestry === 260 ? '15' : '13'}`]

    useEffect(() => {
        if (selectedIndex === 3) {
            const fetchProposals = async () => {
                try {
                    const res = await CitizenFeedbackService.getProposalsList(currentYear);
                    if (res.data.length > 1) {
                        let init = { id: 'all', name: 'БҮГД' }
                        setProposalList([init, ...res.data])
                        setSelected('all');
                    } else {
                        setProposalList(res.data)
                        setSelected(res.data[0] || null);
                    }
                } catch (error) {
                    console.error("Error:", error);
                }
            };
            fetchProposals();
        }
    }, [currentYear, selectedIndex])

    return (
        <div style={{ padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: selectedIndex === 2 && 'space-between', alignItems: 'baseline', gap: 10 }}>
                <SelectBox
                    items={getYears(true)}
                    label="Төсвийн жил"
                    width='10rem'
                    value={currentYear}
                    onValueChanged={(e) => {
                        setCurrentYear(e.value);
                    }}
                    placeholder="сонгох"
                    style={{ borderRadius: 10 }}
                />
                {
                    selectedIndex === 0 &&
                    <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                        <span style={{ padding: '8px 20px', backgroundColor: '#FFEEDF', color: '#F99D4B', borderRadius: '5px' }}>Эхлэх огноо <span style={{ fontWeight: 'bold' }}>{dateRange[0]}</span></span>
                        <FaLongArrowAltRight />
                        <span style={{ padding: '8px 20px', backgroundColor: '#FFEEDF', color: '#F99D4B', borderRadius: '5px' }}>Дуусах огноо <span style={{ fontWeight: 'bold' }}>{dateRange[1]}</span></span>
                    </div>
                }
                {
                    selectedIndex === 2 &&
                    <Button onClick={() => setShow(true)} type='success' text='Санал асуулга үүсгэх' style={{ fontWeight: 'bolder' }} />
                }
                {
                    selectedIndex === 3 &&
                    <SelectBox
                        items={proposalList}
                        label="Саналын жагсаалт"
                        displayExpr='name'
                        valueExpr='id'
                        width='12rem'
                        noDataText='Дата байхгүй байна'
                        value={selected}
                        defaultValue={selected}
                        onValueChanged={(e) => {
                            setSelected(e.value);
                        }}
                        placeholder="сонгох"
                        style={{ borderRadius: 10 }}
                    />
                }
            </div>
            <div style={{ border: '1px solid #ddd', borderRadius: 15, position: 'relative', marginTop: 10 }}>
                <TabComponent>
                    {tabs.map((item, key) => (
                        <div
                            key={key}
                            onClick={() => { setSelectedIndex(item.id); setCurrentYear(item.defaultYear) }}
                            className={`tab ${item.id} ${selectedIndex === item.id && "active"}`}
                        >
                            <span className="title">{item.text}</span>
                        </div>
                    ))}
                </TabComponent>
                {selectedIndex === 0 && <CreateFeedbackProposal budgetYear={currentYear} start_date={dateRange[0]} end_date={dateRange[1]} />}
                {selectedIndex === 1 && <CitizenFeedbackList createdYear={currentYear - 1} />}
                {selectedIndex === 2 && <CreatedFeedbacks year={currentYear} show={show} setShow={setShow} />}
                {selectedIndex === 3 && <OtherFeedbackList year={currentYear} selected={_.find(proposalList, { 'id': selected })} />}
            </div>
        </div>
    )
}

export default CitizenFeedback