/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.useFakeTimers();

test('renders correctly', async () => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  // Let the splash screen and mock requests finish, then clean up.
  await ReactTestRenderer.act(async () => {
    jest.runOnlyPendingTimers();
  });
  await ReactTestRenderer.act(async () => {
    tree?.unmount();
  });
});
