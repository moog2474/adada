import React from 'react';

import DateBox from 'devextreme-react/date-box';
import Validator, { RequiredRule } from 'devextreme-react/validator';

export const FormDateBox = ({ value, readOnly =false, name, label, onValueChange, allowedDate = {} }) => {
    const dateBoxProps = {
    value,
    readOnly,
    name,
    label,
    labelMode:'floating',
    inputAttr: { class: 'form-editor-input' },
    stylingMode: 'underlined',
    placeholder: 'yyyy-MM-dd',
    displayFormat: 'yyyy-MM-dd',
    onValueChange,
    min: allowedDate.min,
    max: allowedDate.max
  };

  return (
    <DateBox {...dateBoxProps} key={`${allowedDate.min}-${allowedDate.max}`}>
      <Validator>
        <RequiredRule message={`${label} сонгоно уу`} />
      </Validator>
    </DateBox>
  );
};
