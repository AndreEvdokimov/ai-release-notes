import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../test-utils';

// Simple test component
function TestButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} data-testid="test-button">
      Click me
    </button>
  );
}

function TestInput() {
  const [value, setValue] = React.useState('');

  return (
    <div>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter text"
        data-testid="test-input"
      />
      <p data-testid="output">Value: {value}</p>
    </div>
  );
}

describe('React Component Tests', () => {
  it('should render button and handle clicks', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(<TestButton onClick={handleClick} />);

    const button = screen.getByTestId('test-button');
    expect(button).toBeInTheDocument();

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should handle input changes', async () => {
    const user = userEvent.setup();

    render(<TestInput />);

    const input = screen.getByTestId('test-input');
    const output = screen.getByTestId('output');

    expect(input).toBeInTheDocument();
    expect(output).toHaveTextContent('Value:');

    await user.type(input, 'Hello Jest!');
    expect(output).toHaveTextContent('Value: Hello Jest!');
  });
});
