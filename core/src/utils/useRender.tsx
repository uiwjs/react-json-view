import { useEffect, useRef } from 'react';
import { useSymbolsDispatch, type SymbolsElement } from '../store/Symbols';
import { useTypesDispatch, type TagType, type TypesElement } from '../store/Types';
import { useSectionDispatch, type SectionElement } from '../store/Section';

export function useSymbolsRender<K extends TagType>(
  currentProps: SymbolsElement<TagType>,
  props: SymbolsElement<K>,
  key: string,
) {
  const dispatch = useSymbolsDispatch();
  // `currentProps` comes from the store and includes the last `props`, so merge into what was there first.
  const { current: defaultProps } = useRef(currentProps);
  const cls = [defaultProps.className, props.className].filter(Boolean).join(' ');
  const reset = {
    ...defaultProps,
    ...props,
    className: cls,
    style: {
      ...defaultProps.style,
      ...props.style,
    },
    children: props.children || defaultProps.children,
  };
  useEffect(() => dispatch({ [key]: reset }), [props]);
  useEffect(() => () => dispatch({ [key]: defaultProps }), []);
}

export function useTypesRender<K extends TagType>(
  currentProps: TypesElement<TagType>,
  props: TypesElement<K>,
  key: string,
) {
  const dispatch = useTypesDispatch();
  const { current: defaultProps } = useRef(currentProps);
  const cls = [defaultProps.className, props.className].filter(Boolean).join(' ');
  const reset = {
    ...defaultProps,
    ...props,
    className: cls,
    style: {
      ...defaultProps.style,
      ...props.style,
    },
    children: props.children || defaultProps.children,
  };
  useEffect(() => dispatch({ [key]: reset }), [props]);
  useEffect(() => () => dispatch({ [key]: defaultProps }), []);
}

export function useSectionRender<K extends TagType>(
  currentProps: SectionElement<TagType>,
  props: SectionElement<K>,
  key: string,
) {
  const dispatch = useSectionDispatch();
  const { current: defaultProps } = useRef(currentProps);
  const cls = [defaultProps.className, props.className].filter(Boolean).join(' ');
  const reset = {
    ...defaultProps,
    ...props,
    className: cls,
    style: {
      ...defaultProps.style,
      ...props.style,
    },
    children: props.children || defaultProps.children,
  };
  useEffect(() => dispatch({ [key]: reset }), [props]);
  useEffect(() => () => dispatch({ [key]: defaultProps }), []);
}
