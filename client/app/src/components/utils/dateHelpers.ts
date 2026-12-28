import moment, { Moment } from 'moment';
import { Transaction } from '../../types';

const DATE_STRING_FORMAT = 'YYYY-MM-DD';

export const convertDateToString = (date: Moment) => moment(date).format(DATE_STRING_FORMAT);

// Match the native input's empty value during partial edits so React preserves the other fields.
export const getDateInputValue = (date: Moment) =>
  date.isValid() ? convertDateToString(date) : '';

export const getDateRangeError = (start: Moment, end: Moment) => {
  if (!start.isValid()) return 'Enter a valid start date';
  if (!end.isValid()) return 'Enter a valid end date';
  if (end < start) return 'End date must be after start date';
  if (end.isAfter(moment(), 'day')) return 'Dates cannot be in the future';
  return null;
};

export const toDate = (value: string | number, isStartOfDay = true) => {
  const date = moment(value, DATE_STRING_FORMAT, true);
  return isStartOfDay ? date : date.endOf('day');
};

export const isTransactionBeforeDate = (transaction: Transaction, endDate: Moment) =>
  toDate(transaction.date).diff(endDate) < 0;

export const getFirstDateOfLastMonth = () => moment().subtract(1, 'month').startOf('month');

export const getLastDateOfLastMonth = () => moment().subtract(1, 'month').endOf('month');

export const stringToReadableDate = (date: string) => moment(date).format('MMM DD, YYYY');
