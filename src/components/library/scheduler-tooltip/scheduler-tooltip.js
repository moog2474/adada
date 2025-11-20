import React, { useRef } from 'react';
import Button from 'devextreme-react/button';
import moment from 'moment';
import './scheduler-tooltip.scss';

export const TooltipContentTemplate = ({ appointmentData, editCurrentAppointment, deleteAppointment }) => {
    const isConfirming = useRef(false);
    const [, forceRender] = React.useReducer(x => x + 1, 0);
    if (!appointmentData) return null;

    const timeString = `${moment(appointmentData.start_date).format('dddd, MM/D/YYYY HH:mm')} — ${moment(appointmentData.end_date).format('dddd, MM/D/YYYY HH:mm')}`;
    const isExpired = moment().isAfter(moment(appointmentData.end_date))
    const color = isExpired ? '#DC3522' : 'rgba(51, 51, 51, 0.7)'

    return (
        <div className='appointment-tooltip'>
            <div className='title'>{appointmentData.subject}</div>
            <div className='content'>
                <div className='date' style={{color}}>
                    <div style={{ width: 30 }}>
                        <Button
                            icon='clock'
                            stylingMode='text'
                            focusStateEnabled={false}
                            activeStateEnabled={false}
                            hoverStateEnabled={false}
                        />
                    </div>
                    {timeString}
                </div>

                {appointmentData.description && (
                    <div className='description'>
                        <div style={{ width: 30 }}>
                            <Button
                                icon='description'
                                stylingMode='text'
                                focusStateEnabled={false}
                                activeStateEnabled={false}
                                hoverStateEnabled={false}
                            />
                        </div>
                        {appointmentData.description}
                    </div>
                )}
            </div>
            {
                !isConfirming.current &&
                <div className='buttons'>
                    <Button
                        text='Устгах'
                        stylingMode='outlined'
                        onClick={(e) => {
                            e.event.stopPropagation();
                            isConfirming.current = true;
                            forceRender();
                        }}
                    />
                    <Button
                        text='Засварлах'
                        type='default'
                        onClick={(e) => {
                            e.event.stopPropagation();
                            editCurrentAppointment(appointmentData);
                        }}
                    />
                </div>
            }
            {isConfirming.current &&
                <div>
                    <div className='confirm-text'>Устгахдаа итгэлтэй байна уу?</div>
                    <div className='buttons'>
                        <Button
                            text='Үгүй'
                            onClick={(e) => {
                                e.event.stopPropagation();
                                isConfirming.current = false;
                                forceRender();
                            }}
                        />
                        <Button
                            className='button-danger'
                            text='Тийм'
                            type='danger'
                            stylingMode='outlined'
                            onClick={(e) => {
                                e.event.stopPropagation();
                                deleteAppointment(appointmentData);
                            }}
                        />
                    </div>
                </div>
            }
        </div>
    );
};
