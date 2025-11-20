import TextBox from 'devextreme-react/text-box';

const checkName = (text) => {
  let name = text && text.toLowerCase().replace('| ', '').replace(' ', '-')
  let type
  switch (name) {
    case 'төлөвлөсөн':
      type = 'open'
      break;
    case 'дууссан':
      type = 'completed'
      break;
    case 'хугацаа-хэтэрсэн':
      type = 'deferred'
      break;
    case 'хийгдэж-буй':
      type = 'in-progress'
      break;
    case 'бага':
      type = 'low'
      break;
    case 'хэвийн':
      type = 'normal'
      break;
    case 'чухал':
      type = 'important'
      break;
    case 'яаралтай':
      type = 'high'
      break;
  }
  return type
}

export const StatusIndicator = ({ text }) => {
  const type = checkName(text)
  return (<div className={`item-field item-${type}`}>
    <span>{text}</span>
  </div>
  )
};

export const editFieldRender = (data) => {
  const type = checkName(data?.name)
  return (<div className='item-editor-field'>
    <TextBox className={data && `item-field item-${type}`} inputAttr={{ class: 'item-editor-input' }} readOnly text={data?.name} hoverStateEnabled={false} />
  </div>);
};
export const statusItemRender = (data) => <StatusIndicator text={data?.name} />;
export const priorityItemRender = (data) => <StatusIndicator text={`| ${data?.name}`} />;

export const priorityFieldRender = (data) => {
  const type = checkName(data?.name)
  return (<div className='item-editor-field'>
    <TextBox className={data && `item-field item-${type}`} inputAttr={{ class: 'item-editor-input' }} readOnly text={data && `| ${data?.name}`} hoverStateEnabled={false} />
  </div>);
};
const colors = ["#f94144", "#f3722c", "#f8961e", "#f9844a", "#f9c74f", "#90be6d", "#43aa8b", "#4d908e", "#577590", "#277da1"]

const getWorkerColor = (workerId) => {
  const index = workerId % colors.length;
  return colors[index];
};
export const renderWorkerItem = (worker, margin, type) => {
  const bgColor = getWorkerColor(worker.id);
   const MAX_POSITION_LENGTH = 25;

  const position =
    worker.position_name && worker.position_name.length > MAX_POSITION_LENGTH
      ? worker.position_name.slice(0, MAX_POSITION_LENGTH) + "..."
      : worker.position_name;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", margin: margin }}>
      <div style={{
        width: 28,
        height: 28,
        borderRadius: "50%",
        background: '#03a9f4',
        display: "flex",
        alignItems: "center",
        color: '#fff',
        justifyContent: "center"
      }} title={worker.name}>
        {worker.name
          .split(' ')
          .map((name) => name[2])
          .join('')}
      </div>
      {!margin && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', width: '100%' }}>
        <span>{worker.name}</span>
        <span style={{ fontSize: 14 }} title={worker.position_name}>{position}</span>
      </div>}
      {type === 'grid' && <span>{worker.name}</span>}
    </div>);
};


const getDeptColor = (id) => {
  const colors = ['#1677ff', '#13c2c2', '#52c41a', '#fa8c16', '#eb2f96'];
  return colors[id % colors.length];
};

export const renderDepartmentTag = (item, margin) => {
  const bgColor = getDeptColor(item.id);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        // background: '#f5f5f5',
        borderRadius: '16px',
        padding: '2px',
        margin,
      }}
      title={item.name}
    >
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: '50%',
          background: bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontWeight: 600,
        }}
      >
        {item.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase()}
      </div>
      {/* <span style={{ fontSize: 13 }}>{item.name}</span> */}
    </div>
  );
};
