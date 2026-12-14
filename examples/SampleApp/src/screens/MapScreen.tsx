import { useCallback, useMemo, useRef } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import type { MapMarker } from 'react-native-maps';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { SharedLocationResponse, SharedLocationResponseData, StreamChat } from 'stream-chat';
import { convertTimestampToDate, nowNs } from 'stream-chat';
import { useChatContext, useHandleLiveLocationEvents, useTheme } from 'stream-chat-react-native';

import { useStreamChatContext } from '../context/StreamChatContext';
import { useLegacyColors } from '../theme/useLegacyColors';
import type { StackNavigatorParamList } from '../types';

export type MapScreenNavigationProp = NativeStackNavigationProp<
  StackNavigatorParamList,
  'MapScreen'
>;
export type MapScreenRouteProp = RouteProp<StackNavigatorParamList, 'MapScreen'>;
export type MapScreenProps = {
  navigation: MapScreenNavigationProp;
  route: MapScreenRouteProp;
};

export type SharedLiveLocationParamsStringType = SharedLocationResponse & {
  latitude: string;
  longitude: string;
};

const MapScreenFooter = ({
  client,
  shared_location,
  locationResponse,
  isLiveLocationStopped,
}: {
  client: StreamChat;
  shared_location: SharedLocationResponseData;
  locationResponse?: SharedLocationResponse;
  isLiveLocationStopped: boolean | null;
}) => {
  const { channel } = useStreamChatContext();
  const { end_at, user_id } = shared_location;
  useTheme();
  const { accent_blue, accent_red, grey } = useLegacyColors();
  // `end_at` is a unix-**nanosecond** wire timestamp: `new Date(ns)` is out of range, so the
  // comparison is done in the wire unit and only the displayed value becomes a `Date`.
  const liveLocationActive = !isLiveLocationStopped && end_at != null && end_at > nowNs();
  const formattedEndedAt = convertTimestampToDate(end_at)?.toLocaleString() ?? '';

  const stopSharingLiveLocation = useCallback(async () => {
    if (!locationResponse) {
      return;
    }
    // The request shape, not the response: `stopLiveLocationSharing` stamps `end_at` itself, and
    // the response's `end_at` is a wire number the request field cannot take.
    await channel?.stopLiveLocationSharing({ message_id: locationResponse.message_id });
  }, [channel, locationResponse]);

  if (end_at == null) {
    return null;
  }

  const isCurrentUser = user_id === client.user?.id;
  if (!isCurrentUser) {
    return (
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: liveLocationActive ? accent_blue : accent_red }]}>
          {liveLocationActive ? 'Live Location' : 'Live Location ended'}
        </Text>
        <Text style={[styles.footerDescription, { color: grey }]}>
          {liveLocationActive
            ? `Live until: ${formattedEndedAt}`
            : `Location last updated at: ${formattedEndedAt}`}
        </Text>
      </View>
    );
  }

  if (liveLocationActive) {
    return (
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.footerButton, { opacity: pressed ? 0.5 : 1 }]}
          onPress={stopSharingLiveLocation}
          hitSlop={10}
        >
          <Text style={[styles.footerText, { color: accent_red }]}>Stop Sharing</Text>
        </Pressable>

        <Text style={[styles.footerDescription, { color: grey }]}>
          Live until: {formattedEndedAt}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.footer}>
      <Text style={[styles.footerText, { color: accent_red }]}>Live Location ended</Text>
      <Text style={[styles.footerDescription, { color: grey }]}>
        Location last updated at: {formattedEndedAt}
      </Text>
    </View>
  );
};

export const MapScreen = ({ route }: MapScreenProps) => {
  const { client } = useChatContext();
  const shared_location = route.params;
  const { channel } = useStreamChatContext();
  const mapRef = useRef<MapView | null>(null);
  const markerRef = useRef<MapMarker | null>(null);
  useTheme();
  const { accent_blue } = useLegacyColors();

  const { width, height } = useWindowDimensions();
  const aspect_ratio = width / height;

  const onLocationUpdate = useCallback(
    (location: SharedLocationResponse) => {
      const newPosition = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1 * aspect_ratio,
      };
      // Animate the map to the new position
      if (mapRef.current?.animateToRegion) {
        mapRef.current.animateToRegion(newPosition, 500);
      }
      // This is android only
      if (Platform.OS === 'android' && markerRef.current?.animateMarkerToCoordinate) {
        markerRef.current.animateMarkerToCoordinate(newPosition, 500);
      }
    },
    [aspect_ratio],
  );

  const { isLiveLocationStopped, locationResponse } = useHandleLiveLocationEvents({
    // `channel` is guaranteed to be set in context before navigating to this
    // screen (the map is opened from a message's shared location), and the hook
    // dereferences it directly, so a non-null assertion matches the runtime
    // contract here.
    channel: channel!,
    messageId: shared_location.message_id,
    onLocationUpdate,
  });

  const initialRegion = useMemo(() => {
    const latitudeDelta = 0.1;
    const longitudeDelta = latitudeDelta * aspect_ratio;

    return {
      latitude: shared_location.latitude,
      longitude: shared_location.longitude,
      latitudeDelta,
      longitudeDelta,
    };
  }, [aspect_ratio, shared_location.latitude, shared_location.longitude]);

  const region = useMemo(() => {
    const latitudeDelta = 0.1;
    const longitudeDelta = latitudeDelta * aspect_ratio;
    return {
      latitude: locationResponse?.latitude ?? 0,
      longitude: locationResponse?.longitude ?? 0,
      latitudeDelta,
      longitudeDelta,
    };
  }, [aspect_ratio, locationResponse]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <MapView
        cameraZoomRange={{ maxCenterCoordinateDistance: 3000 }}
        initialRegion={initialRegion}
        ref={mapRef}
        style={styles.mapView}
      >
        {shared_location.end_at != null ? (
          <Marker
            coordinate={
              locationResponse
                ? { latitude: region.latitude, longitude: region.longitude }
                : { latitude: initialRegion.latitude, longitude: initialRegion.longitude }
            }
            ref={markerRef}
          >
            <View style={styles.markerWrapper}>
              <Image
                style={[styles.markerImage, { borderColor: accent_blue }]}
                source={{ uri: client.user?.image }}
              />
            </View>
          </Marker>
        ) : (
          <Marker coordinate={initialRegion} ref={markerRef} pinColor={accent_blue as string} />
        )}
      </MapView>
      <MapScreenFooter
        client={client}
        shared_location={shared_location}
        locationResponse={locationResponse}
        isLiveLocationStopped={isLiveLocationStopped}
      />
    </SafeAreaView>
  );
};

const IMAGE_SIZE = 35;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapView: {
    width: 'auto',
    flex: 3,
  },
  markerWrapper: {
    overflow: 'hidden', // REQUIRED for rounded corners to show on Android
  },
  markerImage: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: IMAGE_SIZE / 2,
    resizeMode: 'cover', // or 'contain' if image is cropped
    borderWidth: 2,
  },
  footer: {
    marginVertical: 8,
  },
  footerButton: {
    padding: 4,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 14,
  },
  footerDescription: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
});
