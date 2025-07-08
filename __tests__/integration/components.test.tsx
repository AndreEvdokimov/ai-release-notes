/**
 * @jest-environment jsdom
 */

import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '../../test-utils';

// Mock components for integration testing
function ParentComponent() {
  const [items, setItems] = React.useState<string[]>([]);
  const [inputValue, setInputValue] = React.useState('');

  const addItem = () => {
    if (inputValue.trim()) {
      setItems((prev) => [...prev, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add item"
          data-testid="item-input"
        />
        <button onClick={addItem} data-testid="add-button">
          Add
        </button>
      </div>
      <ItemList items={items} onRemove={removeItem} />
    </div>
  );
}

function ItemList({ items, onRemove }: { items: string[]; onRemove: (index: number) => void }) {
  return (
    <ul data-testid="item-list">
      {items.map((item, index) => (
        <ItemComponent key={index} item={item} onRemove={() => onRemove(index)} />
      ))}
    </ul>
  );
}

function ItemComponent({ item, onRemove }: { item: string; onRemove: () => void }) {
  return (
    <li data-testid={`item-${item}`}>
      <span>{item}</span>
      <button onClick={onRemove} data-testid={`remove-${item}`}>
        Remove
      </button>
    </li>
  );
}

describe('Component Integration Tests', () => {
  it('should handle complete add/remove item workflow', async () => {
    const user = userEvent.setup();

    render(<ParentComponent />);

    const input = screen.getByTestId('item-input');
    const addButton = screen.getByTestId('add-button');
    const itemList = screen.getByTestId('item-list');

    // Initially empty
    expect(itemList).toBeEmptyDOMElement();

    // Add first item
    await user.type(input, 'First Item');
    await user.click(addButton);

    expect(screen.getByTestId('item-First Item')).toBeInTheDocument();
    expect(input).toHaveValue('');

    // Add second item
    await user.type(input, 'Second Item');
    await user.click(addButton);

    expect(screen.getByTestId('item-Second Item')).toBeInTheDocument();
    expect(itemList.children).toHaveLength(2);

    // Remove first item
    await user.click(screen.getByTestId('remove-First Item'));

    expect(screen.queryByTestId('item-First Item')).not.toBeInTheDocument();
    expect(screen.getByTestId('item-Second Item')).toBeInTheDocument();
    expect(itemList.children).toHaveLength(1);
  });

  it('should handle edge cases', async () => {
    const user = userEvent.setup();

    render(<ParentComponent />);

    const input = screen.getByTestId('item-input');
    const addButton = screen.getByTestId('add-button');

    // Try to add empty item
    await user.click(addButton);
    expect(screen.getByTestId('item-list')).toBeEmptyDOMElement();

    // Try to add item with only spaces
    await user.type(input, '   ');
    await user.click(addButton);
    expect(screen.getByTestId('item-list')).toBeEmptyDOMElement();

    // Add valid item with spaces around
    await user.clear(input);
    await user.type(input, '  Valid Item  ');
    await user.click(addButton);

    expect(screen.getByTestId('item-Valid Item')).toBeInTheDocument();
  });
});
