import userEvent from '@testing-library/user-event';
import { screen, render } from '@testing-library/react';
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
