import { Button, FileUploader } from 'devextreme-react'
import DataGrid, { Column, CustomRule, Editing, RequiredRule, Texts } from 'devextreme-react/data-grid'
import React, { useEffect, useRef, useState } from 'react'
import CitizenFeedbackService from '../../../services/api/citizenFeedback'
import { urlServer } from '../../../shared/lib/request'
import notify from "devextreme/ui/notify";
import FileServices from '../../../services/api/file'
import EmptyData from '../../budget/components/empty'

const CreatedFeedbacks = ({ year, show, setShow }) => {
    const [data, setData] = useState([])
    const gridRef = useRef(null);
    const [popupFiles, setPopupFiles] = useState([]);
    const [selectedData, setSelectedData] = useState({})
    const [removedFiles, setRemovedFiles] = useState([])

    const onCellPrepared = (e) => {
        if (e.rowType === 'header') {
            e.cellElement.wordWrapEnabled = true;
            e.cellElement.setAttribute('style', `text-align: center; border-color: #d4dcec; font-size: 12px; font-family: 'Segoe UI'; background-color: #EEF0F4; color: #15186A; font-weight: bold; vertical-align: middle`)
        }
        if (e.rowType === 'data') {
            e.cellElement.style.verticalAlign = 'middle'
            if ([1, 2].includes(e.columnIndex)) {
                e.cellElement.style.alignment = 'center'
            }
        }
    }

    const fetchData = async () => {
        try {
            const r = await CitizenFeedbackService.getOtherProposals(year)
            if (r.code === 200) {
                setData(r.data)
            }
        } catch (err) {
            console.log('err:')
        }
    }

    useEffect(() => {
        fetchData()
    }, [year])

    useEffect(() => {
        if (show && gridRef.current) {
            gridRef.current.instance.addRow();
            setShow(false); // Close trigger after action
        }
    }, [show, setShow]);

    const fileSubmit = async (file, typeId, size) => {
        if (!file) {
            notify(`Файл сонгоогүй байна!`, "warning", 3000);
            return 0;
        }

        let data = new FormData();
        data.append("file", file);

        const res = await FileServices.uploadFile(data, typeId);
        if (res.code === 200 && res.data.id) {
            notify('Амжилттай хадгалагдлаа', "success", 2000);
            return res.data.id;
        } else {
            notify('Алдаа гарлаа', "error", 2000);
            return 0;
        }
    };

    const removeFiles = async (e) => {
        try {
            await CitizenFeedbackService.actionsCpFiles('del', e)
            await FileServices.deleteFile(e.file_name, 2)
            fetchData()
        } catch (err) {
            notify('Файл устгахад алдаа гарлаа', 'error', 3000)
        }
    }

    const onSaved = async (e) => {
        try {
            let changes = e.changes;
            const filesOnly = popupFiles.filter(item => item instanceof File);
            let files;
            let insertedId = null;

            if (changes.length === 0 && filesOnly.length === 0 && removedFiles.length === 0) {
                notify('Өөрчлөлт байхгүй байна!', 'warning', 3000);
                return;
            }

            if (changes.length > 0) {
                const change = changes[0];
                if (change.type === 'insert') {
                    let res = await CitizenFeedbackService.actionsCp('in', {
                        ...change.data,
                        type: 2,
                    });
                    insertedId = res.data?.id;
                } else if (change.type === 'update') {
                    await CitizenFeedbackService.actionsCp('up', {
                        ...change.data,
                        id: selectedData.id,
                    });
                } else if (change.type === 'remove') {
                    change.key.files && await Promise.all(change.key.files.map(async (e) => {
                        await CitizenFeedbackService.actionsCpFiles('rem', e)
                        await FileServices.deleteFile(e.file_name, 2)
                    }))
                    await CitizenFeedbackService.actionsCp('rem', { id: change.key.id });
                }
            }

            if (filesOnly.length > 0) {
                files = await Promise.all(
                    filesOnly.map((e) => fileSubmit(e, 42, 3000000))
                );
                files = files.filter(id => id !== 0 && id !== undefined);
                await Promise.all(files.map(async (e) => {
                    await CitizenFeedbackService.actionsCpFiles('in', { id: insertedId || selectedData.id, file_id: e });
                }));
            }

            notify('Амжилттай хадгалагдлаа', 'success', 3000);
            fetchData();
            setRemovedFiles([]);
            setPopupFiles([]);
        } catch (err) {
            console.error(err);
            notify('Алдаа гарлаа', 'error', 3000);
        }
    };

    return (
        <div style={{ padding: 10 }}>
            {
                data.length > 0 ?
                    <DataGrid
                        ref={gridRef}
                        showBorders
                        showColumnLines
                        showRowLines
                        dataSource={data}
                        onCellPrepared={onCellPrepared}
                        noDataText='Мэдээлэл байхгүй байна'
                        allowColumnResizing
                        onEditingStart={(e) => {
                            setSelectedData(e.data)
                            setPopupFiles(e.data.files)
                        }}
                        onSaved={onSaved}
                    >
                        <Column caption='№'
                            width={'3rem'}
                            alignment='center'
                            allowEditing={false}
                            cellRender={(data) => {
                                const adjustedIndex = data.rowIndex + 1 + data.component.pageIndex() * data.component.pageSize();
                                return <span>{adjustedIndex}</span>;
                            }} />
                        <Column caption='Нэр' dataField='name' >
                            <RequiredRule message='Саналын нэр оруулна уу.' />
                        </Column>
                        <Column caption='Эхлэх огноо' dataField='start_date' dataType='date' alignment='center' width={'8rem'} format='yyyy-MM-dd' sortOrder='asc'>
                            <RequiredRule message='Эхлэх огноо оруулна уу.' />
                        </Column>
                        <Column caption='Дуусах огноо' dataField='end_date' dataType='date' alignment='center' width={'8rem'} format='yyyy-MM-dd' >
                            <RequiredRule message='Дуусах огноо оруулна уу.' />
                            <CustomRule validationCallback={(params) => {
                                const { start_date, end_date } = params.data;
                                params.rule.message = 'Дуусах огноо эхлэх огнооноос хойш байх.';
                                return !start_date || !end_date || end_date > start_date;
                            }} />
                        </Column>
                        <Column caption='Тайлбар' dataField='description' >
                            <RequiredRule message='Тайлбар оруулна уу.' />
                        </Column>
                        <Column caption='Файл' cellRender={(e) => {
                            if (e.data && e?.data?.files && e.data.files.length > 0) {
                                return <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    {e?.data?.files?.map((e, i) => {
                                        return <a key={i} href={urlServer + '/api/uploads/documents/' + e.file_name} target='_blank' rel='noopener noreferrer'>{e.file_name?.length > 50 ? e.file_name.slice(0, 50) + '...' : e.file_name}</a>
                                    })}
                                </div>
                            }
                        }}
                            editCellRender={(e) => {
                                return <div>
                                    <FileUploader
                                        multiple
                                        uploadMode="useForm"
                                        showFileList={false}
                                        onValueChanged={(e) => {
                                            const maxSize = 3000000; // 3MB
                                            const validFiles = [];
                                            const newFiles = e.value || [];
                                            newFiles.forEach(file => {
                                                if (file.size > maxSize) {
                                                    notify(`Оруулсан файл хэмжээ ${maxSize / 1000000}MB ээс их байна`, "warning", 3000);
                                                } else {
                                                    validFiles.push(file);
                                                }
                                            });

                                            setPopupFiles(prev => [...(prev || []), ...validFiles]);
                                        }}
                                    />
                                    <div style={{ marginTop: 10 }}>
                                        {popupFiles?.map((f, i) => (
                                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: 12 }}>
                                                {f.file_id
                                                    ? <a key={i} href={urlServer + '/api/uploads/documents/' + f.file_name} target='_blank' rel='noopener noreferrer'>{f.file_name.length > 25 ? f.file_name.slice(0, 25) + '...' : f.file_name}</a>
                                                    : <a key={i} href={URL.createObjectURL(f)} target='_blank' rel='noopener noreferrer' onClick={() => {
                                                        const objectUrl = URL.createObjectURL(f);
                                                        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
                                                    }}>{f.name.length > 25 ? f.name.slice(0, 25) + '...' : f.name}</a>}

                                                <Button icon='remove' onClick={() => {
                                                    f.cpf_id && removeFiles(f)
                                                    setPopupFiles(prev => {
                                                        return prev.filter((_, idx) => idx !== i);
                                                    });
                                                }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            }}
                        />
                        <Editing
                            mode='popup'
                            allowUpdating
                            allowDeleting
                            confirmDelete
                            useIcons
                            popup={{
                                width: 900,
                                height: '60vh',
                            }}
                        >
                            <Texts confirmDeleteMessage='Энэ санал асуулга дээрх ИРГЭДИЙН САНАЛУУД давхар УСТАХЫГ анхаарна уу!' />
                        </Editing>
                    </DataGrid>
                    :
                    <EmptyData />
            }
        </div >
    )
}

export default CreatedFeedbacks