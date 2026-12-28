import assert from 'node:assert/strict';
import { test } from 'node:test';
import moment from 'moment';
import {
  getDateInputValue,
  getDateRangeError,
  toDate,
} from '../client/app/src/components/utils/dateHelpers';

test('partial edits keep the empty input value until the user finishes the date', () => {
  assert.equal(getDateInputValue(toDate('')), '');
  assert.equal(getDateInputValue(toDate('2024-03-15')), '2024-03-15');
});

test('an empty or invalid start or end date prevents searching', () => {
  const validDate = toDate('2024-02-29');
  for (const value of ['', '2023-02-29', '10000-01-01']) {
    assert.equal(getDateRangeError(toDate(value), validDate), 'Enter a valid start date');
    assert.equal(getDateRangeError(validDate, toDate(value, false)), 'Enter a valid end date');
  }
});

test('a search can include a single day, but not a reversed range', () => {
  const start = toDate('2024-02-29');
  assert.equal(getDateRangeError(start, toDate('2024-02-29', false)), null);
  assert.ok(getDateRangeError(start, toDate('2024-02-28', false)));
});

test('the end of today is allowed, but a manually entered future date is not', () => {
  const today = moment().startOf('day');
  assert.equal(getDateRangeError(today, today.clone().endOf('day')), null);
  assert.ok(getDateRangeError(today, today.clone().add(1, 'day')));
});
