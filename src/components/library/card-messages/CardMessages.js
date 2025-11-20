import React, { useState, useCallback, useEffect, useContext, useMemo } from 'react';

import TextBox from 'devextreme-react/text-box';
import TextArea from 'devextreme-react/text-area';
import Toolbar, { Item } from 'devextreme-react/toolbar';
import Button from 'devextreme-react/button';
import FileUploader from 'devextreme-react/file-uploader';
import Validator, { RequiredRule } from 'devextreme-react/validator';
import ValidationGroup from 'devextreme-react/validation-group';

import { UserAvatar } from '../user-avatar/UserAvatar.js';

import './CardMessages.scss';
import moment from 'moment';
import { UserContext } from '../../../hooks/UserContext.js';
import TaskService from '../../../services/api/task.js';
import notify from 'devextreme/ui/notify';
import FileServices from '../../../services/api/file.js';
import { urlServer } from '../../../shared/lib/request.js';
import { MdDelete } from 'react-icons/md';


//prevent re-rendering unless props change
const Card = React.memo(({ data, worker_id, removeFiles }) => {

  const handlePreview =  (fileName, width, height) => {
    if (!fileName) return;
    let url = `${urlServer}/api/uploads/tasks/task/${fileName}`;
    if (width || height) url += `?w=${width || ""}&h=${height || ""}`;
    console.log("🚀 ~ handlePreview ~ url:", url)
    window.open(url, "_blank");
  };

  return (
    <div className='message-container'>
      <UserAvatar owner={data.worker_name} />
      <div className='message dx-card'>
        <div className='message-title'>
          <div>
            <div className='subject'>{data.subject}</div>
            <div>
              {moment(data.createdAt).format('YYYY-MM-DD HH:mm')} - {data.worker_name}
            </div>
          </div>
          <div>
            <Button icon='overflow' stylingMode='text' />
          </div>
        </div>
        <div className='message-text'>{data.text}</div>
        <div className='message-file'>
          {data?.files?.map((e) => {
            let part = e?.name?.split('-')[1];
            part = part?.split('.')[0];
            if (part?.length > 10) {
              part = part.slice(0, 10);
            }
            return <div key={e.id} className='file-row'>
              <a key={e.name}
                onClick={() => handlePreview(e.name, "500", "600")}
                style={{ fontSize: 12, textDecoration: 'none', cursor: 'pointer' }}>{part}</a>
              {worker_id === data.worker_id && <MdDelete onClick={() => removeFiles(e.msg_file_id)} color='gray' className='icon' size={13} />}
            </div>

          })}
        </div>
      </div>
    </div>
  )
});

export const CardMessages = ({ items, id, loadData }) => {
  const { user } = useContext(UserContext)
  const [messages, setMessages] = useState(items || []);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState([])

  useEffect(() => {
    setMessages(items || []);
  }, [items]);

  const fileSubmit = useCallback(async (file, typeId, size) => {
    if (!file) {
      notify(`Файл сонгоогүй байна!`, "warning", 3000);
      return 0;
    }
    if (file.size > size) {
      notify(`Оруулсан файл хэмжээ  ${size / 1000000}MB ээс их байна`, "warning", 3000);
      return 0;
    }

    let data = new FormData();
    data.append("file", file)
    let path = encodeURIComponent('tasks/task')
    const res = await FileServices.uploadFile(data, typeId, path);
    if (res.code === 200 && res.data.id) {
      notify('Амжилттай хадгалагдлаа', "success", 2000);
      return res.data.id;
    } else {
      notify('Алдаа гарлаа', "error", 2000);
      return 0;
    }
  }, []);

  const send = useCallback(async (e) => {
    if (!e.validationGroup.validate().isValid || !messages) return;
    let file_ids

    if (files.length > 0) {
      file_ids = await Promise.all(
        files.map((e) => fileSubmit(e, 43, 3000000)))
    }
    let data = {
      task_id: id,
      subject: title,
      text: message,
      worker_id: user.worker_id,
      file_ids: file_ids
    }
    const result = await TaskService.sendMessage(data)
    if (result.code === 200) {
      notify('Зурвас амжилттай илгээлээ', 'success', 3000)
      setFiles([])
      loadData()
      setMessages((prev) => [{ ...result.data, worker_name: user.sur_name, files }, ...prev]);
    }
    e.validationGroup.reset();
  }, [message, title, messages, user, files, fileSubmit, loadData]);

  const removeFiles = async (e) => {
    try {

      const r = await TaskService.deleteMessageFile(e)
      loadData()
    } catch (err) {
      notify('Файл устгахад алдаа гарлаа', 'error', 3000)
    }
  }

  const onTitleChanged = useCallback((value) => {
    setTitle(value);
  }, []);

  const onMessageChanged = useCallback((value) => {
    setMessage(value);
  }, []);

  const handleFileChange = useCallback((e) => {
    if (e.value?.length) {
      setFiles(e.value);
    }
  }, []);

  const handleRemoveFile = useCallback((index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);



  const filePreview = useMemo(() => (
    files.map((f, i) => {
      const objectUrl = URL.createObjectURL(f);
      const name = f.name.length > 25 ? f.name.slice(0, 25) + '...' : f.name;
      return (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: 12 }}>
          <a href={objectUrl} target='_blank' rel='noopener noreferrer' onClick={() => setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)}>
            {name}
          </a>
          <Button icon='remove' onClick={() => handleRemoveFile(i)} />
        </div>
      );
    })
  ), [files, handleRemoveFile]);

  return (
    <ValidationGroup>
      <div className='messages'>
        <div className='input-messages'>
          <TextBox label='Агуулга' labelMode='floating' stylingMode='underlined' value={title} valueChangeEvent='keyup' onValueChange={onTitleChanged}>
            <Validator>
              <RequiredRule message='Агуулга оруулна уу!' />
            </Validator>
          </TextBox>
          <TextArea label='Зурвас' labelMode='floating' height={150} stylingMode='underlined' value={message} valueChangeEvent='keyup' onValueChange={onMessageChanged}>
            <Validator>
              <RequiredRule message='Зурвас оруулна уу!' />
            </Validator>
          </TextArea>
          <Toolbar>
            <Item location='before'>
              <div>
                <FileUploader
                  multiple
                  showFileList={false}
                  onValueChanged={handleFileChange}
                  accept='image/jpg, image/png, .pdf'
                  className='file-uploader' labelText='' selectButtonText='Файл хавсаргах'
                />
                <div style={{ marginTop: 10 }}>{filePreview}</div>
              </div>
            </Item>
            <Item
              location='after'
              widget='dxButton'
              options={{
                text: 'Илгээх',
                stylingMode: 'contained',
                type: 'default',
                onClick: send,
              }}
            />
          </Toolbar>
        </div>
        <div className='messages-content'>
          <div className='message-list'>
            {messages?.map((message, index) => {
              return (
                <Card key={index} data={message} worker_id={user.worker_id} removeFiles={removeFiles} />
              );

            })}
          </div>
        </div>
      </div>
    </ValidationGroup>
  );
};
