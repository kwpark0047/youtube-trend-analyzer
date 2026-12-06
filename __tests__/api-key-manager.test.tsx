import { fireEvent, render, screen } from '@testing-library/react';
import SettingsModal from '@/components/SettingsModal';

const mockUpdateSettings = jest.fn();

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'signed-in-user' },
    settings: null,
    updateSettings: mockUpdateSettings,
  }),
}));

afterEach(() => {
  localStorage.clear();
  mockUpdateSettings.mockReset();
});

it('activates the new key only after personal settings are saved', async () => {
  const onApiKeyChange = jest.fn();
  mockUpdateSettings.mockResolvedValue({ error: null });
  render(<SettingsModal onClose={jest.fn()} onApiKeyChange={onApiKeyChange} />);

  fireEvent.change(screen.getByLabelText('YouTube Data API 키'), { target: { value: 'test-youtube-key' } });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  expect(localStorage.getItem('yt_api_key')).toBeNull();
  expect(await screen.findByRole('button', { name: /저장됨/ })).toBeEnabled();
  expect(mockUpdateSettings).toHaveBeenCalledTimes(1);
  expect(mockUpdateSettings).toHaveBeenCalledWith({
    youtube_api_key: 'test-youtube-key',
    default_region: 'KR',
    fetch_count: 100,
  });
  expect(onApiKeyChange).toHaveBeenCalledWith('test-youtube-key');
  expect(localStorage.getItem('yt_api_key')).toBe('test-youtube-key');
});

it('keeps the previous browser key if account settings cannot be saved', async () => {
  const onApiKeyChange = jest.fn();
  mockUpdateSettings.mockRejectedValue(new Error('Network unavailable'));
  localStorage.setItem('yt_api_key', 'previous-key');
  render(<SettingsModal onClose={jest.fn()} onApiKeyChange={onApiKeyChange} />);

  fireEvent.change(screen.getByLabelText('YouTube Data API 키'), { target: { value: 'test-youtube-key' } });
  fireEvent.click(screen.getByRole('button', { name: '저장' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('개인설정을 저장하지 못했습니다');
  expect(onApiKeyChange).not.toHaveBeenCalled();
  expect(localStorage.getItem('yt_api_key')).toBe('previous-key');
});
