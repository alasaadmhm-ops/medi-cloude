import moment from 'moment-timezone';

moment.tz.setDefault('UTC');
moment.tz.zone('UTC');
moment.locale('en');

export default moment;
