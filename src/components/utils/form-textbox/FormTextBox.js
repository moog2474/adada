import Validator, { RequiredRule, StringLengthRule } from 'devextreme-react/validator';
import './FormTextBox.scss';
import { TextArea } from 'devextreme-react';

export const FormTextbox = ({ value, label, isEditing = false, onValueChange, mask = '', max= 250, children }) => {
  return (
    <TextArea
      label={label}
      value={value}
      mask={mask}
      autoResizeEnabled
      labelMode='floating'
      readOnly={isEditing}
      minHeight={40}
      maxHeight={100}
      elementAttr={{ class: 'form-editor' }}
      inputAttr={{ class: 'form-editor-input' }}
      stylingMode='underlined'
      showClearButton
      onValueChange={onValueChange}
    >
      <Validator>
        <RequiredRule message={`${label} оруулна уу`}/>
        <StringLengthRule max={max} message={`Тэмдэгтийн хэмжээ ${max}-аас их байна`}/>
        {children}
      </Validator>
    </TextArea>
  );
};
