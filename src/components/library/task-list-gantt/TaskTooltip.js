import moment from 'moment'
import './TaskListGantt.scss'
import { numberWithCommas, PRIORITY_ITEMS, STATUS_ITEMS, TASK_LABELS } from '../../../util'
import { BsFillLightningFill, BsFilterCircle, BsPersonCircle } from "react-icons/bs";
import { MdAccessTime, MdOutlineAnalytics } from 'react-icons/md';


export default function TaskTooltip({ id, title, progress, workers, dataSource }) {
  const data = dataSource?.find(it => it.id === id);
  if(!data) return null;

  const {
    task_start_date,
    task_end_date,
    task_status,
    task_priority,
    label_ids = [],
    completion,
    worker_ids = [],
  } = data;
  const hasChild = dataSource?.some(it => it.task_parent_id === data.id);
  const wks = workers?.filter(item => worker_ids?.includes(item.id)) || []
  const names = wks.map(worker => worker.name)
  const workerText = names.length ? `${names[0]}${names.length > 1 ? ` +${names.length - 1}` : ""}` : "-";
  const status = STATUS_ITEMS.find(it => it.id === task_status)
  const priority = PRIORITY_ITEMS.find(it => it.id === task_priority)
  const labels = TASK_LABELS.filter(it => label_ids.includes(it.id))
  const labelText = labels.length ? `${labels[0].name}${labels.length > 1 ? ` +${labels.length - 1}` : ""}` : "-";
  const diffDays = moment(task_end_date).diff(moment().format('YYYY-MM-DD'), "days");
  const remaining = diffDays > 0 ? `${diffDays} өдөр` : "Хугацаа дууссан";
  return (
    <div className='custom-tooltip'>
      <span className='title'>{title}</span>
      <div>
        <BsPersonCircle size={16} color='#bebebe' />
        <span>{workerText}</span>
      </div>
      <div>
        <span className="gray-text">Эхлэх:</span>
        <span>{task_start_date}</span>
      </div>
      <div>
        <span className="gray-text">Дуусах:</span>
        <span>
        {task_end_date}
        </span>
      </div>
      <div>
        <MdAccessTime size={14} color='#bebebe' />
        <span className="gray-text">Үлдсэн хугацаа: </span>
        <span>{remaining}</span>
      </div>
      {hasChild && <div>
        <MdOutlineAnalytics size={14} color='#bebebe' />
        <span className="gray-text">Хувийн гүйцэтгэл:</span>
        <span>{numberWithCommas(completion)}%</span>
      </div>}
      <div>
        <MdOutlineAnalytics size={14} color='#bebebe' />
        <span className="gray-text">Гүйцэтгэл:</span>
        <span>{hasChild ? progress : numberWithCommas(completion) }% {status?.name ? `(${status.name})` : ''}</span>
      </div>
      <div>
        <BsFillLightningFill size={14} color='#bebebe' />
        <span className="gray-text">Ач холбогдол:</span>
        <span>{priority?.name ?? ''}</span>
      </div>
      <div>
        <BsFilterCircle size={14} color='#bebebe' />
        <span className="gray-text">Төрөл:</span>
        <span>{labelText}</span>
      </div>
    </div>
  )
}
