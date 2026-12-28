import { Moment } from 'moment';
import styled from 'styled-components';
import breakpoints from '../../../../shared/breakpoints';
import DateSelector from '../DateSelector';
import FieldSet from '../FieldSet';
import { RowOrColumn } from '../styledComponents';
import { getDateInputValue, toDate } from '../utils/dateHelpers';

const MessagePositioner = styled.div`
  position: relative;
`;

const ErrorMessage = styled.div`
  position: absolute;
  line-height: 1em;
  height: 1em;
  color: red;
  margin-top: 10px;

  @media (max-width: ${breakpoints.tiny}) {
    margin-top: 0;
  }
`;

export type DateError = string | null;

export interface DateRange {
  start: Moment;
  end: Moment;
}

interface Props {
  dateRange: DateRange;
  setDateRange: (d: DateRange) => void;
  dateError: DateError;
}

export default function DateRangeSelector({ dateRange, setDateRange, dateError }: Props) {
  const inputStyle = {
    maxWidth: '200px',
    border: dateError ? '1px solid red' : undefined,
  };

  return (
    <FieldSet
      label="Choose a date range to search in."
      info="This will limit transactions in your view to the specified date range."
    >
      <RowOrColumn>
        <DateSelector
          label="Start date:"
          id="transactions-start-date"
          value={getDateInputValue(dateRange.start)}
          inputStyle={inputStyle}
          onChange={(value) => setDateRange({ ...dateRange, start: toDate(value) })}
        />

        <DateSelector
          label="End date:"
          id="transactions-end-date"
          value={getDateInputValue(dateRange.end)}
          inputStyle={inputStyle}
          onChange={(value) => setDateRange({ ...dateRange, end: toDate(value, false) })}
        />
      </RowOrColumn>

      <MessagePositioner>
        <ErrorMessage aria-live="polite">{dateError}</ErrorMessage>
      </MessagePositioner>
    </FieldSet>
  );
}
