import { fireEvent, screen, render, waitFor } from '@testing-library/react';
import JsonView from '..';

import { TriangleSolidArrow } from '@uiw/react-json-view/triangle-solid-arrow';

it('renders <JsonView.Arrow /> test case', async () => {
  const demo = {
    value: '123',
  };
  const { container } = render(
    <JsonView value={demo}>
      <JsonView.Arrow>
        <TriangleSolidArrow data-testid="arrow" />
      </JsonView.Arrow>
    </JsonView>,
  );
  expect(container.firstElementChild).toBeInstanceOf(Element);
  await waitFor(() => {
    const arrow = screen.getByTestId('arrow') as unknown as SVGSVGElement;
    expect(arrow.tagName).toBe('svg');
  });
});

it('renders <JsonView.Arrow /> test case', async () => {
  const demo = {
    value: '123',
  };
  const { container } = render(
    <JsonView value={demo}>
      <JsonView.Arrow
        render={() => {
          return <span data-testid="arrow">x</span>;
        }}
      />
    </JsonView>,
  );
  expect(container.firstElementChild).toBeInstanceOf(Element);
  await waitFor(() => {
    const arrow = screen.getByTestId('arrow');
    expect(arrow.tagName).toBe('SPAN');
    expect(arrow.innerHTML).toBe('x');
  });
});

it.each([
  ['collapsed', { collapsed: true }],
  ['a collapsed depth', { collapsed: 0 }],
  ['shouldExpandNodeInitially', { shouldExpandNodeInitially: () => false }],
])('passes data-expanded to render for a node collapsed by %s', async (_, props) => {
  render(
    <JsonView value={{ a: 1 }} {...props}>
      <JsonView.Arrow
        render={(arrowProps) => (
          <span data-testid="arrow">{String((arrowProps as Record<string, unknown>)['data-expanded'])}</span>
        )}
      />
    </JsonView>,
  );
  // Like in `JsonView.Ellipsis`, `data-expanded` is `true` while the node is collapsed.
  const arrow = await screen.findByTestId('arrow');
  expect(arrow.textContent).toBe('true');
  fireEvent.click(arrow);
  expect(screen.getByTestId('arrow').textContent).toBe('false');
  fireEvent.click(screen.getByTestId('arrow'));
  expect(screen.getByTestId('arrow').textContent).toBe('true');
});
