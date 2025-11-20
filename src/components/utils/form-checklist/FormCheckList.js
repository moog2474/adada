import React, { useRef } from "react";
import { CheckBox } from "devextreme-react/check-box";
import { TextBox } from "devextreme-react/text-box";
import "./FormCheckList.scss";
import { Button } from "devextreme-react";
import { Progress } from "antd";

export const FormCheckList = ({ checklist = [], onChange, readOnly = false, val }) => {

  const inputRefs = useRef([]);

  const calculateCompletion = (list) => {
    const completedCount = list.filter(c => c.is_completed).length;
    return list.length ? ((completedCount / list.length) * 100) : 0;
  };

  const handleEnter = (index, value) => {
    if (!value.trim() || readOnly) return;

    const updated = [...checklist];
    updated.splice(index + 1, 0, { item_text: "", is_completed: false });
    const completion = calculateCompletion(updated)
    onChange(updated, completion);
    setTimeout(() => inputRefs.current[index + 1]?.focus(), 50);
  };

  const handleAddNew = (value, textBox) => {
    if (!value.trim() || readOnly) return;

    const updated = [...checklist, { item_text: value, is_completed: false }];
    const completion = calculateCompletion(updated);
    onChange(updated, completion);
    textBox.option("value", "");
    setTimeout(() => textBox.focus(), 50);
  };

  const handleDelete = (index) => {
    if (readOnly) return;
    const updated = checklist.filter((_, i) => i !== index);
    const completion = calculateCompletion(updated);
    onChange(updated, completion);
    setTimeout(() => inputRefs.current[Math.max(index - 1, 0)]?.focus(), 50);
  };

  const handleDeleteEmpty = (index) => {
    if (readOnly || checklist.length === 0) return;
    if (checklist[index].item_text.trim() !== "") return;
    handleDelete(index);
  };

  const handleValueChange = (index, isCompleted) => {
    if (readOnly) return;
    const updated = [...checklist];
    updated[index].is_completed = isCompleted;
    const completion = calculateCompletion(updated);
    onChange(updated, completion);
  };
  return (
    <div className="form-checklist">
      <div className="form-checklist-title">
        <div className="item">
          <span>Жагсаалт</span>
          <span>{checklist?.filter(o => o.is_completed).length}/{checklist?.length}</span>
        </div>
        <Progress
          percent={val}
          format={(percent)=> percent.toFixed(2) + '%'}
          percentPosition={{ align: 'end', type: 'outer' }}
          size={['100%', 10]}
        />
      </div>

      {checklist.map((item, index) => (
        <div key={index} className="form-checklist-item">
          <CheckBox
            className="custom-checkbox"
            value={item.is_completed}
            disabled={readOnly}
            onValueChanged={(e) => handleValueChange(index, e.value)}
          />
          <TextBox
            value={item.item_text}
            maxLength={10}
            stylingMode="underlined"
            readOnly={readOnly}
            onValueChange={(val) => {
              if (readOnly) return;
              const updated = [...checklist];
              updated[index].item_text = val;
              const completion = calculateCompletion(updated);
              onChange(updated, completion);
            }}
            onEnterKey={(e) => {
              handleEnter(index, e.component.option("value"))
            }}
            onKeyDown={(e) => {
              if (e.event.key === "Backspace" && !e.component.option("value"))
                handleDeleteEmpty(index);
            }}
            onInitialized={(e) => (inputRefs.current[index] = e.component)}
          />
          {!readOnly && (
            <Button
              icon="trash"
              hint="Устгах"
              stylingMode="text"
              onClick={() => handleDelete(index)}
              className="delete-btn"
            />
          )}
        </div>
      ))}

      {!readOnly && (
        <div className="form-checklist-item add-item">
          <CheckBox disabled />
          <TextBox
            placeholder="нэмэх"
            stylingMode="underlined"
            onEnterKey={(e) =>
              handleAddNew(e.component.option("value"), e.component)
            }
          />
        </div>
      )}
    </div>
  );
};
