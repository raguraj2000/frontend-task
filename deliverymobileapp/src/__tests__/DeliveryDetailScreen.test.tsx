import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  act,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import DeliveryDetailScreen from '@/app/(delivery)/delivery/[id]';
import { deliveryCache } from '@/lib/deliveryCache';
import { navigate } from '@/lib/navigation';
import { notice } from '@/lib/notice';
import { deliveriesApi } from '@/services/deliveriesApi';
import { useChangesStore } from '@/store/changesStore';
import { Delivery } from '@/types';

// The screen is opened as /delivery/<mockId>
let mockId = '1001';
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: mockId }),
}));
jest.mock('@/lib/navigation', () => ({ navigate: { back: jest.fn() } }));
jest.mock('@/services/deliveriesApi');
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
}));

const delivery: Delivery = {
  id: '1001',
  orderNumber: 'DO-1001',
  customer: 'Kurinji Demo Stores',
  address: 'Plot 12, Demo Street, Adyar',
  pinCode: '600020',
  quantity: 24,
  status: 'In transit',
  scheduledDate: '2026-11-29',
  remarks: null,
  location: null,
  photoUrl: null,
};

const addChange = jest.fn(async (_change: unknown) => {});
const showNotice = jest.fn();
notice.subscribe(showNotice);

describe('Update delivery screen (/delivery/[id])', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockId = '1001';
    deliveryCache.save([delivery]);
    useChangesStore.setState({ addChange, changes: [] });
    jest.mocked(useNetInfo).mockReturnValue({ isConnected: true } as any);

    // Location allowed and GPS fix found
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({ granted: true } as any);
    jest.mocked(Location.hasServicesEnabledAsync).mockResolvedValue(true);
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: { latitude: 13.0067, longitude: 80.2576, accuracy: 8 },
      timestamp: Date.parse('2026-11-29T04:11:00Z'),
    } as any);
  });

  it('shows the delivery with its current status selected', async () => {
    await render(<DeliveryDetailScreen />);

    expect(screen.getByText('DO-1001')).toBeOnTheScreen();
    expect(screen.getByText('Kurinji Demo Stores')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'In transit' })).toBeChecked();
    expect(await screen.findByText('Location captured')).toBeOnTheScreen();
  });

  it('starts from a change saved on the phone, not the old status', async () => {
    // Delivered was saved offline and is not on the server yet
    useChangesStore.setState({
      changes: [
        {
          changeId: '1001-1',
          deliveryId: '1001',
          orderNumber: 'DO-1001',
          customer: 'Kurinji Demo Stores',
          fromStatus: 'In transit',
          status: 'Delivered',
          remarks: 'Left at gate',
          photoUri: 'file:///documents/1001-1.jpg',
          location: null,
          state: 'waiting',
          error: null,
          createdAt: new Date().toISOString(),
          sentAt: null,
        },
      ],
    });
    await render(<DeliveryDetailScreen />);

    expect(screen.getByRole('radio', { name: 'Delivered' })).toBeChecked();
    expect(screen.getByDisplayValue('Left at gate')).toBeOnTheScreen();
    expect(await screen.findByText('Location captured')).toBeOnTheScreen();
  });

  it('does not save Delivered without a photo', async () => {
    const user = userEvent.setup();
    await render(<DeliveryDetailScreen />);

    await user.press(screen.getByRole('radio', { name: 'Delivered' }));
    await user.press(screen.getByRole('button', { name: 'Save update' }));

    expect(
      screen.getByText(
        'Add a photo of the delivery note to mark this as Delivered.',
      ),
    ).toBeOnTheScreen();
    expect(addChange).not.toHaveBeenCalled();
  });

  it('saves status, remarks, photo and location as one change', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///cache/note.jpg' }],
    } as any);
    const user = userEvent.setup();
    await render(<DeliveryDetailScreen />);
    await screen.findByText('Location captured');

    await user.press(screen.getByRole('radio', { name: 'Delivered' }));
    await user.press(
      screen.getByRole('button', { name: 'Choose from gallery' }),
    );
    await user.type(
      screen.getByPlaceholderText('Add a short note'),
      'Left at gate',
    );
    await user.press(screen.getByRole('button', { name: 'Save update' }));

    expect(addChange).toHaveBeenCalledWith(
      expect.objectContaining({
        deliveryId: '1001',
        fromStatus: 'In transit',
        status: 'Delivered',
        remarks: 'Left at gate',
        photoUri: 'file:///cache/note.jpg',
        location: expect.objectContaining({ latitude: 13.0067, accuracy: 8 }),
      }),
    );
    expect(showNotice).toHaveBeenCalledWith('Update saved.');
    expect(navigate.back).toHaveBeenCalled();
  });

  it('still saves when location permission is off', async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({ granted: false } as any);
    const user = userEvent.setup();
    await render(<DeliveryDetailScreen />);

    expect(
      await screen.findByText('Location permission is off'),
    ).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Save update' }));

    expect(addChange).toHaveBeenCalledWith(
      expect.objectContaining({ location: null }),
    );
    expect(showNotice).toHaveBeenCalledWith('Update saved without location.');
  });

  it('saves only ONE change when Save is tapped twice quickly', async () => {
    await render(<DeliveryDetailScreen />);
    await screen.findByText('Location captured');
    const save = screen.getByRole('button', { name: 'Save update' });

    // two taps in the same moment, before the screen re-renders
    await act(async () => {
      save.props.onClick();
      save.props.onClick();
    });

    expect(addChange).toHaveBeenCalledTimes(1);
  });

  it('saves on the phone when offline', async () => {
    jest.mocked(useNetInfo).mockReturnValue({ isConnected: false } as any);
    const user = userEvent.setup();
    await render(<DeliveryDetailScreen />);
    await screen.findByText('Location captured');

    await user.press(screen.getByRole('button', { name: 'Save update' }));

    expect(addChange).toHaveBeenCalled();
    expect(showNotice).toHaveBeenCalledWith(
      'Saved on this phone. It will send when you are online.',
    );
  });

  it('loads the delivery from the API when the list did not have it', async () => {
    mockId = '2002';
    jest
      .mocked(deliveriesApi.getDelivery)
      .mockResolvedValue({ ...delivery, id: '2002', orderNumber: 'DO-2002' });

    await render(<DeliveryDetailScreen />);

    expect(await screen.findByText('DO-2002')).toBeOnTheScreen();
    expect(deliveriesApi.getDelivery).toHaveBeenCalledWith('2002');
  });

  it('shows a message when the delivery cannot be loaded', async () => {
    mockId = '3003';
    jest
      .mocked(deliveriesApi.getDelivery)
      .mockRejectedValue(new Error('Network Error'));

    await render(<DeliveryDetailScreen />);

    expect(
      await screen.findByText('Check your connection and try again.'),
    ).toBeOnTheScreen();
  });
});
