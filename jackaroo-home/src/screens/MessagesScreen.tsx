import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  IconAttach,
  IconBack,
  IconLock,
  IconMessage,
  IconSearch,
  IconSend,
  IconSmile,
  IconTicks,
} from '../components/Icons';
import { ChatBackdrop } from '../components/ChatBackdrop';
import { PressableScale } from '../components/PressableScale';
import {
  Avatar,
  C,
  Card,
  Chip,
  EmptyState,
  ScreenScroll,
  SubHeader,
} from '../components/ui';
import { FRIENDS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

const avatarFor = (id: string) => FRIENDS.find((f) => f.id === id)?.avatar;

export function MessagesScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const list = app.threads.filter((thread) => {
    if (!query) return true;
    const last = thread.messages[thread.messages.length - 1];
    return (
      thread.name.toLowerCase().includes(query) ||
      last.text.toLowerCase().includes(query)
    );
  });

  return (
    <View style={{ flex: 1 }}>
      <ChatBackdrop w={th.W} h={th.H} />
      <ScreenScroll>
      <SubHeader
        title="Messages"
        icon={<IconMessage size={21} />}
        subtitle={
          app.unreadMessages > 0
            ? `${app.unreadMessages} unread message${app.unreadMessages > 1 ? 's' : ''}`
            : 'All caught up'
        }
        onBack={app.canGoBack ? app.goBack : undefined}
        right={<Chip label="INBOX" tone="gold" />}
      />

      <View
        style={{
          height: 42 * t,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: C.border,
          backgroundColor: 'rgba(255,255,255,0.04)',
          paddingHorizontal: 12 * t,
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 12 * t,
        }}
      >
        <IconSearch size={17 * t} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search messages"
          placeholderTextColor={C.dim}
          style={{
            flex: 1,
            marginLeft: 8 * t,
            fontFamily: FF.medium,
            fontSize: 13 * t,
            color: C.text,
            padding: 0,
          }}
        />
      </View>

      {list.length === 0 ? (
        <EmptyState
          title="No messages found"
          body="Try a different name or keyword."
          icon={<IconSearch size={38} />}
        />
      ) : (
        <Card radius={18}>
          <View style={{ paddingHorizontal: 12 * t }}>
            {list.map((thread, i) => {
              const last = thread.messages[thread.messages.length - 1];
              return (
                <PressableScale
                  key={thread.id}
                  accessibilityLabel={thread.name}
                  onPress={() => {
                    app.markThreadRead(thread.id);
                    app.openChat(thread.id);
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 12 * t,
                      borderTopWidth: i === 0 ? 0 : 1,
                      borderTopColor: C.borderSoft,
                    }}
                  >
                    <View>
                      <Avatar
                        name={thread.name}
                        src={avatarFor(thread.id)}
                        size={52 * t}
                        ring={false}
                      />
                      {thread.online ? (
                        <View
                          style={{
                            position: 'absolute',
                            right: -1,
                            bottom: -1,
                            width: 13 * t,
                            height: 13 * t,
                            borderRadius: 6.5 * t,
                            backgroundColor: C.green,
                            borderWidth: 2,
                            borderColor: '#191B25',
                          }}
                        />
                      ) : null}
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 * t }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text
                          allowFontScaling={false}
                          style={{ fontFamily: FF.bold, fontSize: 15 * t, color: C.text }}
                        >
                          {thread.name}
                        </Text>
                        <Text
                          allowFontScaling={false}
                          style={{
                            flex: 1,
                            textAlign: 'right',
                            fontFamily: FF.medium,
                            fontSize: 10.8 * t,
                            color: C.dim,
                          }}
                        >
                          {last.time}
                        </Text>
                      </View>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginTop: 3 * t,
                        }}
                      >
                        <Text
                          allowFontScaling={false}
                          numberOfLines={1}
                          style={{
                            flex: 1,
                            fontFamily: thread.unread > 0 ? FF.semibold : FF.regular,
                            fontSize: 12.2 * t,
                            color: thread.unread > 0 ? '#E4E7F0' : C.sub,
                          }}
                        >
                          {last.from === 'me' ? 'You: ' : ''}
                          {last.text}
                        </Text>
                        {thread.unread > 0 ? (
                          <View
                            style={{
                              marginLeft: 8 * t,
                              minWidth: 21 * t,
                              height: 21 * t,
                              borderRadius: 10.5 * t,
                              paddingHorizontal: 6 * t,
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: C.pink,
                            }}
                          >
                            <Text
                              allowFontScaling={false}
                              style={{
                                fontFamily: FF.bold,
                                fontSize: 10.6 * t,
                                color: '#FFFFFF',
                              }}
                            >
                              {thread.unread}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        </Card>
      )}
      </ScreenScroll>
    </View>
  );
}

export function ChatScreen() {
  const th = useHomeTheme();
  const insets = useSafeAreaInsets();
  const t = th.t;
  const app = useApp();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const thread = app.threads.find((x) => x.id === app.chatId) ?? app.threads[0];

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    app.sendMessage(thread.id, text);
    setDraft('');
  };

  useEffect(() => {
    const id = setTimeout(
      () => scrollRef.current?.scrollToEnd({ animated: true }),
      90,
    );
    return () => clearTimeout(id);
  }, [thread.messages.length]);

  return (
    <KeyboardAvoidingView
      style={[styles.fill, { paddingBottom: th.nav.Hn + th.bottomInset }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ChatBackdrop w={th.W} h={th.H} />

      <View
        style={{
          paddingTop: insets.top + 10 * t,
          paddingHorizontal: th.pad,
          paddingBottom: 10 * t,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: 'rgba(13, 15, 23, 0.9)',
          borderBottomWidth: 1,
          borderBottomColor: C.borderSoft,
        }}
      >
        <PressableScale
          accessibilityLabel="Back"
          onPress={app.goBack}
          hitSlop={8}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            borderWidth: 1,
            borderColor: C.border,
            backgroundColor: 'rgba(255,255,255,0.04)',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10 * t,
          }}
        >
          <IconBack size={20} />
        </PressableScale>
        <View>
          <Avatar name={thread.name} src={avatarFor(thread.id)} size={40 * t} ring={false} />
          {thread.online ? (
            <View
              style={{
                position: 'absolute',
                right: -1,
                bottom: -1,
                width: 12 * t,
                height: 12 * t,
                borderRadius: 6 * t,
                backgroundColor: C.green,
                borderWidth: 2,
                borderColor: '#0D0F17',
              }}
            />
          ) : null}
        </View>
        <View style={{ marginLeft: 10 * t, flex: 1 }}>
          <Text
            allowFontScaling={false}
            style={{ fontFamily: FF.bold, fontSize: 16 * t, color: C.text }}
          >
            {thread.name}
          </Text>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              fontFamily: FF.medium,
              fontSize: 11 * t,
              color: thread.online ? '#7BE5BC' : C.dim,
              marginTop: 1,
            }}
          >
            {thread.online ? 'online' : 'offline'} · {thread.role}
          </Text>
        </View>
        <PressableScale
          accessibilityLabel="Search in chat"
          onPress={() => app.showToast('Chat search coming soon (demo)')}
          hitSlop={8}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            borderWidth: 1,
            borderColor: C.border,
            backgroundColor: 'rgba(255,255,255,0.04)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconSearch size={17 * t} />
        </PressableScale>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.fill}
        contentContainerStyle={{
          paddingHorizontal: th.pad,
          paddingTop: 12 * t,
          paddingBottom: 12 * t,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            alignSelf: 'center',
            backgroundColor: 'rgba(255,255,255,0.06)',
            borderWidth: 1,
            borderColor: C.borderSoft,
            paddingHorizontal: 12 * t,
            height: 24 * t,
            borderRadius: 12 * t,
            justifyContent: 'center',
            marginBottom: 10 * t,
          }}
        >
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.bold,
              fontSize: 9.8 * t,
              color: C.sub,
              letterSpacing: 0.8,
            }}
          >
            TODAY
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12 * t,
          }}
        >
          <IconLock size={11 * t} color={C.dim} />
          <Text
            allowFontScaling={false}
            style={{
              marginLeft: 5 * t,
              fontFamily: FF.medium,
              fontSize: 10.2 * t,
              color: C.dim,
            }}
          >
            Messages stay on this device · demo chat
          </Text>
        </View>

        {thread.messages.map((m) => {
          const mine = m.from === 'me';
          return (
            <View
              key={m.id}
              style={{
                flexDirection: 'row',
                justifyContent: mine ? 'flex-end' : 'flex-start',
                marginBottom: 7 * t,
              }}
            >
              <View
                style={{
                  maxWidth: '82%',
                  borderRadius: 16,
                  borderBottomRightRadius: mine ? 5 : 16,
                  borderBottomLeftRadius: mine ? 16 : 5,
                  overflow: 'hidden',
                  backgroundColor: mine ? undefined : '#1C2030',
                  borderWidth: mine ? 0 : 1,
                  borderColor: 'rgba(255,255,255,0.06)',
                  paddingLeft: 12 * t,
                  paddingRight: 10 * t,
                  paddingTop: 8 * t,
                  paddingBottom: 6 * t,
                  shadowColor: '#000000',
                  shadowOpacity: 0.25,
                  shadowRadius: 5,
                  shadowOffset: { width: 0, height: 2 },
                }}
              >
                {mine ? (
                  <LinearGradient
                    colors={['#7263EA', '#5343B8']}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.regular,
                    fontSize: 13.2 * t,
                    lineHeight: 19 * t,
                    color: mine ? '#FFFFFF' : '#EEF0F6',
                  }}
                >
                  {m.text}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-end',
                    marginTop: 2 * t,
                  }}
                >
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 9.6 * t,
                      color: mine ? 'rgba(255,255,255,0.75)' : C.dim,
                    }}
                  >
                    {m.time}
                  </Text>
                  {mine ? (
                    <View style={{ marginLeft: 3 * t }}>
                      <IconTicks size={14 * t} color="#7FE9FF" />
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: th.pad,
          paddingTop: 8 * t,
          paddingBottom: 10 * t,
          backgroundColor: 'rgba(13, 15, 23, 0.92)',
          borderTopWidth: 1,
          borderTopColor: C.borderSoft,
        }}
      >
        <View
          style={{
            flex: 1,
            height: 46 * t,
            borderRadius: 23 * t,
            backgroundColor: '#1A1D2A',
            borderWidth: 1,
            borderColor: C.border,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 8 * t,
          }}
        >
          <PressableScale
            accessibilityLabel="Emoji and stickers"
            onPress={() => app.showToast('Emoji & stickers coming soon (demo)')}
            hitSlop={6}
            style={{ padding: 4 * t }}
          >
            <IconSmile size={22 * t} />
          </PressableScale>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            placeholder="Message"
            placeholderTextColor={C.dim}
            style={{
              flex: 1,
              marginHorizontal: 6 * t,
              fontFamily: FF.medium,
              fontSize: 13.4 * t,
              color: C.text,
              paddingVertical: 8 * t,
            }}
            returnKeyType="send"
          />
          <PressableScale
            accessibilityLabel="Attach"
            onPress={() => app.showToast('Attachments coming soon (demo)')}
            hitSlop={6}
            style={{ padding: 4 * t }}
          >
            <IconAttach size={20 * t} />
          </PressableScale>
        </View>
        <PressableScale
          accessibilityLabel="Send message"
          onPress={send}
          style={{
            marginLeft: 8 * t,
            width: 46 * t,
            height: 46 * t,
            shadowColor: '#5747BE',
            shadowOpacity: 0.45,
            shadowRadius: 9,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }}
        >
          <View
            style={{
              width: 46 * t,
              height: 46 * t,
              borderRadius: 23 * t,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LinearGradient
              colors={['#7A6BF0', '#5747BE']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={{ zIndex: 2 }}>
              <IconSend size={19 * t} color="#FFFFFF" />
            </View>
          </View>
        </PressableScale>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
