import { Fragment, useRef, useContext } from 'react';
import { useStore } from '../store';
import { useExpandsStore } from '../store/Expands';
import { useShowToolsDispatch } from '../store/ShowTools';
import { Value } from './Value';
import { KeyNameComp } from '../section/KeyName';
import { RowComp } from '../section/Row';
import { Container } from '../Container';
import { Ancestors, CIRCULAR_TEXT } from '../utils/circular';
import { Quote, Colon } from '../symbol/';
import { useHighlight } from '../utils/useHighlight';
import { type SectionElementResult } from '../store/Section';
import { Copied } from '../comps/Copied';
import { useIdCompat } from '../comps/useIdCompat';

interface KeyValuesProps<T extends object> extends SectionElementResult<T> {
  expandKey?: string;
  level: number;
}

export const KeyValues = <T extends object>(props: KeyValuesProps<T>) => {
  const { keyName, value, expandKey = '', level, keys = [], parentValue } = props;
  const expands = useExpandsStore();
  const { objectSortKeys, indentWidth, collapsed, shouldExpandNodeInitially } = useStore();
  const defaultExpanded =
    typeof collapsed === 'boolean' ? collapsed : typeof collapsed === 'number' ? level > collapsed : false;
  const isExpanded = expands[expandKey] ?? (shouldExpandNodeInitially ? false : defaultExpanded);
  const shouldExpand =
    shouldExpandNodeInitially && shouldExpandNodeInitially(!isExpanded, { value, keys, level, keyName, parentValue });
  if (shouldExpandNodeInitially && collapsed === false) {
    if (expands[expandKey] === undefined && !shouldExpand) {
      return null;
    }
  } else {
    if (expands[expandKey] === undefined && shouldExpand) {
      return null;
    }
  }
  if (isExpanded) {
    return null;
  }
  const isMyArray = Array.isArray(value);
  // object
  let entries: [key: string | number, value: T][] = isMyArray
    ? Object.entries(value).map((m) => [Number(m[0]), m[1]])
    : Object.entries(value as T);
  if (objectSortKeys) {
    entries =
      objectSortKeys === true
        ? entries.sort(([a], [b]) => (typeof a === 'string' && typeof b === 'string' ? a.localeCompare(b) : 0))
        : entries.sort(([a, valA], [b, valB]) =>
            typeof a === 'string' && typeof b === 'string' ? objectSortKeys(a, b, valA, valB) : 0,
          );
  }

  const style = {
    borderLeft: 'var(--w-rjv-border-left-width, 1px) var(--w-rjv-line-style, solid) var(--w-rjv-line-color, #ebebeb)',
    paddingLeft: indentWidth,
    marginLeft: 6,
  };
  return (
    <div className="w-rjv-wrap" style={style}>
      {entries.map(([key, val]) => {
        return (
          <KeyValuesItem parentValue={value} keyName={key} keys={[...keys, key]} value={val} key={key} level={level} />
        );
      })}
    </div>
  );
};

KeyValues.displayName = 'JVR.KeyValues';

interface KayNameProps<T extends object> extends Omit<KeyValuesProps<T>, 'level'> {}
export const KayName = <T extends object>(props: KayNameProps<T>) => {
  const { keyName, parentValue, keys, value } = props;
  const { highlightUpdates } = useStore();
  const isNumber = typeof keyName === 'number';
  const highlightContainer = useRef<HTMLSpanElement>(null);
  useHighlight({ value, highlightUpdates, highlightContainer });
  const compProps = { keyName, value, keys, parentValue };
  return (
    <Fragment>
      <span ref={highlightContainer}>
        <Quote isNumber={isNumber} data-placement="left" {...compProps} />
        <KeyNameComp {...compProps}>{keyName}</KeyNameComp>
        <Quote isNumber={isNumber} data-placement="right" {...compProps} />
      </span>
      <Colon {...compProps} />
    </Fragment>
  );
};

KayName.displayName = 'JVR.KayName';

interface KeyValuesItemProps<T extends object> extends Omit<KeyValuesProps<T>, 'value' | 'level'> {
  /** Nested nodes are objects; leaves are primitives such as string, number, or bigint. */
  value?: unknown;
  level?: number;
}

export const KeyValuesItem = <T extends object>(props: KeyValuesItemProps<T>) => {
  const { keyName, value, parentValue, level = 0, keys = [] } = props;
  const dispatch = useShowToolsDispatch();
  const subkeyid = useIdCompat();
  const isCircular = useContext(Ancestors).includes(value);
  const isMyArray = Array.isArray(value);
  const isMySet = value instanceof Set;
  const isMyMap = value instanceof Map;
  const isDate = value instanceof Date;
  const isUrl = value instanceof URL;
  const isMyObject = value && typeof value === 'object' && !isMyArray && !isMySet && !isMyMap && !isDate && !isUrl;
  const isNested = isMyObject || isMyArray || isMySet || isMyMap;
  if (isNested && isCircular) {
    return (
      <RowComp className="w-rjv-line" value={value as T} keyName={keyName} keys={keys} parentValue={parentValue}>
        <KayName keyName={keyName} value={value as T} keys={keys} parentValue={parentValue} />
        <span className="w-rjv-circular">{CIRCULAR_TEXT}</span>
      </RowComp>
    );
  }
  if (isNested) {
    const myValue = isMySet
      ? Array.from(value as Set<any>)
      : isMyMap
        ? Object.fromEntries(value as Map<any, any>)
        : value;
    return (
      <Container
        keyName={keyName}
        value={myValue as T}
        parentValue={parentValue}
        initialValue={value as T}
        keys={keys}
        level={level + 1}
      />
    );
  }
  const reset: React.HTMLAttributes<HTMLDivElement> = {
    onMouseEnter: () => dispatch({ [subkeyid]: true }),
    onMouseLeave: () => dispatch({ [subkeyid]: false }),
  };
  return (
    <RowComp
      className="w-rjv-line"
      value={value as T}
      keyName={keyName}
      keys={keys}
      parentValue={parentValue}
      {...reset}
    >
      <KayName keyName={keyName} value={value as T} keys={keys} parentValue={parentValue} />
      <Value keyName={keyName!} value={value} keys={keys} />
      <Copied keyName={keyName} value={value as T} keys={keys} parentValue={parentValue} expandKey={subkeyid} />
    </RowComp>
  );
};

KeyValuesItem.displayName = 'JVR.KeyValuesItem';
