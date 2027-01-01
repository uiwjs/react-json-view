import userEvent from '@testing-library/user-event';
import { fireEvent, screen, render } from '@testing-library/react';
import { act } from 'react';
import JsonView from '..';

it('renders <JsonView.String /> test case', async () => {
  const user = userEvent.setup();
  const demo = {
    string: 'Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet',
  };
  const { container } = render(
    <JsonView value={demo}>
      <JsonView.String
        as="span"
        render={(props, { type, value }) => {
          expect(props.style).toHaveProperty('color', 'var(--w-rjv-type-string-color, #cb4b16)');
          if (type === 'type') {
            return <span {...props} data-testid="type" />;
          }
          return <span {...props} data-testid="value" />;
        }}
      />
    </JsonView>,
  );
  expect(container.firstElementChild).toBeInstanceOf(Element);
  const type = screen.getByTestId('type');
  expect(type.className).toBe('w-rjv-type');
  expect(type.tagName).toBe('SPAN');
  expect(type.innerHTML).toBe('string');
  const value = screen.getByTestId('value');
  expect(value.className).toBe('w-rjv-value w-rjv-value-short');
  expect(value.tagName).toBe('SPAN');
  expect(value.innerHTML).toBe('Lorem ipsum dolor sit amet. Lo...');
  await act(async () => {
    await user.click(value);
  });
  expect(value.innerHTML).toBe(demo.string);
  await act(async () => {
    await user.click(value);
  });
  expect(value.innerHTML).toBe('Lorem ipsum dolor sit amet. Lo...');
});

it('updates the ellipsis when the string changes', async () => {
  const user = userEvent.setup();
  const long = 'a'.repeat(40);
  const short = `${'a'.repeat(30)}...`;
  const { container, rerender } = render(<JsonView value={{ text: long }} />);
  const text = () => container.querySelector('.w-rjv-value')!.textContent;
  expect(text()).toBe(short);

  rerender(<JsonView value={{ text: 'short' }} />);
  expect(text()).toBe('short');

  rerender(<JsonView value={{ text: long }} />);
  expect(text()).toBe(short);

  await act(async () => {
    await user.click(container.querySelector('.w-rjv-value')!);
  });
  expect(text()).toBe(long);

  // A string that the user opened stays open while it grows.
  rerender(<JsonView value={{ text: `${long}b` }} />);
  expect(text()).toBe(`${long}b`);
});

it('calls onClick of a short and of a long string', () => {
  const onClick = jest.fn();
  const { container } = render(
    <JsonView value={{ short: 'abc', long: 'a'.repeat(40) }}>
      <JsonView.String onClick={onClick} />
    </JsonView>,
  );
  const [short, long] = Array.from(container.querySelectorAll('.w-rjv-value'));
  fireEvent.click(short);
  expect(onClick).toHaveBeenCalledTimes(1);

  fireEvent.click(long);
  expect(onClick).toHaveBeenCalledTimes(2);
  expect(long.textContent).toBe('a'.repeat(40));
});

it('keeps a selected substring expanded and still calls onClick', () => {
  const onClick = jest.fn();
  const text = 'Select part of this long string without collapsing it';
  const { container } = render(
    <JsonView value={{ text }}>
      <JsonView.String onClick={onClick} />
    </JsonView>,
  );
  const value = container.querySelector('.w-rjv-value')!;
  fireEvent.click(value);
  const selection = document.getSelection()!;
  selection.setBaseAndExtent(value.firstChild!, 7, value.firstChild!, 11);

  fireEvent.click(value);
  expect(value.textContent).toBe(text);
  expect(selection.toString()).toBe('part');
  expect(onClick).toHaveBeenCalledTimes(2);

  selection.collapseToEnd();
  fireEvent.click(value);
  expect(value.textContent).toBe(text.slice(0, 30) + '...');
});

it('allows expanding a string when text elsewhere is selected', () => {
  const text = 'Another long string that can be expanded';
  const { container } = render(<JsonView value={{ first: 'abc', second: text }} />);
  const [first, second] = Array.from(container.querySelectorAll('.w-rjv-value'));
  document.getSelection()!.selectAllChildren(first);

  fireEvent.click(second);
  expect(second.textContent).toBe(text);
});
