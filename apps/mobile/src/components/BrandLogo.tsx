import { Image, View } from 'react-native';

export function BrandLogo({ size = 96 }: { size?: number }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="CheckInCrew logo"
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Image
        source={require('../../assets/checkincrew-logo.png')}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />
    </View>
  );
}
