import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FF } from '../theme/fonts';
import { IconClose } from '../components/Icons';
import { PressableScale } from '../components/PressableScale';

export function SheetFrame({
  visible,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidth = 520,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  maxWidth?: number;
}) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.spring(anim, {
      toValue: 1,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [visible, anim]);

  const sheetW = Math.min(W - 20, maxWidth);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }]}
        >
          <Pressable
            accessibilityLabel="Close"
            onPress={onClose}
            style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(3,5,10,0.72)' }]}
          />
        </Animated.View>

        <Animated.View
          style={{
            width: sheetW,
            maxHeight: Math.min(H * 0.86, 780),
            marginBottom: Math.max(insets.bottom, 8) + 6,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: 'rgba(231,190,122,0.3)',
            backgroundColor: '#121622',
            overflow: 'hidden',
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }),
              },
              {
                scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }),
              },
            ],
            shadowColor: '#000000',
            shadowOpacity: 0.6,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 12 },
            elevation: 24,
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: 96,
              backgroundColor: 'rgba(231,190,122,0.055)',
            }}
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 18,
              paddingTop: 16,
              paddingBottom: 13,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(255,255,255,0.06)',
            }}
          >
            {icon ? (
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(231,190,122,0.1)',
                  borderWidth: 1,
                  borderColor: 'rgba(231,190,122,0.24)',
                  marginRight: 11,
                }}
              >
                {icon}
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  fontFamily: FF.bold,
                  fontSize: 18,
                  lineHeight: 23,
                  color: '#F3F4F8',
                  letterSpacing: 0.1,
                }}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  allowFontScaling={false}
                  numberOfLines={2}
                  style={{
                    fontFamily: FF.regular,
                    fontSize: 11.8,
                    lineHeight: 16,
                    color: '#959CB0',
                    marginTop: 2,
                  }}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <PressableScale
              accessibilityLabel="Close dialog"
              onPress={onClose}
              hitSlop={8}
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255,255,255,0.055)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.08)',
                marginLeft: 8,
              }}
            >
              <IconClose size={15} color="#DDE0EA" />
            </PressableScale>
          </View>

          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ padding: 18 }}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

export const sheetStyles = StyleSheet.create({
  primary: {
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: '#E3B968',
  },
  primaryText: {
    fontFamily: FF.bold,
    fontSize: 13.5,
    color: '#2A1C07',
    letterSpacing: 0.2,
  },
  outline: {
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.035)',
  },
});

