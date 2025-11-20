import List from 'devextreme-react/list';
import { CardMenu } from '../card-menu/CardMenu';

import './CardActivities.scss';
import { withLoadPanel } from '../../../util/media-query';
import moment from 'moment';

const activityMenuItems = [
  { text: 'Дэлгэрэнгүй' }
];

const listItemRender = (item) => {
  return (
    <div className='activity'>
      <div className='name'>{item.name}</div>
      <div className='date by'>
        <span>{moment(item.date).format('YYYY-MM-DD HH:mm')}</span>
        <span>{item.manager}</span>
      </div>
      <CardMenu items={activityMenuItems} />
    </div>
  );
};

const ActivitiesList = ({ activities }) => {
  return (
    <List className='activities-list' dataSource={activities} scrollingEnabled={false} itemRender={listItemRender} />
  );
};

const ActivitiesWithLoadPanel = withLoadPanel(ActivitiesList);

export const CardActivities = ({ activities, isLoading }) => {
     const classes = `card-activities${!activities ? ' load' : ''}`;
    return(
  <div className={classes}>
    <ActivitiesWithLoadPanel
      activities={activities}
      hasData={!!activities}
      loading={isLoading}
      panelProps={{
        container: '.card-activities',
        position: { of: '.card-activities' }
      }}
    />
  </div>
)}
