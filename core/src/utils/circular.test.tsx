import { act } from 'react';
import { fireEvent, render } from '@testing-library/react';
import JsonView from '..';

function createCircular() {
  const list: unknown[] = [];
  const map = new Map<string, unknown>();
  const value = { name: 'root', list, map } as Record<string, unknown>;
  value.self = value;
  list.push(value, list);
  map.set('map', map);
  return value;
}

it('renders a value that contains itself once', () => {
  const { container } = render(<JsonView value={createCircular()} />);
  const rows = Array.from(container.querySelectorAll('.w-rjv-circular')).map((el) => el.parentElement!.textContent);
  expect(rows).toEqual(['0:[Circular]', '1:[Circular]', '"map":[Circular]', '"self":[Circular]']);
});

it('renders every use of a value that does not contain itself', () => {
  const shared = { a: 1 };
  const { container } = render(<JsonView value={{ first: shared, second: { shared }, list: [shared, shared] }} />);
  expect(container.querySelector('.w-rjv-circular')).toBeNull();
  expect(container.textContent!.match(/"a"/g)).toHaveLength(4);
});

it('copies a value that contains itself', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  const shared = { a: 1 };
  const { container } = render(<JsonView value={{ ...createCircular(), first: shared, second: [shared, shared] }} />);
  fireEvent.mouseEnter(container.querySelector('.w-rjv-inner')!);
  await act(async () => void fireEvent.click(container.querySelector('.w-rjv-copied')!));
  const root = { name: 'root', list: ['[Circular]', '[Circular]'], map: { map: '[Circular]' }, self: '[Circular]' };
  expect(JSON.parse(writeText.mock.calls[0][0])).toEqual({
    name: 'root',
    list: [{ ...root, list: '[Circular]' }, '[Circular]'],
    map: { map: '[Circular]' },
    self: { ...root, list: ['[Circular]', '[Circular]'] },
    first: { a: 1 },
    second: [{ a: 1 }, { a: 1 }],
  });
});
