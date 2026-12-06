import { fireEvent, render, screen } from '@testing-library/react';
import ApiKeyManager from '@/components/ApiKeyManager';

afterEach(() => localStorage.clear());

it('updates the browser only after saving the key to the signed-in account', async () => {
  const onApiKeyChange = jest.fn();
  const saveToAccount = jest.fn().mockResolvedValue({ error: null });
  render(<ApiKeyManager savedKey="" onApiKeyChange={onApiKeyChange} saveToAccount={saveToAccount} />);

  fireEvent.change(screen.getByPlaceholderText(/YouTube Data API/), { target: { value: 'test-youtube-key' } });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));
  expect(localStorage.getItem('yt_api_key')).toBeNull();
  expect(await screen.findByText('저장')).toBeEnabled();
  expect(saveToAccount).toHaveBeenCalledTimes(1);
  expect(onApiKeyChange).toHaveBeenCalledWith('test-youtube-key');
  expect(localStorage.getItem('yt_api_key')).toBe('test-youtube-key');
});

it('shows an account save failure without activating the new key', async () => {
  const onApiKeyChange = jest.fn();
  const saveToAccount = jest.fn().mockResolvedValue({ error: 'Database unavailable' });
  render(<ApiKeyManager savedKey="" onApiKeyChange={onApiKeyChange} saveToAccount={saveToAccount} />);

  fireEvent.change(screen.getByPlaceholderText(/YouTube Data API/), { target: { value: 'test-youtube-key' } });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Supabase에 API 키를 저장하지 못했습니다');
  expect(onApiKeyChange).not.toHaveBeenCalled();
  expect(localStorage.getItem('yt_api_key')).toBeNull();
});
