import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import JsonView from '../';

it('renders a custom row from the section render callback', async () => {
  render(
    <JsonView value={{ a: 1 }}>
      <JsonView.Row
        render={(_props, { keyName }) => <div data-testid={`row-${String(keyName)}`}>{String(keyName)}</div>}
      />
    </JsonView>,
  );
  await waitFor(() => {
    expect(screen.getByTestId('row-a').textContent).toBe('a');
  });
});

it('ignores a non-function row render and falls back when as is empty', async () => {
  render(
    <JsonView value={{ a: 1 }}>
      <JsonView.Row render={'nope' as unknown as () => null} as={'' as 'div'} />
    </JsonView>,
  );
  await waitFor(() => {
    expect(screen.getByText('a')).toBeTruthy();
  });
});

it('renders the row element when render returns nothing', async () => {
  render(
    <JsonView value={{ a: 1 }}>
      <JsonView.Row render={() => null} />
    </JsonView>,
  );
  await waitFor(() => {
    expect(screen.getByText('a')).toBeTruthy();
  });
});

it.each([
  ['a plain row', undefined],
  ['a custom row', (props: object) => <div {...props} />],
])('calls the mouse handlers of %s and still shows the copy button', (_, renderRow) => {
  const onMouseEnter = jest.fn();
  const onMouseLeave = jest.fn();
  const { container } = render(
    <JsonView value={{ a: 1 }}>
      <JsonView.Row onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} render={renderRow} />
    </JsonView>,
  );
  const row = container.querySelector('.w-rjv-line')!;
  fireEvent.mouseEnter(row);
  expect(onMouseEnter).toHaveBeenCalledTimes(1);
  expect(row.querySelector('.w-rjv-copied')).toBeTruthy();

  fireEvent.mouseLeave(row);
  expect(onMouseLeave).toHaveBeenCalledTimes(1);
  expect(row.querySelector('.w-rjv-copied')).toBeNull();
});
