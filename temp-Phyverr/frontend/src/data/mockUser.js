const sharedDemoUser = {
  id: 'demo-user-01',
  firstName: 'Ayush',
  lastName: 'Thakare',
  email: 'ayush@example.com',
  avatarUrl: '',
  unreadNotifications: 2,
};

export const mockClient = { ...sharedDemoUser, providerStatus: 'CLIENT' };
export const mockProvider = { ...sharedDemoUser, providerStatus: 'ACTIVE' };
export const mockProviderPending = { ...sharedDemoUser, providerStatus: 'PENDING' };
export const mockUser = mockProvider;
