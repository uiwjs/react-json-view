import React, { forwardRef, useContext } from 'react';
import { NestedClose } from './comps/NestedClose';
import { NestedOpen } from './comps/NestedOpen';
import { KeyValues } from './comps/KeyValues';
import { useIdCompat } from './comps/useIdCompat';
import { useShowToolsDispatch } from './store/ShowTools';
import { Ancestors } from './utils/circular';

export interface ContainerProps<T extends object> extends React.HTMLAttributes<HTMLDivElement> {
  keyName?: string | number;
  keyid?: string;
  parentValue?: T;
  level?: number;
  value?: T;
  initialValue?: T;
  /** Index of the parent `keyName` */
  keys?: (string | number)[];
}
export const Container = forwardRef(<T extends object>(props: ContainerProps<T>, ref: React.Ref<HTMLDivElement>) => {
  const {
    className = '',
    children,
    parentValue,
    keyid,
    level = 1,
    value,
    initialValue,
    keys,
    keyName,
    ...elmProps
  } = props;
  const dispatch = useShowToolsDispatch();
  const ancestors = useContext(Ancestors);
  const subkeyid = useIdCompat();
  const defaultClassNames = [className, 'w-rjv-inner'].filter(Boolean).join(' ');
  const reset: React.HTMLAttributes<HTMLDivElement> = {
    onMouseEnter: (evn) => {
      elmProps.onMouseEnter?.(evn);
      dispatch({ [subkeyid]: true });
    },
    onMouseLeave: (evn) => {
      elmProps.onMouseLeave?.(evn);
      dispatch({ [subkeyid]: false });
    },
  };
  return (
    <div className={defaultClassNames} ref={ref} {...elmProps} {...reset}>
      <NestedOpen
        expandKey={subkeyid}
        value={value}
        level={level}
        keys={keys}
        parentValue={parentValue}
        keyName={keyName}
        initialValue={initialValue}
      />
      <Ancestors.Provider value={[...ancestors, initialValue ?? value]}>
        <KeyValues
          expandKey={subkeyid}
          value={value}
          level={level}
          keys={keys}
          parentValue={parentValue}
          keyName={keyName}
        />
      </Ancestors.Provider>
      <NestedClose
        expandKey={subkeyid}
        value={value}
        level={level}
        keys={keys}
        parentValue={parentValue}
        keyName={keyName}
      />
    </div>
  );
});

Container.displayName = 'JVR.Container';
