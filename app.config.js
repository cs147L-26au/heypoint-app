export default ({ config }) => ({
    ...config,
    plugins: [
        ...(config.plugins ?? []),
        ['react-native-maps', {
            iosGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
            androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
        }],
        ['expo-location', {
            locationWhenInUsePermission:
                'HeyPoint uses your location to show nearby HeyPoints and let you collect them within 30 m.',
        }],

    ],
});