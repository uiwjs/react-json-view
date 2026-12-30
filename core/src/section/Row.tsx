import { type TagType } from '../store/Types';
import { type SectionElement, useSectionStore } from '../store/Section';
import { useSectionRender } from '../utils/useRender';
import { type SectionElementResult } from '../store/Section';

export const Row = <K extends TagType>(props: SectionElement<K>) => {
  const { Row: Comp = {} } = useSectionStore();
  useSectionRender(Comp, props, 'Row');
  return null;
};

Row.displayName = 'JVR.Row';

export interface RowCompProps<T extends object> extends React.HTMLAttributes<HTMLDivElement>, SectionElementResult<T> {}

export const RowComp = <T extends object>(props: React.PropsWithChildren<RowCompProps<T>>) => {
  const { children, value, parentValue, keyName, keys, ...other } = props;
  const { Row: Comp = {} } = useSectionStore();
  const { as, render, children: _, ...reset } = Comp;
  const Elm = as || 'div';
  const elmProps: React.HTMLAttributes<HTMLDivElement> = {
    ...other,
    ...reset,
    // The row uses these to show and hide the copy button
    onMouseEnter: (evn) => {
      other.onMouseEnter?.(evn);
      reset.onMouseEnter?.(evn);
    },
    onMouseLeave: (evn) => {
      other.onMouseLeave?.(evn);
      reset.onMouseLeave?.(evn);
    },
  };
  const child =
    render && typeof render === 'function' && render({ ...elmProps, children }, { value, keyName, parentValue, keys });
  if (child) return child;
  return <Elm {...elmProps}>{children}</Elm>;
};

RowComp.displayName = 'JVR.RowComp';
