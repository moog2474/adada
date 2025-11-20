import React, { useState, useCallback, useEffect, useContext } from 'react';

import TextArea from 'devextreme-react/text-area';
import Toolbar, { Item } from 'devextreme-react/toolbar';
import Button from 'devextreme-react/button';
import { formatDate } from 'devextreme/localization';
import Validator, { RequiredRule, StringLengthRule } from 'devextreme-react/validator';
import ValidationGroup from 'devextreme-react/validation-group';
import ScrollView from 'devextreme-react/scroll-view';

import './CardNotes.scss';
import { UserContext } from '../../../hooks/UserContext';
import notify from 'devextreme/ui/notify';
import TaskService from '../../../services/api/task';

const Card = ({ note }) => {
  return (
    <div className='note dx-card'>
      <div className='note-title'>
        <div>
          {formatDate(new Date(note.createdAt), 'yyyy-MM-dd hh:mm')}  {note.worker_name}
        </div>
        <div>
          <Button icon='overflow' stylingMode='text' />
        </div>
      </div>
      <div className='note-text'>{note.note}</div>
    </div>
  );
};

export const CardNotes = ({ items,task_id, loadData, isEditing }) => {
  const [noteText, setNoteText] = useState('');
  const [data, setData] = useState(items);
  const {user}= useContext(UserContext)

  useEffect(() => {
    setData(items);
  }, [items]);

  const add = useCallback(async(e) => {
    try{
      if (!e.validationGroup.validate().isValid) {
        return;
      }
      let payload = {
        task_id: task_id,
        worker_id: user.worker_id,
        note: noteText,
        status: 1
      }
      
      const r = await TaskService.addNote(payload)
      if(r.code === 200){
        notify('Тэмдэглэл үүслээ', 'success', 2000)
      }
      loadData()
    }catch(err){
      notify('Алдаа гарлаа', 'error', 3000)
    }
    e.validationGroup.reset();
  }, [noteText, data, user]);

  const onNoteTextChanged = useCallback((value) => {
    setNoteText(value);
  }, []);

  return (
    <ValidationGroup>
      <div className='notes'>
        <div className={`input-notes ${!isEditing ? 'show' : ''}`}>
          <TextArea label='Шинэ тэмдэглэл' labelMode='floating' stylingMode='underlined' value={noteText} autoResizeEnabled maxHeight={100} valueChangeEvent='keyup' onValueChange={onNoteTextChanged}>
            <Validator>
              <RequiredRule message='Тэмдэглэл оруулна уу!'/>
              <StringLengthRule max={500} message={`Тэмдэгтийн хэмжээ ${500}-аас хэтэрсэн байна`}/>
            </Validator>
          </TextArea>
          <Toolbar>
            <Item
              location='after'
              widget='dxButton'
              options={{
                text: 'Нэмэх',
                type: 'text',
                elementAttr: {class: 'addBtn'},
                onClick: add
              }}
            />
          </Toolbar>
        </div>

        <div className='messages-content'>
          <ScrollView>
            <div className='message-list'>
              {data?.map((note, index) => (
                <Card key={index} note={note}  />
              ))}
            </div>
          </ScrollView>
        </div>
      </div>
    </ValidationGroup>
  );
};
