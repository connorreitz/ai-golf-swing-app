// Mock for @react-native-community/netinfo
export default {
  fetch: async () => ({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
  }),
  addEventListener: () => () => {},
};
