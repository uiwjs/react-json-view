import { type TagType } from '../store/Types';
import { type SectionElement, useSectionStore } from '../store/Section';
import { useSectionRender } from '../utils/useRender';

export const Ellipsis = <K extends TagType>(props: SectionElement<K>) => {
  const { Ellipsis: Comp = {} } = useSectionStore();
  useSectionRender(Comp, props, 'Ellipsis');
  return null;
};

Ellipsis.displayName = 'JVR.Ellipsis';

export interface EllipsisCompProps<T extends object> {
  value?: T;
  keyName: string | number;
  parentValue?: T;
  keys?: (string | number)[];
  isExpanded: boolean;
}

export const EllipsisComp = <T extends object>(props: EllipsisCompProps<T>) => {
  const { isExpanded, value, keyName, parentValue, keys } = props;
  const { Ellipsis: Comp = {} } = useSectionStore();
  const { as, render, ...reset } = Comp;
  const Elm = as || 'span';
  const child =
    render &&
    typeof render === 'function' &&
    render({ ...reset, 'data-expanded': isExpanded }, { value, keyName, parentValue, keys });
  if (child) return child;

  if (!isExpanded || (typeof value === 'object' && Object.keys(value).length == 0)) return null;
  return <Elm {...reset} />;
};

EllipsisComp.displayName = 'JVR.EllipsisComp';
