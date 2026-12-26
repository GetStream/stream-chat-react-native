# Change Log

## [10.7.1](https://github.com/GetStream/stream-chat-react-native/compare/v10.7.0...v10.7.1) (2026-12-26)

## [10.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.6.0...v10.7.0) (2026-12-25)

### Bug Fixes

* check the edit and delete windows again when the action is sent ([#4101](https://github.com/GetStream/stream-chat-react-native/issues/4101)) ([7d0a2e0](https://github.com/GetStream/stream-chat-react-native/commit/7d0a2e0eaada98b2bb2243919a51795d2904bf64)), closes [#4057](https://github.com/GetStream/stream-chat-react-native/issues/4057) [GetStream/stream-chat-js#2080](https://github.com/GetStream/stream-chat-js/issues/2080) [GetStream/stream-chat-js#2080](https://github.com/GetStream/stream-chat-js/issues/2080)
* hide mark as unread from users without the mark-read capability ([#4106](https://github.com/GetStream/stream-chat-react-native/issues/4106)) ([58cf389](https://github.com/GetStream/stream-chat-react-native/commit/58cf3896873cb235c6be7b7cfba50d953f6da345))
* keep channel lists up to date while no ChannelList is mounted ([#4103](https://github.com/GetStream/stream-chat-react-native/issues/4103)) ([79d0152](https://github.com/GetStream/stream-chat-react-native/commit/79d0152d5aa9df4f395ae848b14f842bf751aaf3))
* keep messages that arrive after leaving a channel offline unread ([#4107](https://github.com/GetStream/stream-chat-react-native/issues/4107)) ([d3f9607](https://github.com/GetStream/stream-chat-react-native/commit/d3f96074651f18475a2b16dbe10ba374017b982a))
* only load the structuredClone polyfill when the runtime has none ([#4094](https://github.com/GetStream/stream-chat-react-native/issues/4094)) ([3a113a0](https://github.com/GetStream/stream-chat-react-native/commit/3a113a084dcd9136fd4cacda878ee7967385a8c7))

### Features

* add search for people, channels and messages ([#4104](https://github.com/GetStream/stream-chat-react-native/issues/4104)) ([3adf502](https://github.com/GetStream/stream-chat-react-native/commit/3adf5029e9278ff547687b8bbd83271d232ec806))
* **attachment-picker:** add custom picker extension points ([#3940](https://github.com/GetStream/stream-chat-react-native/issues/3940)) ([016192f](https://github.com/GetStream/stream-chat-react-native/commit/016192ff8aebb7a149ecd7b4d70cdfa44c160234))
* **attachment-picker:** add custom picker extension points ([#3940](https://github.com/GetStream/stream-chat-react-native/issues/3940)) ([1d5a2a3](https://github.com/GetStream/stream-chat-react-native/commit/1d5a2a347a03a61b9bd5f41df5bf8bd06167438c))
* collection references on messages ([#4090](https://github.com/GetStream/stream-chat-react-native/issues/4090)) ([123aa69](https://github.com/GetStream/stream-chat-react-native/commit/123aa6974b480521423e5ba4adbd33dd3c45a1d5)), closes [GetStream/stream-chat-js#2074](https://github.com/GetStream/stream-chat-js/issues/2074)
* drop the experimental label from stable features ([#4096](https://github.com/GetStream/stream-chat-react-native/issues/4096)) ([f9a4e98](https://github.com/GetStream/stream-chat-react-native/commit/f9a4e980637645c4dfe342446e66fa3761c010a2))
* **MessageInput:** pause and resume voice recordings ([#4099](https://github.com/GetStream/stream-chat-react-native/issues/4099)) ([995fe41](https://github.com/GetStream/stream-chat-react-native/commit/995fe41a687ff38655ab7bf45debbf8c4d33666e))
* **offline-support:** delete a rewound message range ([#4045](https://github.com/GetStream/stream-chat-react-native/issues/4045)) ([312313f](https://github.com/GetStream/stream-chat-react-native/commit/312313fbbf55c8a494261b51a6ea694042b81571)), closes [GetStream/stream-chat-js#2052](https://github.com/GetStream/stream-chat-js/issues/2052) [GetStream/stream-chat-js#2081](https://github.com/GetStream/stream-chat-js/issues/2081)

## [10.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.5.0...v10.6.0) (2026-12-18)

### Bug Fixes

* **deps:** bump @stream-io/state-store to 1.4.1 ([#4074](https://github.com/GetStream/stream-chat-react-native/issues/4074)) ([14f59c0](https://github.com/GetStream/stream-chat-react-native/commit/14f59c015ad3f990dc51ffcfb921fbbd4e1d82f2))
* **VoiceRecordingTranscript:** offer Transcribe again when the server starts no transcription ([#4075](https://github.com/GetStream/stream-chat-react-native/issues/4075)) ([4df42d3](https://github.com/GetStream/stream-chat-react-native/commit/4df42d39f6bd776855847a6ee51cb8c42bec7c82))

### Features

* **ChannelPreview:** mark a channel unread without a message (soft unread) ([#4087](https://github.com/GetStream/stream-chat-react-native/issues/4087)) ([92db355](https://github.com/GetStream/stream-chat-react-native/commit/92db355bf8ebef4543530ab45ff8100593d5fc05)), closes [#2068](https://github.com/GetStream/stream-chat-react-native/issues/2068)

## [10.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.4.0...v10.5.0) (2026-12-10)

### Bug Fixes

* **Attachment:** offer "Transcribe" on a voice note once it is sent ([#4063](https://github.com/GetStream/stream-chat-react-native/issues/4063)) ([7c26a58](https://github.com/GetStream/stream-chat-react-native/commit/7c26a58e9322e692f34977cad30ba31a2b276ec9))
* **deps:** bump @stream-io/state-store to 1.4.0 ([#4048](https://github.com/GetStream/stream-chat-react-native/issues/4048)) ([e3cfc74](https://github.com/GetStream/stream-chat-react-native/commit/e3cfc74e9017fc3380939ab229afbb27e816312d))

### Features

* **Attachment:** show voice note transcripts and let users request them ([#4056](https://github.com/GetStream/stream-chat-react-native/issues/4056)) ([03588f2](https://github.com/GetStream/stream-chat-react-native/commit/03588f24077b0cf7f8a529d54eb6a44f0d6bc2ae)), closes [GetStream/stream-chat-js#2059](https://github.com/GetStream/stream-chat-js/issues/2059)
* scheduled messages ([#4033](https://github.com/GetStream/stream-chat-react-native/issues/4033)) ([72a34cb](https://github.com/GetStream/stream-chat-react-native/commit/72a34cba741815b5746da168c27e0cdc5e34c313))
* **ScheduledMessages:** confirm a saved edit of a scheduled message ([#4052](https://github.com/GetStream/stream-chat-react-native/issues/4052)) ([eced179](https://github.com/GetStream/stream-chat-react-native/commit/eced179ceb3bc1adabd1e3ff468760428a568dd3))

### Performance Improvements

* **ComponentsContext:** resolve components once per provider ([#4062](https://github.com/GetStream/stream-chat-react-native/issues/4062)) ([57ca8ae](https://github.com/GetStream/stream-chat-react-native/commit/57ca8ae9eaf38d89c028e09e55399632177d3319))
* **MessageList:** keep the groupStyles array stable while its styles are unchanged ([#4065](https://github.com/GetStream/stream-chat-react-native/issues/4065)) ([e28b635](https://github.com/GetStream/stream-chat-react-native/commit/e28b635a3459496310586524c140bbd3c6ced866))

## [10.4.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.3.0...v10.4.0) (2026-12-02)

### Bug Fixes

* allow theming the instant commands title in the attachment picker ([#4037](https://github.com/GetStream/stream-chat-react-native/issues/4037)) ([c0f89af](https://github.com/GetStream/stream-chat-react-native/commit/c0f89afadd1d1b6ba781a70bf52bb5d58e7c789d))
* drop Reanimated hook dependencies that only warn on native ([#4039](https://github.com/GetStream/stream-chat-react-native/issues/4039)) ([ede2abd](https://github.com/GetStream/stream-chat-react-native/commit/ede2abd627d86fde654a62135f8bde8687423ce1))
* **hooks:** bump @stream-io/state-store to 1.3.1 and use its useStateStore binding ([#4035](https://github.com/GetStream/stream-chat-react-native/issues/4035)) ([ad0344c](https://github.com/GetStream/stream-chat-react-native/commit/ad0344c9eb1e4c7f68a0ee565e100db3f2c8c703))

### Features

* allow overriding layout transitions through WithAnimations ([#4036](https://github.com/GetStream/stream-chat-react-native/issues/4036)) ([c347580](https://github.com/GetStream/stream-chat-react-native/commit/c34758019d12ae5808f2fd0f14cac49c8b2f784f))

## [10.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.2.0...v10.3.0) (2026-11-25)

### Features

* played receipts for voice messages and audio files ([#4023](https://github.com/GetStream/stream-chat-react-native/issues/4023)) ([2049a42](https://github.com/GetStream/stream-chat-react-native/commit/2049a421a8c1b9d1ab91983cd41d2585e545658d)), closes [GetStream/design-system-tokens#83](https://github.com/GetStream/design-system-tokens/issues/83)
* show the active member count where the UI displays a member count ([#4026](https://github.com/GetStream/stream-chat-react-native/issues/4026)) ([f42dab7](https://github.com/GetStream/stream-chat-react-native/commit/f42dab7d0ba5a55bf36c5bf0fe698a2fa27ca544))

## [10.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.1.2...v10.2.0) (2026-11-20)

### ⚠ BREAKING CHANGES

* **ai-components:** everything new is optional.

## 🎨 UI Changes

The ‹ i/n › switcher leads the reply's actions, and sits under a
question with several versions. Screenshots to follow.

## 🧪 Testing

- `yarn lint` (with the translation and entry-isolation checks), `cd
package && yarn test:typecheck`, `yarn test:unit` (3,258 passed; the 144
skipped were already skipped before this branch) and `yarn build` all
pass.
- New tests in `branches.test.tsx`, `conversationController.test.ts`,
`conversationExchange.test.ts` and `conversation.test.tsx`. The
failed-reply test fails without its fix (status `ready` instead of
`error`).
- On the iOS simulator and an Android emulator, in the Vision-Agents
React Native assistant against a local router built from main:
  - regenerate gives ‹ 2/2 ›, and ‹ brings the first answer back;
- edit in the composer gives the question its own ‹ 2/2 › with a new
answer, including an edit made while an older version was shown;
  - a switch or edit made on one device shows on the other;
- with the model's key broken, the turn shows "The agent couldn't
answer" with Try again, and once the key works Try again answers under
the same question.
- Edits of a conversation's first question also need the stream-agents
fix for the `channel.rewound` event's nanosecond time

### chore

* **ai-components:** regenerate and edit any message, with ‹ i/n › versions ([#4005](https://github.com/GetStream/stream-chat-react-native/issues/4005)) ([5c1fd7a](https://github.com/GetStream/stream-chat-react-native/commit/5c1fd7a35b9f89160c523775f1f94950853e9843)), closes [GetStream/stream-chat-react#3434](https://github.com/GetStream/stream-chat-react/issues/3434) [GetStream/Agents#2057](https://github.com/GetStream/Agents/issues/2057)

### Bug Fixes

* **ai-components:** keep the switcher under a version the agent couldn't write ([#4008](https://github.com/GetStream/stream-chat-react-native/issues/4008)) ([29a605f](https://github.com/GetStream/stream-chat-react-native/commit/29a605f064a7019044a709f379ece2703650b83d))
* **Channel:** don't query the channel on mount with initializeOnMount={false} ([#4019](https://github.com/GetStream/stream-chat-react-native/issues/4019)) ([0833a95](https://github.com/GetStream/stream-chat-react-native/commit/0833a95ea4ca17b09d611ad49cb5fefaf4bf8a71))
* **MessageList:** reach the bottom after jumping back from another message set ([#4011](https://github.com/GetStream/stream-chat-react-native/issues/4011)) ([471eeed](https://github.com/GetStream/stream-chat-react-native/commit/471eeedf7b8b9deeca8f13ddb6a4e4fb6f4e51fe))

### Features

* sdk spm support ([#4010](https://github.com/GetStream/stream-chat-react-native/issues/4010)) ([c8a51b5](https://github.com/GetStream/stream-chat-react-native/commit/c8a51b59167f18b19e378772abec4fc301d50b54))

## [10.1.2](https://github.com/GetStream/stream-chat-react-native/compare/v10.1.1...v10.1.2) (2026-11-17)

### Bug Fixes

* skip attachments without a url in the image gallery and media list ([#3997](https://github.com/GetStream/stream-chat-react-native/issues/3997)) ([9177faa](https://github.com/GetStream/stream-chat-react-native/commit/9177faa373216ca6d75f098a253c8932da351904))

## [10.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v10.1.0...v10.1.1) (2026-11-16)

### Bug Fixes

* skip attachments without a url in the image gallery and media list ([#3997](https://github.com/GetStream/stream-chat-react-native/issues/3997)) ([#3999](https://github.com/GetStream/stream-chat-react-native/issues/3999)) ([fe1810e](https://github.com/GetStream/stream-chat-react-native/commit/fe1810e903ef3c1629771546b6c9392cd6e1c65b))

## [10.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v10.0.2...v10.1.0) (2026-11-12)

### Bug Fixes

* **ai-components:** use simple-markdown 0.7.3 to stop npm nesting React 18 under core ([#3988](https://github.com/GetStream/stream-chat-react-native/issues/3988)) ([8924a36](https://github.com/GetStream/stream-chat-react-native/commit/8924a36afdb002965456bb64a1ced6e0a1d8ea46))

### Features

* **ai-components:** bring the AI agent work to V10 ([#3979](https://github.com/GetStream/stream-chat-react-native/issues/3979)) ([bd5d70b](https://github.com/GetStream/stream-chat-react-native/commit/bd5d70bbda3062146e5f318b60ce5462b53065ec)), closes [#3920](https://github.com/GetStream/stream-chat-react-native/issues/3920) [#3921](https://github.com/GetStream/stream-chat-react-native/issues/3921) [#3924](https://github.com/GetStream/stream-chat-react-native/issues/3924) [#3926](https://github.com/GetStream/stream-chat-react-native/issues/3926) [#3928](https://github.com/GetStream/stream-chat-react-native/issues/3928) [#3929](https://github.com/GetStream/stream-chat-react-native/issues/3929) [#3931](https://github.com/GetStream/stream-chat-react-native/issues/3931) [#3933](https://github.com/GetStream/stream-chat-react-native/issues/3933) [#3934](https://github.com/GetStream/stream-chat-react-native/issues/3934) [#3936](https://github.com/GetStream/stream-chat-react-native/issues/3936) [#3944](https://github.com/GetStream/stream-chat-react-native/issues/3944) [#3958](https://github.com/GetStream/stream-chat-react-native/issues/3958) [#3957](https://github.com/GetStream/stream-chat-react-native/issues/3957) [#3960](https://github.com/GetStream/stream-chat-react-native/issues/3960) [#3963](https://github.com/GetStream/stream-chat-react-native/issues/3963) [#3974](https://github.com/GetStream/stream-chat-react-native/issues/3974) [#3975](https://github.com/GetStream/stream-chat-react-native/issues/3975) [#3976](https://github.com/GetStream/stream-chat-react-native/issues/3976) [#3978](https://github.com/GetStream/stream-chat-react-native/issues/3978)

## [10.0.2](https://github.com/GetStream/stream-chat-react-native/compare/v10.0.1...v10.0.2) (2026-11-12)

### Bug Fixes

* keep the poll max votes stepper buttons in place ([#3982](https://github.com/GetStream/stream-chat-react-native/issues/3982)) ([d66c30b](https://github.com/GetStream/stream-chat-react-native/commit/d66c30b6bec67eec7fecf0a9ce10af3bb730abf2))
* render the date separator above the unread indicator ([#3980](https://github.com/GetStream/stream-chat-react-native/issues/3980)) ([a932e5d](https://github.com/GetStream/stream-chat-react-native/commit/a932e5d00404c2390b8d9acc991ba1db0ce35e62))
* show the video duration when editing messages ([#3972](https://github.com/GetStream/stream-chat-react-native/issues/3972)) ([38afef9](https://github.com/GetStream/stream-chat-react-native/commit/38afef995f3925b97fcff5b8c6800fdfdd19e41a))

## [10.0.1](https://github.com/GetStream/stream-chat-react-native/compare/v10.0.0...v10.0.1) (2026-11-10)

### Bug Fixes

* crash when editing messages with video attachments ([#3968](https://github.com/GetStream/stream-chat-react-native/issues/3968)) ([fafd509](https://github.com/GetStream/stream-chat-react-native/commit/fafd5098835445da2549eaf4d8125f1c454b1b63))
* **expo:** ask for an audio library only when neither expo-audio nor expo-av is installed ([#3954](https://github.com/GetStream/stream-chat-react-native/issues/3954)) ([ac7e22e](https://github.com/GetStream/stream-chat-react-native/commit/ac7e22e06de09e8f3952e38a02044dc2bbe72d43))
* **ReactionListClustered:** show the total reaction count per design ([#3961](https://github.com/GetStream/stream-chat-react-native/issues/3961)) ([321c6a2](https://github.com/GetStream/stream-chat-react-native/commit/321c6a2f8b7373c4b120b718c6a1e442ee913cb5))
* **SampleApp:** start new conversations the way the UI cookbook does ([#3953](https://github.com/GetStream/stream-chat-react-native/issues/3953)) ([e6ad005](https://github.com/GetStream/stream-chat-react-native/commit/e6ad005c1024a4871f0f1ea613f88501f4717175)), closes [GetStream/stream-chat-js#2007](https://github.com/GetStream/stream-chat-js/issues/2007) [GetStream/stream-chat-js#2007](https://github.com/GetStream/stream-chat-js/issues/2007) [GetStream/stream-chat-js#2007](https://github.com/GetStream/stream-chat-js/issues/2007)

## [10.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.12.1...v10.0.0) (2026-11-06)

### ⚠ BREAKING CHANGES

* for integrators who used the removed context fields,
props and exports; every one is listed with its replacement in
`ai-docs/ai-migration-v9-to-v10.md`.

It is also part 1/2 of a larger cleanup pass in SCRN, which will come in
a separate PR.

## 🛠 Implementation details

The work is split into one commit per area.

### 1. Dead code (`8d149acd5`)

- Removed code with no callers left since the v10 rewrite:
`useSelectedChannelState`, `reduceMessagesToString`,
`findInMessagesById`, `findInMessagesByDate`, `getLastReceivedMessage`,
`DebugContext`, the unused `ChannelList` hook utils, and offline-store
functions nothing called.
- Removed context fields and props that were never read or never set
(`isChannelActive`, `scrollToFirstUnreadThreshold`,
`MessagesContext.quotedMessage`, `<Channel isOnline>` and others).
- `useIsOnline` is renamed to `useConnectionLifecycle`, since it returns
nothing in v10.
- `useMutedChannels()` no longer takes an argument.
- `OfflineStoreApis` uses `userId` instead of `currentUserId`.

### 2. Message lists (`ce99291d3`)

- `MessageList` and `MessageFlashList` page the paginator they render
(the channel's, or the thread's in a thread list) and track their own
loading flags. The `loadMore` / `loadMoreRecent` / `hasMore` props are
gone.
- The logic shared by both lists moved into hooks under
`MessageList/hooks`.
- Thread lists used to drive the channel's paginator for viewing-live
state and the scroll-to-bottom jump. They now use the thread's. This
fixes the "1 new messages" separator that stuck after returning from a
thread.
- A failed page no longer leaves that edge of the list unable to
paginate.
- Removing a message no longer scrolls `MessageList` to the bottom.

### 3. `ChatContext` (`a04468e10`)

- `ChatContext` holds only `client`, `getAppSettings` and
`isMessageAIGenerated`. `channel`, `setActiveChannel`, `appSettings`,
`mutedUsers` and `enableOfflineSupport` are removed.
- The context no longer rebuilds on mute changes or on returning from
the background, so its ~65 consumers no longer re-render then.
- `getAppSettings()` follows `stream-chat-react`: it fetches once per
user, falls back to the offline database, and does not cache a failure.
- `<Chat>` follows the connected user reactively. It used to read
`client.userID` during render, so the offline database could miss a user
that connected after mount.

### 4. `<Channel>` (`0a75ced25`)

- `frozen` is read reactively, so `disabled` updates on freeze and
unfreeze.
- Contexts are keyed on the channel instance instead of its `cid`.
- `<Channel>` no longer re-renders on channel updates that leave its
capabilities unchanged, and `overrideOwnCapabilities` merges correctly.
- `typing.stop` is sent on background only if the user was typing.
- `<Channel>` keeps rendering a deleted channel, as in
`stream-chat-react`. The app decides what to show from the channel's
`pendingDisposal` state. The SampleApp does this in
`useLeaveGoneChannel`.

### 5. Composer (`5a7abceaa`)

- Sending and editing go through `messageComposer.send()` / `update()`.
The SDK's own send and edit wrappers are removed.
- `<Channel preSendMessageRequest>` is replaced by the
`sendMessageRequest` request handler.
- Failures come from `client.notifications`, mapped to the same toast
copy as before.
- The composer is resolved once in `MessageComposerProvider`. Each
`useMessageComposer()` call used to create its own subscriptions.
- An edit composer is re-initialised from the message each time. This
fixes text left over from a cancelled edit showing up in the next one.
- `SendMessageDisallowedIndicator`, the commands button and the commands
sheet follow capabilities and config that arrive after mount.
- Attachment picker cells re-render only when their own selection
changes, not on every upload progress tick.
- The moderation command rewrite (`patchMessageTextCommand`) is removed,
since the backend now resolves the target from the mentioned users.

### 6. Channel list (`5cf121467`)

- `ChannelsContext` holds the list's configuration and its
`ChannelPaginator`. The query state (`channels`, `loadingChannels`,
`refreshing`, ...) goes to `ChannelListView` as props. The memo key
built from every channel's name, unread count and member presence is
gone.
- The list's `FlatList` sets `strictMode`. Channel rows now re-render
only when their own channel changes, instead of all of them on every
list update.
- Config props (`onSelect`, `getChannelActionItems`, `maxUnreadCount`,
...) take effect when changed at runtime.
- A mounted list reloads after `disconnectUser()` once a user connects
again. It used to stay on its skeleton.
- Channel rows show drafts that only have attachments.

### 7. Thread list (`71a373a53`)

- A thread row reads its latest reply from
`thread.messagePaginator.aggregateState`, as `stream-chat-react` does.
It used to take the last reply of the loaded page, which is an older
reply once the thread has been scrolled back.

## 🎨 UI Changes

/

## 🧪 Testing
/

## ☑️ Checklist

- [ ] I have signed the [Stream
CLA](https://docs.google.com/forms/d/e/1FAIpQLScFKsKkAJI7mhCr7K9rEIOpqIDThrWxuvxnwUq2XkHyG154vQ/viewform)
(required)
- [ ] PR targets the `V10` branch
- [x] Documentation is updated (`ai-docs/ai-migration-v9-to-v10.md`,
Part P)
- [ ] New code is tested in main example apps, including all possible
scenarios
  - [ ] SampleApp iOS and Android
  - [ ] Expo iOS and Android
* adopt stream-chat's branded TimestampNS (#3822)
* move send with pending attachments logic to LLC (#3821)
* **i18n:** consume the shared runtime from @stream-io/i18n (#3801)
* move to timestamps in response models
* move to timestamps in response models
* **i18n:** adopt the shared i18n layer from stream-chat/i18n (#3777)

### Bug Fixes

* adapt to removed stream-chat-js hand-written types ([#3783](https://github.com/GetStream/stream-chat-react-native/issues/3783)) ([da80439](https://github.com/GetStream/stream-chat-react-native/commit/da80439da2d20cf888a3ac45791fb81f70e10760))
* also replied to channel message operations ([77e8592](https://github.com/GetStream/stream-chat-react-native/commit/77e859221d802cb36ac6d7e28042a014f1556ce6))
* bump llc and fix tests ([0dd7dd1](https://github.com/GetStream/stream-chat-react-native/commit/0dd7dd1a6b229df5a9dc061904117aeaea45d9ba))
* bump stream-chat-js to latest rc ([0470226](https://github.com/GetStream/stream-chat-react-native/commit/0470226fdfc41546e96a9b5f8612dfef7a8ea8eb))
* channel list footer flicker on pagination ([a59a108](https://github.com/GetStream/stream-chat-react-native/commit/a59a108527b3825c3f7a9935f6ba0223b618f02a))
* cold start while offline header ([3fa2305](https://github.com/GetStream/stream-chat-react-native/commit/3fa2305fa2e55531c2ec88d1e66b85353e56dc15))
* consolidate llc versions and merge master ([#3906](https://github.com/GetStream/stream-chat-react-native/issues/3906)) ([91d63e7](https://github.com/GetStream/stream-chat-react-native/commit/91d63e77deb1f138e53294d03e4f09a386b346ae))
* **core:** show an empty message preview when there is nothing to describe ([#3826](https://github.com/GetStream/stream-chat-react-native/issues/3826)) ([f1b117c](https://github.com/GetStream/stream-chat-react-native/commit/f1b117c3625cc748e5d5d5231851839c3a0a69aa)), closes [#3827](https://github.com/GetStream/stream-chat-react-native/issues/3827) [#3827](https://github.com/GetStream/stream-chat-react-native/issues/3827)
* date values in unit tests ([41f14d3](https://github.com/GetStream/stream-chat-react-native/commit/41f14d38dcc5bedc83c83850ae84567cc2371d1f))
* **deps:** bump [@stream-io](https://github.com/stream-io) toolkit packages to the .mjs/.cjs builds ([#3915](https://github.com/GetStream/stream-chat-react-native/issues/3915)) ([657fdf5](https://github.com/GetStream/stream-chat-react-native/commit/657fdf5cf6a4602846194b59eccb8c2c94fbb214)), closes [GetStream/js-toolkit#58](https://github.com/GetStream/js-toolkit/issues/58)
* do not report offline if state is still unknown ([d13cc38](https://github.com/GetStream/stream-chat-react-native/commit/d13cc380fce89eec42947e30427eeb050be90ab1))
* docs fixes ([#3891](https://github.com/GetStream/stream-chat-react-native/issues/3891)) ([5767715](https://github.com/GetStream/stream-chat-react-native/commit/57677154690b5c2d820c9ac1f28576767dc90eee))
* don't import axios into RN SDK ([#3853](https://github.com/GetStream/stream-chat-react-native/issues/3853)) ([86500e5](https://github.com/GetStream/stream-chat-react-native/commit/86500e5b25496fe306da7957f6517d5ffdfb4411))
* export missing hooks and update migration guide ([e127820](https://github.com/GetStream/stream-chat-react-native/commit/e1278207a14a22f79cf61a31aef75747eb6df6bc))
* final consolidation with develop ([#3943](https://github.com/GetStream/stream-chat-react-native/issues/3943)) ([10a59a5](https://github.com/GetStream/stream-chat-react-native/commit/10a59a562d71ab78da9bbb1ca2f39ed40d7e73aa))
* guard required timestamps from the offline store ([cdc393d](https://github.com/GetStream/stream-chat-react-native/commit/cdc393d4ba7b9308f0dd606696fc9ee9cdeefa35))
* inline merge of message lists ([7a7ee70](https://github.com/GetStream/stream-chat-react-native/commit/7a7ee701c45aadb902318ce69b99f1ebcf2492e6))
* issues found by the e2e tests and rc.33 compatibility ([#3935](https://github.com/GetStream/stream-chat-react-native/issues/3935)) ([b8485aa](https://github.com/GetStream/stream-chat-react-native/commit/b8485aaa6f6e5b15191cce88d5bad3dba78bb36f))
* messagelist snapping on send ([4afa591](https://github.com/GetStream/stream-chat-react-native/commit/4afa591100fb7364d687ba266b156e826359ec25))
* more review fixes ([1693793](https://github.com/GetStream/stream-chat-react-native/commit/1693793fc1d3b35d23dfb5d4fc9d55ff3711b318))
* more review fixes ([7335d50](https://github.com/GetStream/stream-chat-react-native/commit/7335d5015dbbe9d2fb3231ed8678be7e91c48809))
* more review fixes ([d24df71](https://github.com/GetStream/stream-chat-react-native/commit/d24df71160b50f7c1627bee767fa6dd2484a6ee9))
* pagination past a certain page ([9ea3ec5](https://github.com/GetStream/stream-chat-react-native/commit/9ea3ec547a4bcee0b926023327e2ed0c0ca78fa3))
* reaction optimistic updates ([c45d7fa](https://github.com/GetStream/stream-chat-react-native/commit/c45d7fa668e7dbfdc8b6cf407da0e4451458b825))
* rely on paginator state and not replies ([36904be](https://github.com/GetStream/stream-chat-react-native/commit/36904be8cd10bbc1350ced6f4e3a30eaacff84b1))
* remove more remnants of the old channel state/ ([8e14da1](https://github.com/GetStream/stream-chat-react-native/commit/8e14da14f4ea3dfa03f4745ebac636b9a36cd5e4))
* respect a registered message page size and accept ClientUser in useCreateChatClient ([#3871](https://github.com/GetStream/stream-chat-react-native/issues/3871)) ([585c5a9](https://github.com/GetStream/stream-chat-react-native/commit/585c5a9513d2e3229678631d2939e5a5a1abcece)), closes [#3870](https://github.com/GetStream/stream-chat-react-native/issues/3870) [#3870](https://github.com/GetStream/stream-chat-react-native/issues/3870) [#3866](https://github.com/GetStream/stream-chat-react-native/issues/3866) [#3867](https://github.com/GetStream/stream-chat-react-native/issues/3867) [#3868](https://github.com/GetStream/stream-chat-react-native/issues/3868) [#3869](https://github.com/GetStream/stream-chat-react-native/issues/3869) [#3868](https://github.com/GetStream/stream-chat-react-native/issues/3868) [#3870](https://github.com/GetStream/stream-chat-react-native/issues/3870)
* respect message_limit when querying the db ([#3908](https://github.com/GetStream/stream-chat-react-native/issues/3908)) ([cd9f539](https://github.com/GetStream/stream-chat-react-native/commit/cd9f53928f8a1b720ce685131a9e1f9aa67b2324)), closes [#3907](https://github.com/GetStream/stream-chat-react-native/issues/3907)
* review fixes ([ad8dc9a](https://github.com/GetStream/stream-chat-react-native/commit/ad8dc9a61d825ceb5a17456fccf26d16a4e8d711))
* scrollto edge cases ([18905dd](https://github.com/GetStream/stream-chat-react-native/commit/18905dd921765ca812c16acc9a77e98e7198c8e1))
* select the pinned flag instead of the membership object ([#3910](https://github.com/GetStream/stream-chat-react-native/issues/3910)) ([194d01c](https://github.com/GetStream/stream-chat-react-native/commit/194d01c10a7fb3d6f8f453ab3a95406f16f0b184))
* stability and perf fixes ([#3854](https://github.com/GetStream/stream-chat-react-native/issues/3854)) ([ebfac3a](https://github.com/GetStream/stream-chat-react-native/commit/ebfac3aefeb1d10ef7e6ac5e03b8197b7316e22a))
* store predefined filters in db ([#3804](https://github.com/GetStream/stream-chat-react-native/issues/3804)) ([cce7b31](https://github.com/GetStream/stream-chat-react-native/commit/cce7b319db926b15189cd4039d7e57e0fe3b1318))
* stream-chat rc.31 compatibility ([#3919](https://github.com/GetStream/stream-chat-react-native/issues/3919)) ([e7794a7](https://github.com/GetStream/stream-chat-react-native/commit/e7794a7816dc5f59cdf2b28d9b1cec6b77054437)), closes [GetStream/stream-chat-js#1982](https://github.com/GetStream/stream-chat-js/issues/1982) [GetStream/stream-chat-js#1985](https://github.com/GetStream/stream-chat-js/issues/1985) [GetStream/stream-chat-js#1986](https://github.com/GetStream/stream-chat-js/issues/1986) [GetStream/stream-chat-js#1987](https://github.com/GetStream/stream-chat-js/issues/1987) [GetStream/stream-chat-js#1982](https://github.com/GetStream/stream-chat-js/issues/1982) [GetStream/stream-chat-js#1986](https://github.com/GetStream/stream-chat-js/issues/1986)
* thread connection recovery mechanism ([262e1c1](https://github.com/GetStream/stream-chat-react-native/commit/262e1c159e0c9412b6594c7f77b9bb1d3bde1536))
* unified unread count state ([6ce7903](https://github.com/GetStream/stream-chat-react-native/commit/6ce7903959a499a7b11367b8656c4c55fb729ad9))
* unread resolution ([34549a0](https://github.com/GetStream/stream-chat-react-native/commit/34549a03988781f63410fca4e0de73efcc16e2b7))
* use throttled mark read version ([fa1bf4b](https://github.com/GetStream/stream-chat-react-native/commit/fa1bf4b7a3d6bb9af8d84855f1306ac0ef6373c7))
* v10 in depth review hotfixes ([#3876](https://github.com/GetStream/stream-chat-react-native/issues/3876)) ([dc3cb90](https://github.com/GetStream/stream-chat-react-native/commit/dc3cb902e39dc5601bce626caf796a2118f8af45))
* v10 issues found in the comment cleanup ([#3885](https://github.com/GetStream/stream-chat-react-native/issues/3885)) ([a121e6e](https://github.com/GetStream/stream-chat-react-native/commit/a121e6e7fc63a78ee0928e45a5e3e13d6de2b14b)), closes [#3884](https://github.com/GetStream/stream-chat-react-native/issues/3884) [#3884](https://github.com/GetStream/stream-chat-react-native/issues/3884) [#3241](https://github.com/GetStream/stream-chat-react-native/issues/3241) [#3884](https://github.com/GetStream/stream-chat-react-native/issues/3884)
* v10 sdk regressions ([#3916](https://github.com/GetStream/stream-chat-react-native/issues/3916)) ([74884ff](https://github.com/GetStream/stream-chat-react-native/commit/74884ff553c60787de76eafe406b41dfe97f252f)), closes [GetStream/stream-chat-js#1975](https://github.com/GetStream/stream-chat-js/issues/1975)
* wrongly migrated translations ([#3792](https://github.com/GetStream/stream-chat-react-native/issues/3792)) ([8ec4862](https://github.com/GetStream/stream-chat-react-native/commit/8ec4862e506d488709236aa7af98b0be7cdafa69))

### Features

* add mark read/unread ([8633abf](https://github.com/GetStream/stream-chat-react-native/commit/8633abf4a11586c9fb48a34cf6a8820f2294b2cc))
* adopt stream-chat's branded TimestampNS ([#3822](https://github.com/GetStream/stream-chat-react-native/issues/3822)) ([23e7fdc](https://github.com/GetStream/stream-chat-react-native/commit/23e7fdc731b7ed17d9ff74b1726ca14bd009fbcd)), closes [GetStream/stream-chat-js#1884](https://github.com/GetStream/stream-chat-js/issues/1884) [GetStream/stream-chat-js#1884](https://github.com/GetStream/stream-chat-js/issues/1884) [#1881](https://github.com/GetStream/stream-chat-react-native/issues/1881)
* adopt TS generator changes ([#3836](https://github.com/GetStream/stream-chat-react-native/issues/3836)) ([e2e1d05](https://github.com/GetStream/stream-chat-react-native/commit/e2e1d05544cda2ecab43b9973100c718a200f3b2))
* **ai-components:** add VoiceGlow and VoiceWave voice-agent visualizations (V10) ([#3896](https://github.com/GetStream/stream-chat-react-native/issues/3896)) ([841e115](https://github.com/GetStream/stream-chat-react-native/commit/841e115068b9d237842f59c7ab974d223021d942)), closes [GetStream/stream-chat-react-native#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [GetStream/getstream.io#810](https://github.com/GetStream/getstream.io/issues/810) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895) [#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895)
* always rely on shared thread instance ([6236684](https://github.com/GetStream/stream-chat-react-native/commit/6236684ac0474ae11e750ce42fb017a0f0cf6513))
* bump stream-chat and introduce new hooks ([87d7d71](https://github.com/GetStream/stream-chat-react-native/commit/87d7d71ea5434a103f0c786ffc2da55258840894))
* bump stream-chat-js ([8d6314a](https://github.com/GetStream/stream-chat-react-native/commit/8d6314a59b6174d574ee85c86c72af30e2f59cf2))
* channel state migration ([#3779](https://github.com/GetStream/stream-chat-react-native/issues/3779)) ([2273037](https://github.com/GetStream/stream-chat-react-native/commit/227303748244b857bebb82aa5ce0829304006122))
* completely remove channel unread store and rely on LLC ([2b5d2c1](https://github.com/GetStream/stream-chat-react-native/commit/2b5d2c1515e039b46decee19f6ebffd93c0112b6))
* destructive reconciliation ([#3771](https://github.com/GetStream/stream-chat-react-native/issues/3771)) ([e446537](https://github.com/GetStream/stream-chat-react-native/commit/e4465372ad313c4ebaaffe5a54535ce7298d9148))
* fully migrate thread to thread instances ([05142b5](https://github.com/GetStream/stream-chat-react-native/commit/05142b5da4ad8f3bcf8714f53d739eb9e27da2e9))
* highlighted messages ([718fee6](https://github.com/GetStream/stream-chat-react-native/commit/718fee6913700836fea94627c4de42b8d9f6e656))
* **i18n:** port the v10 English-only translation architecture ([#3776](https://github.com/GetStream/stream-chat-react-native/issues/3776)) ([1a7daa2](https://github.com/GetStream/stream-chat-react-native/commit/1a7daa2e11926c3e8e8e0c7e1cfc26b89f9513c8))
* include message action handlers ([3888d48](https://github.com/GetStream/stream-chat-react-native/commit/3888d4843a82e14136c52c15b8d05eff149b03f6))
* llc driven connection recovery ([#3785](https://github.com/GetStream/stream-chat-react-native/issues/3785)) ([a83ca08](https://github.com/GetStream/stream-chat-react-native/commit/a83ca080aee6407f68d74fee48e1e166e419c1ce))
* llc new state layer ([3e94338](https://github.com/GetStream/stream-chat-react-native/commit/3e9433837c8ad81e001d3ab7c0a493683ac3fb44))
* message pruning ([f85cb3e](https://github.com/GetStream/stream-chat-react-native/commit/f85cb3e5e64b7cce08baacbbb6b11a4fa66ac49a))
* message pruning ([e92e5d5](https://github.com/GetStream/stream-chat-react-native/commit/e92e5d5e87fd8539cd4dd3eca886fea33e4ffcbc))
* migrate marking as read ([d3f824b](https://github.com/GetStream/stream-chat-react-native/commit/d3f824b723f6e61b37b0d33e4ceeba25deeab11d))
* migrate to instance configuration api ([#3784](https://github.com/GetStream/stream-chat-react-native/issues/3784)) ([33aa520](https://github.com/GetStream/stream-chat-react-native/commit/33aa5202142235f74a5e52804eb6e00260ebfaef))
* migrate to new channel orchestrator approach ([#3770](https://github.com/GetStream/stream-chat-react-native/issues/3770)) ([f61ac65](https://github.com/GetStream/stream-chat-react-native/commit/f61ac65013a7d57a688ae40416458344b223dd3a))
* move message sending to llc state updates ([fc09564](https://github.com/GetStream/stream-chat-react-native/commit/fc09564c17c75869bd45b66ff6eb05bc61d4221b))
* move send with pending attachments logic to LLC ([#3821](https://github.com/GetStream/stream-chat-react-native/issues/3821)) ([88490a5](https://github.com/GetStream/stream-chat-react-native/commit/88490a57bfc69c30e63e4f6e3855686bc3bd5a52))
* move thread to reactive state fully ([e880cce](https://github.com/GetStream/stream-chat-react-native/commit/e880ccefccd4fec839fe0ce2abfbcf1b700d9146))
* move to new upload API ([c959ac2](https://github.com/GetStream/stream-chat-react-native/commit/c959ac23304f2f7890147ef57fd9afd65d78c901))
* move to new upload API ([0c12071](https://github.com/GetStream/stream-chat-react-native/commit/0c120718e405a8cfb9ca158e8be6021ae29e9b99))
* move to timestamps in response models ([1ccd442](https://github.com/GetStream/stream-chat-react-native/commit/1ccd442c3cdf7dab4b0d9d8b9a5632efe5e4415c))
* move to timestamps in response models ([6f51f35](https://github.com/GetStream/stream-chat-react-native/commit/6f51f35864812cfbfdb28d374d40fccfa32a4a4d))
* network observer ([#3808](https://github.com/GetStream/stream-chat-react-native/issues/3808)) ([d0da7b6](https://github.com/GetStream/stream-chat-react-native/commit/d0da7b63e5bfc25d2afdc6c0a08a95430e8849ab))
* openapi migration ([#3749](https://github.com/GetStream/stream-chat-react-native/issues/3749)) ([b7cee73](https://github.com/GetStream/stream-chat-react-native/commit/b7cee731292811dc162947a67d25a30d05e9aefd))
* paginator refactor compatibility ([#3888](https://github.com/GetStream/stream-chat-react-native/issues/3888)) ([b94f396](https://github.com/GetStream/stream-chat-react-native/commit/b94f39698701a5690b78b44d0ac45c203674aad3)), closes [stream-chat-js#1926](https://github.com/GetStream/stream-chat-js/issues/1926)
* port the client config instance changes to scrn ([#3855](https://github.com/GetStream/stream-chat-react-native/issues/3855)) ([7e79dc9](https://github.com/GetStream/stream-chat-react-native/commit/7e79dc95603204090e13d9af0d221e14f19b6583))
* reactive channel preview data state ([#3740](https://github.com/GetStream/stream-chat-react-native/issues/3740)) ([d556a51](https://github.com/GetStream/stream-chat-react-native/commit/d556a5126a7790b88d2d0ec8b63abe01a234c721))
* reactive message list first pass ([0872d91](https://github.com/GetStream/stream-chat-react-native/commit/0872d914e614f45355b278f846c3ec5aa939d69f))
* remaining optimistic updates ([#3791](https://github.com/GetStream/stream-chat-react-native/issues/3791)) ([5a8926c](https://github.com/GetStream/stream-chat-react-native/commit/5a8926ca86c5f8d823969e8ae57e6da7674bb09c))
* remove deprecated channel storage for messages ([#3738](https://github.com/GetStream/stream-chat-react-native/issues/3738)) ([ea334af](https://github.com/GetStream/stream-chat-react-native/commit/ea334afc0a40019f2b272b3dc3bb4a40aeacf896))
* remove PaginatedMessageListContext ([5f83608](https://github.com/GetStream/stream-chat-react-native/commit/5f836086296ba3d10f27ca042eefb07043bd05ae))
* **sampleapp:** use token provider in sample app instead of static t… ([#3834](https://github.com/GetStream/stream-chat-react-native/issues/3834)) ([9485da2](https://github.com/GetStream/stream-chat-react-native/commit/9485da2237e8cb59051892a0bdf4619609fd2e22))
* stream-chat-react-native v10 ([30529ad](https://github.com/GetStream/stream-chat-react-native/commit/30529ad8f9ae1b51bd708d06248a0fed85021096))
* thread paginator ([#3832](https://github.com/GetStream/stream-chat-react-native/issues/3832)) ([98b153b](https://github.com/GetStream/stream-chat-react-native/commit/98b153b81390e14edb804c6ac5c02fe5bbf89d5e))
* thread state ([7550378](https://github.com/GetStream/stream-chat-react-native/commit/75503781e71e5c1fc218acd29411bba6cf249479))
* UI sdk state cleanup in favor of llc ([#3848](https://github.com/GetStream/stream-chat-react-native/issues/3848)) ([d1a29fe](https://github.com/GetStream/stream-chat-react-native/commit/d1a29fef008756e5c69f7b8e199f96c901d424be))
* update db schema to store dates as numbers ([f1adeac](https://github.com/GetStream/stream-chat-react-native/commit/f1adeacff11596acd75c3140e2c8200fe8ace7b4))
* update stream-chat-js ([44b9381](https://github.com/GetStream/stream-chat-react-native/commit/44b9381540c100513e4adbe3e2668f181d95e654))
* update stream-chat-js version ([f52c910](https://github.com/GetStream/stream-chat-react-native/commit/f52c91006a07f10abb6902880ab40bd8cf9700ce))
* use stat stores ([9f10e37](https://github.com/GetStream/stream-chat-react-native/commit/9f10e373d91e5a9882858622beb0ade7ee5328dd))
* use state directly instead of UI sdk state ([685fb30](https://github.com/GetStream/stream-chat-react-native/commit/685fb30802236029a733f573a72ecea40b572dc6))
* v10 channel store migration ([#3847](https://github.com/GetStream/stream-chat-react-native/issues/3847)) ([ba3c336](https://github.com/GetStream/stream-chat-react-native/commit/ba3c336679e99b30a7efc4cf2d2c45c489de813b))

### Chores

* **deps:** bump stream-chat to 10.0.0 ([#3951](https://github.com/GetStream/stream-chat-react-native/issues/3951)) ([211725a](https://github.com/GetStream/stream-chat-react-native/commit/211725aeea2f928759625a370b857b761f963396))

### Refactors

* clean up channel hoc ([#3820](https://github.com/GetStream/stream-chat-react-native/issues/3820)) ([7b1dd48](https://github.com/GetStream/stream-chat-react-native/commit/7b1dd483fc6c793a4cc46e015684219cd8d31d79))
* clean up channel lifecycle ([#3868](https://github.com/GetStream/stream-chat-react-native/issues/3868)) ([90d32a7](https://github.com/GetStream/stream-chat-react-native/commit/90d32a7737ac5e78fae1efd9c6198f91d9f2afa6))
* delivery receipts v10 ([#3823](https://github.com/GetStream/stream-chat-react-native/issues/3823)) ([0f1c3c9](https://github.com/GetStream/stream-chat-react-native/commit/0f1c3c9e1373714c16ce8cb3c172c57769dfab8e)), closes [#1883](https://github.com/GetStream/stream-chat-react-native/issues/1883) [#1881](https://github.com/GetStream/stream-chat-react-native/issues/1881) [#1882](https://github.com/GetStream/stream-chat-react-native/issues/1882)
* **i18n:** adopt the shared i18n layer from stream-chat/i18n ([#3777](https://github.com/GetStream/stream-chat-react-native/issues/3777)) ([99b8a94](https://github.com/GetStream/stream-chat-react-native/commit/99b8a947e8cdbedbb33d8ade9679f356ee3628d0)), closes [#3776](https://github.com/GetStream/stream-chat-react-native/issues/3776)
* **i18n:** consume the shared runtime from @stream-io/i18n ([#3801](https://github.com/GetStream/stream-chat-react-native/issues/3801)) ([c5e848b](https://github.com/GetStream/stream-chat-react-native/commit/c5e848bdf9f87166619ae8cfff43fb4845108e5b))
* miscellaneous cleanup v10 ([#3852](https://github.com/GetStream/stream-chat-react-native/issues/3852)) ([ee238ad](https://github.com/GetStream/stream-chat-react-native/commit/ee238ad8e20ccbad3eba6d0b6b430004370fc352))
* separate thread from channel hoc ([#3867](https://github.com/GetStream/stream-chat-react-native/issues/3867)) ([c5b82ac](https://github.com/GetStream/stream-chat-react-native/commit/c5b82acb63664ada5a0989558eb564462d99502e))
* simplify optimistic updates ([#3840](https://github.com/GetStream/stream-chat-react-native/issues/3840)) ([6c2513b](https://github.com/GetStream/stream-chat-react-native/commit/6c2513b0f27a680938283096c4a2723a2c2ba4ab))
* stop creating sdk paginator ([#3869](https://github.com/GetStream/stream-chat-react-native/issues/3869)) ([2b3c00c](https://github.com/GetStream/stream-chat-react-native/commit/2b3c00ce8df73b90a765c6533f3f7ae5f95c1d88))
* thread instance propagation ([#3861](https://github.com/GetStream/stream-chat-react-native/issues/3861)) ([43758fc](https://github.com/GetStream/stream-chat-react-native/commit/43758fcb98ad92c30b5cf6d57675ac843a5c3078))

### Performance Improvements

* do not load too many messages ([484fb49](https://github.com/GetStream/stream-chat-react-native/commit/484fb493d0b8b5980ec6457ec401abd16a81ec3f))
* introduce delivery count hooks ([469ae4d](https://github.com/GetStream/stream-chat-react-native/commit/469ae4dc7dd0ce9dfc0505fa46c1ad4f479ee144))
* message actions hook invocations ([#3866](https://github.com/GetStream/stream-chat-react-native/issues/3866)) ([7ae4793](https://github.com/GetStream/stream-chat-react-native/commit/7ae4793df25f2bd822ead8194f633483089699bb))

## [9.12.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.12.0...v9.12.1) (2026-11-06)

### Bug Fixes

* bump stream-chat-js before v10 ([#3945](https://github.com/GetStream/stream-chat-react-native/issues/3945)) ([23327da](https://github.com/GetStream/stream-chat-react-native/commit/23327da97420a47e6c6b12023b7445ab19eb7276))
* bump stream-chat-js before v10 ([#3945](https://github.com/GetStream/stream-chat-react-native/issues/3945)) ([9e1bf45](https://github.com/GetStream/stream-chat-react-native/commit/9e1bf454b8df81ebff05fee62fd97f0a13a10817))

## [9.12.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.11.3...v9.12.0) (2026-11-05)

### Features

* poll translations ([#3917](https://github.com/GetStream/stream-chat-react-native/issues/3917)) ([2617c70](https://github.com/GetStream/stream-chat-react-native/commit/2617c7061337c71a7e4e265f7d2b5cec134b6ce8))
* poll translations ([#3917](https://github.com/GetStream/stream-chat-react-native/issues/3917)) ([#3941](https://github.com/GetStream/stream-chat-react-native/issues/3941)) ([32e897f](https://github.com/GetStream/stream-chat-react-native/commit/32e897f8e78611c54fc2a43a7b28e0e7728e8267))

## [9.11.3](https://github.com/GetStream/stream-chat-react-native/compare/v9.11.2...v9.11.3) (2026-11-05)

### Bug Fixes

* babel 7.29.13 ternary parsing regression ([#3937](https://github.com/GetStream/stream-chat-react-native/issues/3937)) ([3544393](https://github.com/GetStream/stream-chat-react-native/commit/3544393cabfe5f762e95a87a7e94333aced577fe))
* babel 7.29.13 ternary parsing regression ([#3937](https://github.com/GetStream/stream-chat-react-native/issues/3937)) ([dff0b73](https://github.com/GetStream/stream-chat-react-native/commit/dff0b736abb299514a2a9b51bd5926657984f6f6)), closes [babel/babel#18264](https://github.com/babel/babel/issues/18264)

## [9.11.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.11.1...v9.11.2) (2026-11-04)

### Bug Fixes

* keep emoji intact in avatar initials ([#3927](https://github.com/GetStream/stream-chat-react-native/issues/3927)) ([2d12303](https://github.com/GetStream/stream-chat-react-native/commit/2d12303291aab93f09f6f00e757499be03cdb4da))
* keep emoji intact in avatar initials ([#3927](https://github.com/GetStream/stream-chat-react-native/issues/3927)) ([fbf71ae](https://github.com/GetStream/stream-chat-react-native/commit/fbf71ae6ec71d9c7db0b6e6484f41871c607b4e8)), closes [#3922](https://github.com/GetStream/stream-chat-react-native/issues/3922)

## [9.11.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.11.0...v9.11.1) (2026-10-29)

### Bug Fixes

* load older messages in MessageFlashList until the list fills the screen ([54c967a](https://github.com/GetStream/stream-chat-react-native/commit/54c967a97e142ea5821d2d511414d0cdf0216cc5))
* offline message limit pagination ([#3907](https://github.com/GetStream/stream-chat-react-native/issues/3907)) ([59528b7](https://github.com/GetStream/stream-chat-react-native/commit/59528b707ce332c99c7002767ef7ae01fa203beb))
* read message_limit messages per channel from the offline DB ([2c66e7c](https://github.com/GetStream/stream-chat-react-native/commit/2c66e7cb8be87f1bd6f75f2af07c89a6fe0c80cb))
* retry message list pagination after a load that loaded nothing ([03f7e17](https://github.com/GetStream/stream-chat-react-native/commit/03f7e17a534fa1e1cab0f916972b340cd2a02a32))
* token provider rejection during reconnect ([#3913](https://github.com/GetStream/stream-chat-react-native/issues/3913)) ([07e1b0e](https://github.com/GetStream/stream-chat-react-native/commit/07e1b0edf04926b3fdc4df74328e70104cb1d2f7)), closes [GetStream/stream-chat-js#1962](https://github.com/GetStream/stream-chat-js/issues/1962)

### Reverts

* offline message_limit and pagination fixes pushed to develop by mistake ([cb078c7](https://github.com/GetStream/stream-chat-react-native/commit/cb078c72218660b13d1ea098eb31eb54f0b1acf1))

## [9.11.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.10.2...v9.11.0) (2026-10-28)

### Bug Fixes

* adjusted message composer bottom offset calculation ([0e9a0c0](https://github.com/GetStream/stream-chat-react-native/commit/0e9a0c000be5523cafd1aa3d2b6a4dc22a44a455))
* adjusted message composer bottom offset calculation ([9bc37a3](https://github.com/GetStream/stream-chat-react-native/commit/9bc37a3fe52fabbad6d2d5d9f44545c273e820d8))
* bump stream-chat to 9.54.2 ([fc6b6e6](https://github.com/GetStream/stream-chat-react-native/commit/fc6b6e647fd85d9a052547ecec35ecd9d67b8bef))
* bump stream-chat to 9.54.2 ([a6bb08f](https://github.com/GetStream/stream-chat-react-native/commit/a6bb08f4d8b745e4b1bcccfb67ae340a3112a3e2))

### Features

* **ai-components:** add VoiceGlow and VoiceWave voice-agent visualizations ([#3895](https://github.com/GetStream/stream-chat-react-native/issues/3895)) ([304618e](https://github.com/GetStream/stream-chat-react-native/commit/304618edf41de54a1a0a3d95addfc112d4520009)), closes [GetStream/stream-chat-android#6848](https://github.com/GetStream/stream-chat-android/issues/6848) [GetStream/stream-chat-android#6849](https://github.com/GetStream/stream-chat-android/issues/6849) [GetStream/stream-chat-android#6851](https://github.com/GetStream/stream-chat-android/issues/6851) [GetStream/stream-chat-swift#4338](https://github.com/GetStream/stream-chat-swift/issues/4338) [GetStream/stream-chat-react#3339](https://github.com/GetStream/stream-chat-react/issues/3339)

## [9.10.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.10.1...v9.10.2) (2026-10-27)

### Bug Fixes

* bump to latest rngh ([#3878](https://github.com/GetStream/stream-chat-react-native/issues/3878)) ([ad4e646](https://github.com/GetStream/stream-chat-react-native/commit/ad4e6466b684ee88510a34c367d05398f05b3acc))
* channel list swipable stuck state after unmount ([fcc5dfe](https://github.com/GetStream/stream-chat-react-native/commit/fcc5dfee8dcc4cee812bdd17e59cae41bf927777))
* gracefully handle empty arrays on poll preview label ([#3897](https://github.com/GetStream/stream-chat-react-native/issues/3897)) ([768b06c](https://github.com/GetStream/stream-chat-react-native/commit/768b06cd71e36c6e4a6aa072675fac1f5ff4b8c9))
* onerror ws lifecycle handling ([#3893](https://github.com/GetStream/stream-chat-react-native/issues/3893)) ([61922d7](https://github.com/GetStream/stream-chat-react-native/commit/61922d7335df20c51350d9fbaac364ab985514d9))
* stop dropping custom attachments on edit ([87b6c02](https://github.com/GetStream/stream-chat-react-native/commit/87b6c02da30c43c162cff66103f1aebc0c030902))
* stop dropping custom attachments on edit ([#3898](https://github.com/GetStream/stream-chat-react-native/issues/3898)) ([91f8991](https://github.com/GetStream/stream-chat-react-native/commit/91f899130cfb0b1d04a0743ec8406f50ff691c14))

## [9.10.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.10.0...v9.10.1) (2026-10-19)

### Bug Fixes

* differentiate host layers by id and self register ([#3862](https://github.com/GetStream/stream-chat-react-native/issues/3862)) ([88c8e53](https://github.com/GetStream/stream-chat-react-native/commit/88c8e53f6f2de1028bad2c3da7c4c316760e4c53))

### Refactors

* rn 0.88 and expo 58 upgrade ([#3864](https://github.com/GetStream/stream-chat-react-native/issues/3864)) ([42662cd](https://github.com/GetStream/stream-chat-react-native/commit/42662cdb1fce74776a534204e75ca36b5d9b7360))

## [9.10.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.9.4...v9.10.0) (2026-10-14)

### Features

* ai-components-js port ([#3856](https://github.com/GetStream/stream-chat-react-native/issues/3856)) ([0e8d49a](https://github.com/GetStream/stream-chat-react-native/commit/0e8d49af8993d2f2dc3ea3e5d2858217e0888317))

## [9.9.4](https://github.com/GetStream/stream-chat-react-native/compare/v9.9.3...v9.9.4) (2026-10-12)

### Bug Fixes

* remove bottom sheet pinned version ([#3849](https://github.com/GetStream/stream-chat-react-native/issues/3849)) ([b6a714b](https://github.com/GetStream/stream-chat-react-native/commit/b6a714b1fa4f2bd1ef30a1dd79421bb65c53d3e9))
* remove bottom sheet pinned version ([#3849](https://github.com/GetStream/stream-chat-react-native/issues/3849)) ([497d8c3](https://github.com/GetStream/stream-chat-react-native/commit/497d8c311b95cf2bd34b2c8ebe30ad8bfe81339b))

## [9.9.3](https://github.com/GetStream/stream-chat-react-native/compare/v9.9.2...v9.9.3) (2026-10-08)

### Bug Fixes

* bump flashlist in sample apps ([#3839](https://github.com/GetStream/stream-chat-react-native/issues/3839)) ([0285023](https://github.com/GetStream/stream-chat-react-native/commit/02850238f01bd0b28bc4c45c174f8c13563c7b6e))
* ctx menu failure and imperative closure edge cases ([#3844](https://github.com/GetStream/stream-chat-react-native/issues/3844)) ([4de08ed](https://github.com/GetStream/stream-chat-react-native/commit/4de08ed5cf34dfbd8812ba837111d938ac13eca9))
* widen endPoll type ([#3833](https://github.com/GetStream/stream-chat-react-native/issues/3833)) ([d12f687](https://github.com/GetStream/stream-chat-react-native/commit/d12f6876fe7be12d452d844d16793a81869e6f87))

## [9.9.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.9.1...v9.9.2) (2026-09-25)

### Bug Fixes

* **core:** show an empty message preview when there is nothing to describe ([#3827](https://github.com/GetStream/stream-chat-react-native/issues/3827)) ([1abca98](https://github.com/GetStream/stream-chat-react-native/commit/1abca98586f24645f9de89579ba72a916162a6a1)), closes [#3826](https://github.com/GetStream/stream-chat-react-native/issues/3826)
* introduce prop to prevent attachment picker rendering ([#3829](https://github.com/GetStream/stream-chat-react-native/issues/3829)) ([31bfe9c](https://github.com/GetStream/stream-chat-react-native/commit/31bfe9c77513dc725ced933e6c1f574df30efe5f))
* iPhone Duo / iOS 27 resizable-window readiness ([#3818](https://github.com/GetStream/stream-chat-react-native/issues/3818)) ([c51967a](https://github.com/GetStream/stream-chat-react-native/commit/c51967a5aa43d8fbd60cf1d4a826262b4df65685))

## [9.9.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.9.0...v9.9.1) (2026-09-16)

### Bug Fixes

* add optional separator above system messages ([#3810](https://github.com/GetStream/stream-chat-react-native/issues/3810)) ([709e78f](https://github.com/GetStream/stream-chat-react-native/commit/709e78f57327d418a42954a541ad2a9d9bba6dd8))
* add optional separator above system messages ([#3810](https://github.com/GetStream/stream-chat-react-native/issues/3810)) ([f7f830e](https://github.com/GetStream/stream-chat-react-native/commit/f7f830e92f56ec3ec9eb9e4380f4f0b2d1738758))

## [9.9.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.8.2...v9.9.0) (2026-09-15)

### Bug Fixes

* **android:** set the Kotlin jvmTarget without requiring the Kotlin G… ([#3799](https://github.com/GetStream/stream-chat-react-native/issues/3799)) ([cb145c7](https://github.com/GetStream/stream-chat-react-native/commit/cb145c70e652e10816bde777c673600a8e96b6cc))
* **android:** skip explicit Kotlin plugin when AGP registers the kotlin extension ([#3798](https://github.com/GetStream/stream-chat-react-native/issues/3798)) ([ca5692a](https://github.com/GetStream/stream-chat-react-native/commit/ca5692a23217b79c5ae84adb6986f562e09b736b))

### Features

* allow providing background color when transforming images with alpha channel to a format without it ([#3800](https://github.com/GetStream/stream-chat-react-native/issues/3800)) ([1d46a53](https://github.com/GetStream/stream-chat-react-native/commit/1d46a536e2c6391f15e38b0164c8b2154e689726))

## [9.8.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.8.1...v9.8.2) (2026-08-27)

### Bug Fixes

* disable LayoutAnimation in KeyboardCompatibleView ([#3789](https://github.com/GetStream/stream-chat-react-native/issues/3789)) ([3baccde](https://github.com/GetStream/stream-chat-react-native/commit/3baccdeb950ead49853673f70e6324ede1f23684))
* disable LayoutAnimation in KeyboardCompatibleView ([#3789](https://github.com/GetStream/stream-chat-react-native/issues/3789)) ([bf16ccc](https://github.com/GetStream/stream-chat-react-native/commit/bf16cccd49e95dc46725444a40d88948e5d0088a))

## [9.8.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.8.0...v9.8.1) (2026-08-27)

### Bug Fixes

* timeout on ios uploads on http 1.1 connection ([#3787](https://github.com/GetStream/stream-chat-react-native/issues/3787)) ([824818b](https://github.com/GetStream/stream-chat-react-native/commit/824818bf4daf71ddb152f707d4ff4d7aede4ead1))

### Refactors

* rn 0.87 compatibility ([#3786](https://github.com/GetStream/stream-chat-react-native/issues/3786)) ([a72b6b3](https://github.com/GetStream/stream-chat-react-native/commit/a72b6b35a974019e4496b44d3b9339a37e12b6c8))

## [9.8.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.6...v9.8.0) (2026-08-20)

### Features

* offline db encryption ([#3780](https://github.com/GetStream/stream-chat-react-native/issues/3780)) ([111e21a](https://github.com/GetStream/stream-chat-react-native/commit/111e21a94de0cedfb9ef535105d2885b976095c4))

## [9.7.6](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.5...v9.7.6) (2026-08-14)

### Bug Fixes

* provide a sensible way to disable sync limit ([#3775](https://github.com/GetStream/stream-chat-react-native/issues/3775)) ([50590e1](https://github.com/GetStream/stream-chat-react-native/commit/50590e126ff6fc7d1024beccd0a1d815a0bc4dd9))

### Performance Improvements

* introduce offline sync event limit ([#3773](https://github.com/GetStream/stream-chat-react-native/issues/3773)) ([3e56a09](https://github.com/GetStream/stream-chat-react-native/commit/3e56a09bd7acef8b4acbd0c1b69dd4f001697da5))

### Reverts

* Revert "chore: bump stream-chat-js" ([251eb79](https://github.com/GetStream/stream-chat-react-native/commit/251eb79067968f10d9b2f7d46f1dbf0be7b06287))
* Revert "perf: sync event count" ([eb1022e](https://github.com/GetStream/stream-chat-react-native/commit/eb1022e2550f53dd30ab0185daf53504deaa896f))

## [9.7.5](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.4...v9.7.5) (2026-08-10)

### Bug Fixes

* reconnection debounce refreshing issues ([#3765](https://github.com/GetStream/stream-chat-react-native/issues/3765)) ([7f08741](https://github.com/GetStream/stream-chat-react-native/commit/7f08741adf7306a9ec40188b9f146d32fe49688a))
* recover db gracefully on errors ([#3764](https://github.com/GetStream/stream-chat-react-native/issues/3764)) ([e8c917c](https://github.com/GetStream/stream-chat-react-native/commit/e8c917c05a0567a9b0d3f60e5e7c5e9763d948b4))

## [9.7.4](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.3...v9.7.4) (2026-08-07)

### Bug Fixes

* advanced theming of message (myMessageTheme) ([#3759](https://github.com/GetStream/stream-chat-react-native/issues/3759)) ([58b3dbe](https://github.com/GetStream/stream-chat-react-native/commit/58b3dbe25d0a150f4602fbeddc315513eec5c726)), closes [#3755](https://github.com/GetStream/stream-chat-react-native/issues/3755)

## [9.7.3](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.2...v9.7.3) (2026-08-06)

### Bug Fixes

* expo clipboard and extend with cb api ([#3758](https://github.com/GetStream/stream-chat-react-native/issues/3758)) ([2534581](https://github.com/GetStream/stream-chat-react-native/commit/253458114aa1bd23b17ad3a920813ce6149e6388))
* missing poster image bailing on thumbnails ([#3754](https://github.com/GetStream/stream-chat-react-native/issues/3754)) ([e1b8966](https://github.com/GetStream/stream-chat-react-native/commit/e1b8966061ea40e83b246591185fe861beb0af67))

## [9.7.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.1...v9.7.2) (2026-07-31)

### Bug Fixes

* segmented reactions on press ([#3746](https://github.com/GetStream/stream-chat-react-native/issues/3746)) ([d8d8a1c](https://github.com/GetStream/stream-chat-react-native/commit/d8d8a1cf69891e951964790e72c54c3710c34388))

## [9.7.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.7.0...v9.7.1) (2026-07-23)

### Bug Fixes

* guard against bogus `measureInWindow` values ([#3739](https://github.com/GetStream/stream-chat-react-native/issues/3739)) ([edad79f](https://github.com/GetStream/stream-chat-react-native/commit/edad79fe6d1caabcae3fd72db4c9b75b7c0498f0))

## [9.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.6.1...v9.7.0) (2026-07-17)

### Bug Fixes

* allow moving text inside message content ([#3723](https://github.com/GetStream/stream-chat-react-native/issues/3723)) ([dbecc8e](https://github.com/GetStream/stream-chat-react-native/commit/dbecc8ef6d12506cd1a9fcbd3db6a7c15dcc862d))
* export missing base UI components and correct stale JSDoc/comments ([#3730](https://github.com/GetStream/stream-chat-react-native/issues/3730)) ([0a38205](https://github.com/GetStream/stream-chat-react-native/commit/0a38205cf9a19331a8f1fae2e976aa6ad610e032)), closes [GetStream/docs-content#1435](https://github.com/GetStream/docs-content/issues/1435)
* export OutputButtons from the SDK ([#3727](https://github.com/GetStream/stream-chat-react-native/issues/3727)) ([eb94ff8](https://github.com/GetStream/stream-chat-react-native/commit/eb94ff8d3832ecbd8c8ff4eb93197d6bc0f20db5))
* theming fixes (avatar, reaction pill, force message alignment) ([#3728](https://github.com/GetStream/stream-chat-react-native/issues/3728)) ([a740c7a](https://github.com/GetStream/stream-chat-react-native/commit/a740c7a641e205edff116736e5236838af2a8cae))
* yarn workspaces ci issues ([#3724](https://github.com/GetStream/stream-chat-react-native/issues/3724)) ([d786211](https://github.com/GetStream/stream-chat-react-native/commit/d786211b659f457e34001765614582587f9690ae)), closes [#3717](https://github.com/GetStream/stream-chat-react-native/issues/3717)

### Features

* allow custom icons ([#3731](https://github.com/GetStream/stream-chat-react-native/issues/3731)) ([230cfa1](https://github.com/GetStream/stream-chat-react-native/commit/230cfa104d616f3753dc06bbe34640fd20868f15))

## [9.6.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.6.0...v9.6.1) (2026-07-09)

### Bug Fixes

* add optional toggling between keyboard and picker ([#3712](https://github.com/GetStream/stream-chat-react-native/issues/3712)) ([8cae158](https://github.com/GetStream/stream-chat-react-native/commit/8cae158f9178de4c3fe7af27b44635b35de66124))
* context menu scrollability ([#3719](https://github.com/GetStream/stream-chat-react-native/issues/3719)) ([eccc660](https://github.com/GetStream/stream-chat-react-native/commit/eccc660e85ad65882818287240fff18509229851))
* disappearing context menu ([#3714](https://github.com/GetStream/stream-chat-react-native/issues/3714)) ([8971bef](https://github.com/GetStream/stream-chat-react-native/commit/8971bef28bcb813fb99bd3837d9d0a62db20f1ca))
* keyboard jump on samsung non edge-to-edge devices ([#3718](https://github.com/GetStream/stream-chat-react-native/issues/3718)) ([07e5554](https://github.com/GetStream/stream-chat-react-native/commit/07e555400a15fd2ac6ae057e00a417f94c03b47f))
* orientation awareness in bottom sheet ([#3711](https://github.com/GetStream/stream-chat-react-native/issues/3711)) ([372255a](https://github.com/GetStream/stream-chat-react-native/commit/372255a1fea86b2c68eba64d6402f030dc055faf))
* restore release automation token and backfill missing changelog ([#3717](https://github.com/GetStream/stream-chat-react-native/issues/3717)) ([df611bb](https://github.com/GetStream/stream-chat-react-native/commit/df611bb5025a0065b7244a36549105a465d8dfcc))
* the MessageComposerTrailingView slot moved to same row as input … ([#3716](https://github.com/GetStream/stream-chat-react-native/issues/3716)) ([a9a54ab](https://github.com/GetStream/stream-chat-react-native/commit/a9a54ab374cb82f2ac645d2b7caea393801c5e8b))
* thread_manager reload before activation ([#3720](https://github.com/GetStream/stream-chat-react-native/issues/3720)) ([2ff90d5](https://github.com/GetStream/stream-chat-react-native/commit/2ff90d518a2d6cb2f961bbb8b2c4f0853da80f23))

### Performance Improvements

* resize video thumbnails ([#3713](https://github.com/GetStream/stream-chat-react-native/issues/3713)) ([9e9fccd](https://github.com/GetStream/stream-chat-react-native/commit/9e9fccd9b5166248080cf112b90a6e12922e4764))

## [9.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.5.2...v9.6.0) (2026-07-03)

- feat: localized unread count ([#3679](https://github.com/GetStream/stream-chat-react-native/pull/3679))
- fix: expose default native handlers ([#3704](https://github.com/GetStream/stream-chat-react-native/pull/3704))

## [9.5.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.5.1...v9.5.2) (2026-07-03)

- perf: prevent recycling remounting in MessageContent descendants ([#3696](https://github.com/GetStream/stream-chat-react-native/pull/3696))
- perf: optimize recycling item type resolution ([#3697](https://github.com/GetStream/stream-chat-react-native/pull/3697))
- fix: draw distance regression ([#3699](https://github.com/GetStream/stream-chat-react-native/pull/3699))
- fix: support expo-media-library 56.0.5+ ([#3700](https://github.com/GetStream/stream-chat-react-native/pull/3700))

## [9.5.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.5.0...v9.5.1) (2026-07-02)

- fix: prevent upload for files above size limit ([#3686](https://github.com/GetStream/stream-chat-react-native/pull/3686))
- fix: member label doesn't overlap with user pictures in channel avatar 2xl ([#3687](https://github.com/GetStream/stream-chat-react-native/pull/3687))
- fix: channel details edit button padding ([#3685](https://github.com/GetStream/stream-chat-react-native/pull/3685))
- fix: don't exclude user from online member count; use watcher_count ([#3688](https://github.com/GetStream/stream-chat-react-native/pull/3688))
- fix: build error with image resizer installed ([#3690](https://github.com/GetStream/stream-chat-react-native/pull/3690))
- fix: gallery video seeking ([#3691](https://github.com/GetStream/stream-chat-react-native/pull/3691))
- fix: generate thumbnails for ph assets without asset download ([#3689](https://github.com/GetStream/stream-chat-react-native/pull/3689))
- fix: pinned message translations in channel details ([#3692](https://github.com/GetStream/stream-chat-react-native/pull/3692))
- fix: suppress upload cancelled notification for async uploads ([#3693](https://github.com/GetStream/stream-chat-react-native/pull/3693))

## [9.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.4.0...v9.5.0) (2026-06-29)

- fix: destructive channel actions dialog ([#3666](https://github.com/GetStream/stream-chat-react-native/pull/3666))
- chore: remove duplicate screen headers from expo app ([#3667](https://github.com/GetStream/stream-chat-react-native/pull/3667))
- feat: add search bar for members list in channel details ([#3668](https://github.com/GetStream/stream-chat-react-native/pull/3668))
- fix(a11y): focus inputs on enter and page transitions ([#3671](https://github.com/GetStream/stream-chat-react-native/pull/3671))
- chore: update a11y skill ([#3672](https://github.com/GetStream/stream-chat-react-native/pull/3672))
- fix: respect command sorting coming from dashboard ([#3673](https://github.com/GetStream/stream-chat-react-native/pull/3673))
- perf: screen reader queries ([#3674](https://github.com/GetStream/stream-chat-react-native/pull/3674))
- perf: gallery virtualization ([#3675](https://github.com/GetStream/stream-chat-react-native/pull/3675))
- chore: move check and sample distribution runners to self hosted ([#3676](https://github.com/GetStream/stream-chat-react-native/pull/3676))
- fix: core ui component alignment fixes ([#3677](https://github.com/GetStream/stream-chat-react-native/pull/3677))
- refactor: channel details cleanup ([#3669](https://github.com/GetStream/stream-chat-react-native/pull/3669))
- fix: online indicator misaligned for 2xl avatar ([#3678](https://github.com/GetStream/stream-chat-react-native/pull/3678))
- chore: bump stream-chat-js to latest ([#3681](https://github.com/GetStream/stream-chat-react-native/pull/3681))

## [9.4.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.3.1...v9.4.0) (2026-06-17)

- fix: downgrade rngh ([#3641](https://github.com/GetStream/stream-chat-react-native/pull/3641))
- feat: channel info screens ([#3590](https://github.com/GetStream/stream-chat-react-native/pull/3590))
- fix: context menu extra padding ([#3644](https://github.com/GetStream/stream-chat-react-native/pull/3644))
- fix: poll style fixes ([#3645](https://github.com/GetStream/stream-chat-react-native/pull/3645))
- fix: audio attachment style edge cases ([#3646](https://github.com/GetStream/stream-chat-react-native/pull/3646))
- chore: update sample app icon ([#3647](https://github.com/GetStream/stream-chat-react-native/pull/3647))
- fix: use client mandated composer queue ([#3648](https://github.com/GetStream/stream-chat-react-native/pull/3648))
- fix: nitro sound audio recording ([#3649](https://github.com/GetStream/stream-chat-react-native/pull/3649))
- fix: revert nitro sound to 0.2.9 ([#3650](https://github.com/GetStream/stream-chat-react-native/pull/3650))
- feat: pinned channels design ([#3651](https://github.com/GetStream/stream-chat-react-native/pull/3651))
- fix: variety ui design edge cases ([#3653](https://github.com/GetStream/stream-chat-react-native/pull/3653))
- fix: pin channel action order ([#3655](https://github.com/GetStream/stream-chat-react-native/pull/3655))
- fix: support custom channel preview username text ([#3654](https://github.com/GetStream/stream-chat-react-native/pull/3654))
- feat: enhanced mentions ([#3631](https://github.com/GetStream/stream-chat-react-native/pull/3631))
- feat: channel details navigational screens ([#3652](https://github.com/GetStream/stream-chat-react-native/pull/3652))
- perf: gallery perf improvements ([#3662](https://github.com/GetStream/stream-chat-react-native/pull/3662))

## [9.3.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.3.0...v9.3.1) (2026-06-10)

- chore(yarn): migrate to Yarn 4 + native workspaces ([#3594](https://github.com/GetStream/stream-chat-react-native/pull/3594))
- fix: switch to `npm` actions with `--no-workspaces` ([#3622](https://github.com/GetStream/stream-chat-react-native/pull/3622))
- perf: short circuit removal of redundant views ([#3623](https://github.com/GetStream/stream-chat-react-native/pull/3623))
- fix: on selection change issues ([#3624](https://github.com/GetStream/stream-chat-react-native/pull/3624))
- perf: message content styles and perf scripts ([#3626](https://github.com/GetStream/stream-chat-react-native/pull/3626))
- fix: a11y actionable items fixes ([#3628](https://github.com/GetStream/stream-chat-react-native/pull/3628))
- chore: rn 0.85 upgrade of SampleApp and rngh 3 support ([#3629](https://github.com/GetStream/stream-chat-react-native/pull/3629))
- fix: revert reanimated version ([#3630](https://github.com/GetStream/stream-chat-react-native/pull/3630))
- fix: a11y continuous improvements ([#3632](https://github.com/GetStream/stream-chat-react-native/pull/3632))
- fix: a11y follow up fixes ([#3634](https://github.com/GetStream/stream-chat-react-native/pull/3634))
- fix: android flicker on a11y tree traversal ([#3635](https://github.com/GetStream/stream-chat-react-native/pull/3635))
- fix: expo ui bottom sheet synchronization issues ([#3636](https://github.com/GetStream/stream-chat-react-native/pull/3636))
- fix: patch rngh with potential pressability fix ([#3637](https://github.com/GetStream/stream-chat-react-native/pull/3637))

## [9.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.2.2...v9.3.0) (2026-05-26)

- fix: patch expo-audio to allow seeking on android ([#3610](https://github.com/GetStream/stream-chat-react-native/pull/3610))
- feat: add Arabic (ar) language support ([#3488](https://github.com/GetStream/stream-chat-react-native/pull/3488))
- fix: message gallery overflow styles ([#3615](https://github.com/GetStream/stream-chat-react-native/pull/3615))
- fix: patch flashlist autoscroll behaviour ([#3614](https://github.com/GetStream/stream-chat-react-native/pull/3614))
- feat: svg aware images ([#3616](https://github.com/GetStream/stream-chat-react-native/pull/3616))
- fix: autoscrolling while ctx menu is active ([#3617](https://github.com/GetStream/stream-chat-react-native/pull/3617))

## [9.2.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.2.1...v9.2.2) (2026-05-19)

- fix: flashlist disappearing items ([#3600](https://github.com/GetStream/stream-chat-react-native/pull/3600))
- fix: flash list scroll to behaviour ([#3602](https://github.com/GetStream/stream-chat-react-native/pull/3602))
- fix: stop replaying audio on expo when seeing to 0 ([#3603](https://github.com/GetStream/stream-chat-react-native/pull/3603))
- fix: remove keyboard controller remnants ([#3605](https://github.com/GetStream/stream-chat-react-native/pull/3605))
- fix: respect topInset on bottom sheet once again ([#3606](https://github.com/GetStream/stream-chat-react-native/pull/3606))

## [9.2.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.2.0...v9.2.1) (2026-05-15)

- chore: predefined filter support for offline mode ([#3595](https://github.com/GetStream/stream-chat-react-native/pull/3595))
- fix: design ux improvements ([#3596](https://github.com/GetStream/stream-chat-react-native/pull/3596))
- fix: predefined filters sorting ([#3597](https://github.com/GetStream/stream-chat-react-native/pull/3597))

## [9.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.1.3...v9.2.0) (2026-05-13)

- feat(a11y): Accessibility foundation ([#3583](https://github.com/GetStream/stream-chat-react-native/pull/3583))
- feat: extended accessibility options ([#3587](https://github.com/GetStream/stream-chat-react-native/pull/3587))
- docs: refresh README cover image and remove stale screenshots ([#3589](https://github.com/GetStream/stream-chat-react-native/pull/3589))
- feat: snackbar notifications ([#3588](https://github.com/GetStream/stream-chat-react-native/pull/3588))
- fix: notification styles and default icons ([#3591](https://github.com/GetStream/stream-chat-react-native/pull/3591))

## [9.1.3](https://github.com/GetStream/stream-chat-react-native/compare/v9.1.2...v9.1.3) (2026-05-05)

- fix: video thumbnail loading ([#3584](https://github.com/GetStream/stream-chat-react-native/pull/3584))
- fix: bump stream-chat to fix commands regression ([#3585](https://github.com/GetStream/stream-chat-react-native/pull/3585))

## [9.1.2](https://github.com/GetStream/stream-chat-react-native/compare/v9.1.1...v9.1.2) (2026-04-30)

- fix: unique reactions memoization ([#3577](https://github.com/GetStream/stream-chat-react-native/pull/3577))
- chore: update github actions to latest versions ([#3579](https://github.com/GetStream/stream-chat-react-native/pull/3579))
- fix: commands flow when interacting with other composer elements ([#3570](https://github.com/GetStream/stream-chat-react-native/pull/3570))

## [9.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.1.0...v9.1.1) (2026-04-28)

- fix: reanimated 4.3.0 attachment preview list ([#3569](https://github.com/GetStream/stream-chat-react-native/pull/3569))
- fix: podspecPath warning ([#3574](https://github.com/GetStream/stream-chat-react-native/pull/3574))

## [9.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v9.0.1...v9.1.0) (2026-04-24)

- refactor(tests): migrate test suite and mock-builders to TypeScript ([#3562](https://github.com/GetStream/stream-chat-react-native/pull/3562))
- fix: add missing translation keys ([#3565](https://github.com/GetStream/stream-chat-react-native/pull/3565))
- feat: track attachment uploads outside of message composer - in progress ([#3527](https://github.com/GetStream/stream-chat-react-native/pull/3527))
- feat: native multipart upload ([#3566](https://github.com/GetStream/stream-chat-react-native/pull/3566))

## [9.0.1](https://github.com/GetStream/stream-chat-react-native/compare/v9.0.0...v9.0.1) (2026-04-17)

- fix: message reply border in RTL mode ([#3555](https://github.com/GetStream/stream-chat-react-native/pull/3555))
- refactor: remove dead MessageMenu and finish useAudioPlayer rename ([#3556](https://github.com/GetStream/stream-chat-react-native/pull/3556))
- docs: add AI-agent migration guide for v8 → v9 ([#3557](https://github.com/GetStream/stream-chat-react-native/pull/3557))
- chore: customizability of context menu ([#3558](https://github.com/GetStream/stream-chat-react-native/pull/3558))
- fix: pagination breaks if first/last message is shadowed ([#3559](https://github.com/GetStream/stream-chat-react-native/pull/3559))

## [9.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.12.0...v9.0.0) (2026-04-16)

`V9.0.0` is finally here ! 🚀 

**Important changes:**

  - **Complete design overhaul**: V9 introduces a full visual redesign across the SDK, including the message list, channel list, composer, and overall chat experience.
  - **Redesigned message contextual menu**: The message overlay and contextual menu system were reworked to provide a more modern and customizable foundation for message actions, reactions, and related interactions.
  - **`WithComponents` customization model**: V9 expands and standardizes top-level component overrides through `WithComponents`, making SDK customization more consistent and easier to manage.
  - **New design token system**: V9 introduces a new token-based theming model built around `primitives`, `foundations`, `components`, and `semantics`.
  - **New Architecture only**: V9 now supports React Native’s New Architecture exclusively.

For more details, see the [V9 docs](https://getstream.io/chat/docs/sdk/react-native/v9/), the [migration guide](https://getstream.io/chat/docs/sdk/react-native/v9/basics/upgrading-from-v8/), [migration guide for AI Coding Agents](https://github.com/GetStream/stream-chat-react-native/blob/develop/ai-docs/ai-migration.md), and the [theming docs](https://getstream.io/chat/docs/sdk/react-native/v9/customization/theming/).

## [8.12.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.11.0...v8.12.0) (2025-12-18)

- feat: issue sending message and edit message when moderation bounced it and add blocked component ([#3323](https://github.com/GetStream/stream-chat-react-native/pull/3323))
- fix: performance improvement for message list render item ([#3306](https://github.com/GetStream/stream-chat-react-native/pull/3306))

## [8.11.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.10.1...v8.11.0) (2025-12-15)

- feat: add attachment picker handle theme ([#3317](https://github.com/GetStream/stream-chat-react-native/pull/3317))
- feat: manage audio centrally in the SDK ([#3288](https://github.com/GetStream/stream-chat-react-native/pull/3288))
- fix(message-action-handlers): copy translated message ([#3325](https://github.com/GetStream/stream-chat-react-native/pull/3325))
- fix: trusted package releases ([#3326](https://github.com/GetStream/stream-chat-react-native/pull/3326))

## [8.10.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.10.0...v8.10.1) (2025-12-05)

- fix: theme not getting applied to attachment picker flatlist ([#3307](https://github.com/GetStream/stream-chat-react-native/pull/3307))
- test: update snapshots for message input component ([#3309](https://github.com/GetStream/stream-chat-react-native/pull/3309))
- fix: broken poll vote casting with react compiler ([#3308](https://github.com/GetStream/stream-chat-react-native/pull/3308))
- fix: preSendMessageRequest type ([#3313](https://github.com/GetStream/stream-chat-react-native/pull/3313))

## [8.10.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.9.2...v8.10.0) (2025-11-28)

- fix: change message info bottom sheet modal ([#3302](https://github.com/GetStream/stream-chat-react-native/pull/3302))
- feat: add support for ephemeral channels ([#3301](https://github.com/GetStream/stream-chat-react-native/pull/3301))

## [8.9.2](https://github.com/GetStream/stream-chat-react-native/compare/v8.9.1...v8.9.2) (2025-11-25)

- fix: image gallery image gallery photos reversed issue ([#3297](https://github.com/GetStream/stream-chat-react-native/pull/3297))

## [8.9.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.9.0...v8.9.1) (2025-11-23)

- fix: swipability regression ([#3295](https://github.com/GetStream/stream-chat-react-native/pull/3295))

## [8.9.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.8.1...v8.9.0) (2025-11-21)

- feat: enable react compiler in the Sample and Expo app ([#3279](https://github.com/GetStream/stream-chat-react-native/pull/3279))
- fix: export hooks and add message info read and delivery UI ([#3291](https://github.com/GetStream/stream-chat-react-native/pull/3291))
- fix: update stream-chat version to 9.26.0 ([#3292](https://github.com/GetStream/stream-chat-react-native/pull/3292))
- chore(deps-dev): bump @react-native-community/cli from 19.1.1 to 19.1.2 in /examples/TypeScriptMessaging ([#3290](https://github.com/GetStream/stream-chat-react-native/pull/3290))
- perf: prevent unmounting `MessageBubble` when STR happens ([#3281](https://github.com/GetStream/stream-chat-react-native/pull/3281))

## [8.8.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.8.0...v8.8.1) (2025-11-13)

- fix: crash around audio attachment upload preview in draft mode ([#3280](https://github.com/GetStream/stream-chat-react-native/pull/3280))
- chore(deps-dev): bump @react-native-community/cli from 19.1.1 to 19.1.2 in /examples/SampleApp ([#3284](https://github.com/GetStream/stream-chat-react-native/pull/3284))
- chore: removed SafeAreaView legacy package usage + fixed the issue wi… ([#3282](https://github.com/GetStream/stream-chat-react-native/pull/3282))

## [8.8.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.7.0...v8.8.0) (2025-11-03)

- fix: image tap functionality on android ([#3272](https://github.com/GetStream/stream-chat-react-native/pull/3272))
- fix: use native stack navigator and broken navigate call ([#3275](https://github.com/GetStream/stream-chat-react-native/pull/3275))
- feat: optional support for react-native-nitro-sound ([#3271](https://github.com/GetStream/stream-chat-react-native/pull/3271))
- feat: show delivery status and read status on the message and channel preview ([#3258](https://github.com/GetStream/stream-chat-react-native/pull/3258))

## [8.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.6.2...v8.7.0) (2025-10-24)

- feat: add optional support of delete message for me ([#3246](https://github.com/GetStream/stream-chat-react-native/pull/3246))
- fix: regression due to scaleX for individual images ([#3261](https://github.com/GetStream/stream-chat-react-native/pull/3261))
- fix: respect max file size config for pick image API ([#3262](https://github.com/GetStream/stream-chat-react-native/pull/3262))
- fix: stop the loading state of the image when image fails to load ([#3264](https://github.com/GetStream/stream-chat-react-native/pull/3264))
- fix: add delete for me action type ([#3267](https://github.com/GetStream/stream-chat-react-native/pull/3267))
- fix: make camera roll usage optional using a channel prop ([#3263](https://github.com/GetStream/stream-chat-react-native/pull/3263))
- fix: move the default saveFile and deleteFile api to use legacy expo-file-system ([#3268](https://github.com/GetStream/stream-chat-react-native/pull/3268))

## [8.6.2](https://github.com/GetStream/stream-chat-react-native/compare/v8.6.1...v8.6.2) (2025-10-16)

- perf: `MessageList` livestreaming improvements ([#3244](https://github.com/GetStream/stream-chat-react-native/pull/3244))
- fix: pagination breaking during pruning ([#3254](https://github.com/GetStream/stream-chat-react-native/pull/3254))
- fix: disable progress seek animation on android as aac not supported ([#3256](https://github.com/GetStream/stream-chat-react-native/pull/3256))

## [8.6.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.6.0...v8.6.1) (2025-10-15)

- fix: issue with playing audio multiple times after recording ([#3251](https://github.com/GetStream/stream-chat-react-native/pull/3251))
- fix: add expo PN entitelments on app.json ([#3253](https://github.com/GetStream/stream-chat-react-native/pull/3253))

## [8.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.5.2...v8.6.0) (2025-10-13)

- perf: re-render issue in the useFetchReactions hook ([#3233](https://github.com/GetStream/stream-chat-react-native/pull/3233))
- fix: respect read events for unread notification display in Message Lists ([#3234](https://github.com/GetStream/stream-chat-react-native/pull/3234))
- chore: add AGENTS.md file ([#3237](https://github.com/GetStream/stream-chat-react-native/pull/3237))
- fix: audio player init issue and replay issue after position reset ([#3236](https://github.com/GetStream/stream-chat-react-native/pull/3236))
- fix: keep editing message composer with up-to-date edited message reference ([#3242](https://github.com/GetStream/stream-chat-react-native/pull/3242))
- fix: image gallery animation and wrong indexing ([#3241](https://github.com/GetStream/stream-chat-react-native/pull/3241))
- feat: expo sample app 54 upgrade, pn setup and login user flow ([#3238](https://github.com/GetStream/stream-chat-react-native/pull/3238))
- fix: export useAudioController from the SDK ([#3243](https://github.com/GetStream/stream-chat-react-native/pull/3243))
- fix: handle react-native-safe-area-context optionally for RN version >=0.81 ([#3239](https://github.com/GetStream/stream-chat-react-native/pull/3239))
- feat: add video playing optional capability through expo-av ([#3248](https://github.com/GetStream/stream-chat-react-native/pull/3248))
- fix: remove setters from use audio controller ([#3249](https://github.com/GetStream/stream-chat-react-native/pull/3249))

## [8.5.2](https://github.com/GetStream/stream-chat-react-native/compare/v8.5.1...v8.5.2) (2025-09-30)

- chore: update sdk size ([#3220](https://github.com/GetStream/stream-chat-react-native/pull/3220))
- fix: regression in group styles condition for message after date separators ([#3222](https://github.com/GetStream/stream-chat-react-native/pull/3222))
- fix: component paths ([#3223](https://github.com/GetStream/stream-chat-react-native/pull/3223))
- fix: expo audio crash with options been passed to prepareToRecordAsync ([#3230](https://github.com/GetStream/stream-chat-react-native/pull/3230))

## [8.5.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.5.0...v8.5.1) (2025-09-16)

- fix: list item row render in markdown as a View component ([#3208](https://github.com/GetStream/stream-chat-react-native/pull/3208))
- perf: implement raf coalesced value ([#3211](https://github.com/GetStream/stream-chat-react-native/pull/3211))
- fix: optionally render attachment picker as per media library availability ([#3218](https://github.com/GetStream/stream-chat-react-native/pull/3218))

## [8.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.4.0...v8.5.0) (2025-08-28)

- fix: regression in theme default value colors ([#3203](https://github.com/GetStream/stream-chat-react-native/pull/3203))
- fix: message input focus responsiveness ([#3202](https://github.com/GetStream/stream-chat-react-native/pull/3202))
- fix: upgrade stream-chat version to 9.17.0 ([#3197](https://github.com/GetStream/stream-chat-react-native/pull/3197))
- fix: add support for calendar format in dayjsLocaleConfigForLanguage of Streami18nOptions ([#3205](https://github.com/GetStream/stream-chat-react-native/pull/3205))
- feat: add toast component to sample app to handle client notifications ([#3204](https://github.com/GetStream/stream-chat-react-native/pull/3204))

## [8.4.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.3.3...v8.4.0) (2025-08-22)

- chore: RN 0.80 compatibility ([#3125](https://github.com/GetStream/stream-chat-react-native/pull/3125))
- feat: optionally override TextInput inside AutoCompleteInput completely using props ([#3198](https://github.com/GetStream/stream-chat-react-native/pull/3198))
- fix: remove inverted list android workaround ([#3199](https://github.com/GetStream/stream-chat-react-native/pull/3199))
- feat: add custom swipe action handler ([#3200](https://github.com/GetStream/stream-chat-react-native/pull/3200))
- fix: message list sub components props ([#3201](https://github.com/GetStream/stream-chat-react-native/pull/3201))

## [8.3.3](https://github.com/GetStream/stream-chat-react-native/compare/v8.3.2...v8.3.3) (2025-08-07)

- fix: make the sdk and sample apps react-native-reanimated v4 compatible ([#3192](https://github.com/GetStream/stream-chat-react-native/pull/3192))

## [8.3.2](https://github.com/GetStream/stream-chat-react-native/compare/v8.3.1...v8.3.2) (2025-08-05)

- fix: auto scroll to bottom when the message was deleted or removed from the list ([#3187](https://github.com/GetStream/stream-chat-react-native/pull/3187))

## [8.3.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.3.0...v8.3.1) (2025-07-30)

- fix: update the stream-chat version to 9.13.0 ([#3182](https://github.com/GetStream/stream-chat-react-native/pull/3182))

## [8.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.2.0...v8.3.0) (2025-07-29)

- feat: add static and live locations support ([#3173](https://github.com/GetStream/stream-chat-react-native/pull/3173))
- fix: duplicate command injection issue when commands added in message ([#3179](https://github.com/GetStream/stream-chat-react-native/pull/3179))

## [8.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.1.1...v8.2.0) (2025-07-23)

- fix: add thread prop in channel component in channel screen to sync state ([#3170](https://github.com/GetStream/stream-chat-react-native/pull/3170))
- feat: add a way to override query channels ([#3176](https://github.com/GetStream/stream-chat-react-native/pull/3176))

## [8.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v8.1.0...v8.1.1) (2025-07-11)

- fix: remove docusaurus folder ([#3163](https://github.com/GetStream/stream-chat-react-native/pull/3163))
- fix: include size in response so that LLC can recognise media library uploads as file reference ([#3165](https://github.com/GetStream/stream-chat-react-native/pull/3165))
- fix: update pod lock files and yark lock and stream chat to 9.11.0 ([#3166](https://github.com/GetStream/stream-chat-react-native/pull/3166))

## [8.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v8.0.0...v8.1.0) (2025-07-09)

### Features

- add reminders implementation ([#3141](https://github.com/GetStream/stream-chat-react-native/issues/3141)) ([11c3307](https://github.com/GetStream/stream-chat-react-native/commit/11c33075954be074a702ac84a96c83b6e299b9b5))

### Bug Fixes

- add export for message composer api context ([#3153](https://github.com/GetStream/stream-chat-react-native/issues/3153)) ([ed4d6ae](https://github.com/GetStream/stream-chat-react-native/commit/ed4d6aed3074d42b9b2124a598f7df90d33bcbaf))
- add missing translations export from the SDK ([#3146](https://github.com/GetStream/stream-chat-react-native/issues/3146)) ([f526037](https://github.com/GetStream/stream-chat-react-native/commit/f5260370cbf439ae9be43cb8795cd0fee37b79fc))
- add reaction button bg theme for filled and unfilled case ([#3147](https://github.com/GetStream/stream-chat-react-native/issues/3147)) ([6541b5e](https://github.com/GetStream/stream-chat-react-native/commit/6541b5e8bae2e26f94ef02a7f5c8a5d17ca6a910))
- channel preview message display in channel preview ([#3143](https://github.com/GetStream/stream-chat-react-native/issues/3143)) ([1452240](https://github.com/GetStream/stream-chat-react-native/commit/145224000d11c48e7669aa1930a684e3eccb4fd5))
- thread messages not being autoscrolled on initial load ([#3158](https://github.com/GetStream/stream-chat-react-native/issues/3158)) ([7ff1c06](https://github.com/GetStream/stream-chat-react-native/commit/7ff1c067ad19b9098dee333c48eee7d062d528e0))
- unread underlay display for own messages ([#3145](https://github.com/GetStream/stream-chat-react-native/issues/3145)) ([a6d7dd3](https://github.com/GetStream/stream-chat-react-native/commit/a6d7dd39208e71f2e1805d316692d3f36d2b1307))

## [8.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v7.2.1...v8.0.0) (2025-06-26)

### ⚠ BREAKING CHANGES

- V7 release candidate

- chore: add rc channel

- fix: typo in branch name
- Release V7

- chore: remove dryRun

- chore: bump stream-chat version to latest rc

- chore: bump stream-chat to latest

### Features

- v8 ([#3137](https://github.com/GetStream/stream-chat-react-native/issues/3137)) ([c8b8b71](https://github.com/GetStream/stream-chat-react-native/commit/c8b8b716634f34dfa883cc878596143626294520)), closes [#3085](https://github.com/GetStream/stream-chat-react-native/issues/3085) [#2993](https://github.com/GetStream/stream-chat-react-native/issues/2993) [#3000](https://github.com/GetStream/stream-chat-react-native/issues/3000) [#3005](https://github.com/GetStream/stream-chat-react-native/issues/3005) [#3010](https://github.com/GetStream/stream-chat-react-native/issues/3010) [#3050](https://github.com/GetStream/stream-chat-react-native/issues/3050) [#3061](https://github.com/GetStream/stream-chat-react-native/issues/3061) [#3073](https://github.com/GetStream/stream-chat-react-native/issues/3073) [#3072](https://github.com/GetStream/stream-chat-react-native/issues/3072)

### [7.2.1](https://github.com/GetStream/stream-chat-react-native/compare/v7.2.0...v7.2.1) (2025-06-26)

### Bug Fixes

- android 35 keyboard issues ([#3134](https://github.com/GetStream/stream-chat-react-native/issues/3134)) ([241d1db](https://github.com/GetStream/stream-chat-react-native/commit/241d1db886fb85b5397f1ebde2e8d7a76c85abeb))
- properly set minIndexForVisible ([#3136](https://github.com/GetStream/stream-chat-react-native/issues/3136)) ([857d220](https://github.com/GetStream/stream-chat-react-native/commit/857d2203559bf093be61c45a019d7e96ff9fd10b))

## [7.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v7.1.2...v7.2.0) (2025-06-23)

### Features

- add support for `expo-audio` ([#3126](https://github.com/GetStream/stream-chat-react-native/issues/3126)) ([e1f555f](https://github.com/GetStream/stream-chat-react-native/commit/e1f555fc4a59bf7514332bf0ba724c49a98288c1))

### [7.1.2](https://github.com/GetStream/stream-chat-react-native/compare/v7.1.1...v7.1.2) (2025-06-23)

### Bug Fixes

- android crash during sharing larger media ([96e4cc2](https://github.com/GetStream/stream-chat-react-native/commit/96e4cc26c4724e260148223eb8d501ea042e27cd))
- prefer local uri when sharing if there ([#3118](https://github.com/GetStream/stream-chat-react-native/issues/3118)) ([0ecee49](https://github.com/GetStream/stream-chat-react-native/commit/0ecee49cf6996874b076b82a816542a707b5b825))
- remove unwanted styles ([#3111](https://github.com/GetStream/stream-chat-react-native/issues/3111)) ([41940f0](https://github.com/GetStream/stream-chat-react-native/commit/41940f01e39ecf3b17796376948fcda1a3d4febd))
- visibility of unread notification and underlay in certain scenarios ([#3119](https://github.com/GetStream/stream-chat-react-native/issues/3119)) ([69bbbe6](https://github.com/GetStream/stream-chat-react-native/commit/69bbbe6a9363fdd75c4beae6f652628dd2525731))

### [7.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v7.1.0...v7.1.1) (2025-05-30)

### Bug Fixes

- add filled and unfilled bg color theme properties for ReactionListBottom ([#3100](https://github.com/GetStream/stream-chat-react-native/issues/3100)) ([7289934](https://github.com/GetStream/stream-chat-react-native/commit/72899343213aeec1f71a6b6b9890de566b9bfa10))
- bump stream-chat version as a fix for type issues ([#3106](https://github.com/GetStream/stream-chat-react-native/issues/3106)) ([efd080a](https://github.com/GetStream/stream-chat-react-native/commit/efd080a6cd80d91fed6e05cc3c94d9db7f8bd7f7))

### Performance Improvements

- image gallery rendering improvements ([#3108](https://github.com/GetStream/stream-chat-react-native/issues/3108)) ([e87cc22](https://github.com/GetStream/stream-chat-react-native/commit/e87cc22c66cb5ccad287ea15b32f9a179a6c4ba4))

## [7.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v7.0.1...v7.1.0) (2025-05-27)

### Features

- offline support v2 ([#3096](https://github.com/GetStream/stream-chat-react-native/issues/3096)) ([055199d](https://github.com/GetStream/stream-chat-react-native/commit/055199d3f9c342b94620de6163b944fecbc7315d)), closes [#2993](https://github.com/GetStream/stream-chat-react-native/issues/2993) [#3000](https://github.com/GetStream/stream-chat-react-native/issues/3000) [#3010](https://github.com/GetStream/stream-chat-react-native/issues/3010) [#3050](https://github.com/GetStream/stream-chat-react-native/issues/3050) [#3061](https://github.com/GetStream/stream-chat-react-native/issues/3061) [#3073](https://github.com/GetStream/stream-chat-react-native/issues/3073) [#3072](https://github.com/GetStream/stream-chat-react-native/issues/3072)

### Bug Fixes

- expose abstract offline db implementation ([#3103](https://github.com/GetStream/stream-chat-react-native/issues/3103)) ([ffc59e8](https://github.com/GetStream/stream-chat-react-native/commit/ffc59e8dc92dc25bf3fb2dfa8dbd01a9540d06a1))

### [7.0.1](https://github.com/GetStream/stream-chat-react-native/compare/v7.0.0...v7.0.1) (2025-05-23)

### Bug Fixes

- guard against fetching appsettings many times ([#3095](https://github.com/GetStream/stream-chat-react-native/issues/3095)) ([06a4b61](https://github.com/GetStream/stream-chat-react-native/commit/06a4b61bfc4f09cccde0d8417117214aa10798e1))
- prefer error screen over loading screen ([#3083](https://github.com/GetStream/stream-chat-react-native/issues/3083)) ([cb7d71a](https://github.com/GetStream/stream-chat-react-native/commit/cb7d71af452519a141622f71365705f2216e098f))
- remounting specific attachments and jittery fast animations ([#3086](https://github.com/GetStream/stream-chat-react-native/issues/3086)) ([857fb68](https://github.com/GetStream/stream-chat-react-native/commit/857fb68fae995f941972c577af72c20669e94951))
- swipe to reply remounting ([#3088](https://github.com/GetStream/stream-chat-react-native/issues/3088)) ([6c32f8b](https://github.com/GetStream/stream-chat-react-native/commit/6c32f8bbb79df58fa0a21cc027045752bce5ab34))
- takePhoto regression with incorrect file name and size for image ([#3089](https://github.com/GetStream/stream-chat-react-native/issues/3089)) ([9793203](https://github.com/GetStream/stream-chat-react-native/commit/979320327263bda06d4e0d041ab40fff22020726))
- use useSyncExternalStore in the useStateStore hook ([#3084](https://github.com/GetStream/stream-chat-react-native/issues/3084)) ([a15126f](https://github.com/GetStream/stream-chat-react-native/commit/a15126f0cc762f0ae67d85899afb11c1e352c678))

### Performance Improvements

- optimize channel ctx usage in message ([#3087](https://github.com/GetStream/stream-chat-react-native/issues/3087)) ([84010f1](https://github.com/GetStream/stream-chat-react-native/commit/84010f1765756800c07e58cf93616813f93e09d6))

## [7.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.7.4...v7.0.0) (2025-05-06)

### ⚠ BREAKING CHANGES

- V7 release candidate

- chore: add rc channel

- fix: typo in branch name
- Release V7

- chore: remove dryRun

- chore: bump stream-chat version to latest rc

- chore: bump stream-chat to latest

### Features

- V7 ([#2999](https://github.com/GetStream/stream-chat-react-native/issues/2999)) ([e2a01e9](https://github.com/GetStream/stream-chat-react-native/commit/e2a01e9375267b97a7b552055edaf4548c9ef551)), closes [#2993](https://github.com/GetStream/stream-chat-react-native/issues/2993) [#3000](https://github.com/GetStream/stream-chat-react-native/issues/3000) [#3005](https://github.com/GetStream/stream-chat-react-native/issues/3005) [#3010](https://github.com/GetStream/stream-chat-react-native/issues/3010) [#3050](https://github.com/GetStream/stream-chat-react-native/issues/3050) [#3061](https://github.com/GetStream/stream-chat-react-native/issues/3061) [#3073](https://github.com/GetStream/stream-chat-react-native/issues/3073) [#3072](https://github.com/GetStream/stream-chat-react-native/issues/3072)

### Bug Fixes

- async audio button ui spacing with other buttons ([#3076](https://github.com/GetStream/stream-chat-react-native/issues/3076)) ([07376e8](https://github.com/GetStream/stream-chat-react-native/commit/07376e8bb10d46ec12774e55b2c240c0a701eb3c))

### [6.7.4](https://github.com/GetStream/stream-chat-react-native/compare/v6.7.3...v6.7.4) (2025-04-30)

### Bug Fixes

- image gallery extra customizations ([#3071](https://github.com/GetStream/stream-chat-react-native/issues/3071)) ([76ca4b1](https://github.com/GetStream/stream-chat-react-native/commit/76ca4b1dcf15cc9cef94faef648593f3021f16d0))
- keybaord taking full screen issue when the prefer cross-fade transition setting is enabled ([#3072](https://github.com/GetStream/stream-chat-react-native/issues/3072)) ([7199f39](https://github.com/GetStream/stream-chat-react-native/commit/7199f39ad7353f0ef000d6ad4421f721e9b10c70))
- respect commands config from dashboard ([#3070](https://github.com/GetStream/stream-chat-react-native/issues/3070)) ([816081d](https://github.com/GetStream/stream-chat-react-native/commit/816081d9b991d39ca819b144a9ff8eacb3d662ff))
- respect the hasCommand channel prop as well ([322b242](https://github.com/GetStream/stream-chat-react-native/commit/322b242fb59c0b28bc6d0d8c5de1baed8205fd3e))
- thread messages updates ([#3069](https://github.com/GetStream/stream-chat-react-native/issues/3069)) ([9705d90](https://github.com/GetStream/stream-chat-react-native/commit/9705d90fbfbf60f7c0f791795e240dd40cd85eab))

### [6.7.3](https://github.com/GetStream/stream-chat-react-native/compare/v6.7.2...v6.7.3) (2025-04-22)

### Bug Fixes

- audio distortion on audio rate change ([#3056](https://github.com/GetStream/stream-chat-react-native/issues/3056)) ([2c84e8d](https://github.com/GetStream/stream-chat-react-native/commit/2c84e8d16e921487f3f44f26ffb845e3cdeea606))

### Performance Improvements

- channel state updates ([#3055](https://github.com/GetStream/stream-chat-react-native/issues/3055)) ([6cca07d](https://github.com/GetStream/stream-chat-react-native/commit/6cca07d31dd44a3c8bfaa34a6af4231740a479bd))
- message list and input perf fixes ([#3051](https://github.com/GetStream/stream-chat-react-native/issues/3051)) ([e787038](https://github.com/GetStream/stream-chat-react-native/commit/e787038f0b1420fcb5f7055ab005316c427ae2ce))
- message list performance ([#3060](https://github.com/GetStream/stream-chat-react-native/issues/3060)) ([8b2d7e3](https://github.com/GetStream/stream-chat-react-native/commit/8b2d7e31e57acd497726876b56b4350065bb3c2d))

### [6.7.2](https://github.com/GetStream/stream-chat-react-native/compare/v6.7.1...v6.7.2) (2025-04-09)

### Bug Fixes

- add property to customize the wrapper style of message ([#3052](https://github.com/GetStream/stream-chat-react-native/issues/3052)) ([74a3d04](https://github.com/GetStream/stream-chat-react-native/commit/74a3d04c73e6790bf2d8ac7beffa43cccb2bbfca))
- bottom sheet animations on new reactions ([#3044](https://github.com/GetStream/stream-chat-react-native/issues/3044)) ([3e49044](https://github.com/GetStream/stream-chat-react-native/commit/3e49044a86fa747a63c11ecb8afc9c136f86c5ed))

### [6.7.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.7.0...v6.7.1) (2025-03-27)

### Bug Fixes

- audio component recursive loading for expo ([#3038](https://github.com/GetStream/stream-chat-react-native/issues/3038)) ([57f67e7](https://github.com/GetStream/stream-chat-react-native/commit/57f67e752ab3ec5d6f4ffb83e36b648d4341a9fd))
- thread list variety bugs ([#3033](https://github.com/GetStream/stream-chat-react-native/issues/3033)) ([ef46aac](https://github.com/GetStream/stream-chat-react-native/commit/ef46aac5f6b1679e5c503edcf546415003c70d3e))
- unread indicator label presence in message list ([#3031](https://github.com/GetStream/stream-chat-react-native/issues/3031)) ([53eeafb](https://github.com/GetStream/stream-chat-react-native/commit/53eeafb8b8915f0a2c765b83e525ee86ea0af64f))

### Refactors

- remove redundant console.log ([2a9d168](https://github.com/GetStream/stream-chat-react-native/commit/2a9d168b7439aa0dc5b4cb2a9663440863a58810))
- remove redundant console.log ([f076c89](https://github.com/GetStream/stream-chat-react-native/commit/f076c899dadba5639e3e347b0d680d454e6d9f32))

## [6.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.8...v6.7.0) (2025-03-17)

### Features

- add support for react compiler on RN 0.77 ([#3024](https://github.com/GetStream/stream-chat-react-native/issues/3024)) ([6758d06](https://github.com/GetStream/stream-chat-react-native/commit/6758d06ec629e9779c536e39b22dfd933ebf5b27))

### Bug Fixes

- show correct read status on the message status component for a message ([#3023](https://github.com/GetStream/stream-chat-react-native/issues/3023)) ([6a1e9f6](https://github.com/GetStream/stream-chat-react-native/commit/6a1e9f6e499324a3f97cced0fd68b5e30cc1145b))

### [6.6.8](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.7...v6.6.8) (2025-03-13)

### Bug Fixes

- add avatar component improvements to optimize performance ([#3006](https://github.com/GetStream/stream-chat-react-native/issues/3006)) ([0cb1020](https://github.com/GetStream/stream-chat-react-native/commit/0cb10204ccc74ae247dc7aa9631cf52d2425b1f1))
- add theme for different group styles in message bubble container ([#3019](https://github.com/GetStream/stream-chat-react-native/issues/3019)) ([b911ef5](https://github.com/GetStream/stream-chat-react-native/commit/b911ef5f4ba5680e81d5c3ef7c1ddf6f108608d2))
- db sorting past 200 messages ([#3018](https://github.com/GetStream/stream-chat-react-native/issues/3018)) ([552e5b3](https://github.com/GetStream/stream-chat-react-native/commit/552e5b35e793b3448ba72896dc25ada1ef09873f))
- improve channel preview display hooks and long title issue ([#3002](https://github.com/GetStream/stream-chat-react-native/issues/3002)) ([7dc6f52](https://github.com/GetStream/stream-chat-react-native/commit/7dc6f52b5440b70c395502815d53f108862832b0))
- improve the entire channel list re-render for useUserPresence hook ([#3011](https://github.com/GetStream/stream-chat-react-native/issues/3011)) ([9042015](https://github.com/GetStream/stream-chat-react-native/commit/9042015b418ba7954dee6f9ec80f59456de98248))
- memoize the read_vevents calculation to make it save a rerender ([#3008](https://github.com/GetStream/stream-chat-react-native/issues/3008)) ([70e6c70](https://github.com/GetStream/stream-chat-react-native/commit/70e6c7022a0d95da2bd7689fc1605fc16906fbd9))
- native-image-picker pickImage issue ([#3017](https://github.com/GetStream/stream-chat-react-native/issues/3017)) ([897cf9c](https://github.com/GetStream/stream-chat-react-native/commit/897cf9cfc92d840d2a82c8a51730011a3f6e6d54))
- properly resolve activeQueryType state ([#3004](https://github.com/GetStream/stream-chat-react-native/issues/3004)) ([f8968c0](https://github.com/GetStream/stream-chat-react-native/commit/f8968c09113f220ed8b64e38958229a7ae77a761))
- remove scrollToFirstUnreadThreshold ([#3012](https://github.com/GetStream/stream-chat-react-native/issues/3012)) ([c423453](https://github.com/GetStream/stream-chat-react-native/commit/c423453a385591397bf6afae97e7c9366a87f734))

### [6.6.7](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.6...v6.6.7) (2025-03-07)

### Bug Fixes

- channel muted state update for offline enabled case ([#2992](https://github.com/GetStream/stream-chat-react-native/issues/2992)) ([3acc9c4](https://github.com/GetStream/stream-chat-react-native/commit/3acc9c44925d0edc10e971a9f50986204358ce49))
- return properly sorted messages from offline DB ([#2996](https://github.com/GetStream/stream-chat-react-native/issues/2996)) ([52168ab](https://github.com/GetStream/stream-chat-react-native/commit/52168ab0e1380a717d70e22be71387fd3f055c28))

### [6.6.6](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.5...v6.6.6) (2025-03-03)

### Bug Fixes

- bump dependencies, add new user agent functionality ([#2987](https://github.com/GetStream/stream-chat-react-native/issues/2987)) ([a6449a1](https://github.com/GetStream/stream-chat-react-native/commit/a6449a1b82788cfbe4e871980a4e68736b58561c))
- bump stream-chat for user agent hotfix ([#2988](https://github.com/GetStream/stream-chat-react-native/issues/2988)) ([7ef7eac](https://github.com/GetStream/stream-chat-react-native/commit/7ef7eacd08b648fe706e77a0d7bfe11419a7ff29))
- onViewableItemsChanged invariant violation ([#2986](https://github.com/GetStream/stream-chat-react-native/issues/2986)) ([1d25351](https://github.com/GetStream/stream-chat-react-native/commit/1d2535169b5095606e8f0db2f7d68a5de80bffd9))

### [6.6.5](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.4...v6.6.5) (2025-02-25)

### Bug Fixes

- pin preferredAssetRepresentationMode to current ([#2979](https://github.com/GetStream/stream-chat-react-native/issues/2979)) ([bc3b539](https://github.com/GetStream/stream-chat-react-native/commit/bc3b5397e2ca9a938914886211f2200ffe03c09d))

### [6.6.4](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.3...v6.6.4) (2025-02-24)

### Bug Fixes

- upload file/image and respect app settings ([#2976](https://github.com/GetStream/stream-chat-react-native/issues/2976)) ([aa2be37](https://github.com/GetStream/stream-chat-react-native/commit/aa2be37ed8ee8c2d3fb5c9167bf36b54722d5681))

### [6.6.3](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.2...v6.6.3) (2025-02-21)

### Bug Fixes

- change height of bottom sheet in message menu using theme ([#2969](https://github.com/GetStream/stream-chat-react-native/issues/2969)) ([094a0e1](https://github.com/GetStream/stream-chat-react-native/commit/094a0e1472ba39ab9d18d8a4a8ccefe33be60260))
- file upload preview state refresh when state changes ([#2970](https://github.com/GetStream/stream-chat-react-native/issues/2970)) ([776ac2c](https://github.com/GetStream/stream-chat-react-native/commit/776ac2cca47bce409e60f1a45373271b6c16e31d))

### [6.6.2](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.1...v6.6.2) (2025-02-19)

### Bug Fixes

- message content inner container style overflow issue ([#2961](https://github.com/GetStream/stream-chat-react-native/issues/2961)) ([10b4a9d](https://github.com/GetStream/stream-chat-react-native/commit/10b4a9d093af4f3c16f6a18801ea2171846a199d))
- poll vote fallback to id if name not present ([#2958](https://github.com/GetStream/stream-chat-react-native/issues/2958)) ([c68bc2d](https://github.com/GetStream/stream-chat-react-native/commit/c68bc2d5853a9de3936e0c308865d9bcef7d8292))
- state break on channel prop update ([#2957](https://github.com/GetStream/stream-chat-react-native/issues/2957)) ([51893bb](https://github.com/GetStream/stream-chat-react-native/commit/51893bb06cc50765c0f382e38c85d4a0010b06a9))
- use channel.cid instead of id ([#2960](https://github.com/GetStream/stream-chat-react-native/issues/2960)) ([eb86009](https://github.com/GetStream/stream-chat-react-native/commit/eb86009bb586df96d42f2091c23943ffe62e5018))

### Performance Improvements

- do not rerender Channel on poll events ([#2959](https://github.com/GetStream/stream-chat-react-native/issues/2959)) ([b117342](https://github.com/GetStream/stream-chat-react-native/commit/b1173423141b620142002110d87cefc2798825fa))

### [6.6.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.6.0...v6.6.1) (2025-02-18)

### Bug Fixes

- change flatlist inside the bottom sheet modal and fix gesture in bottom sheet ([#2953](https://github.com/GetStream/stream-chat-react-native/issues/2953)) ([92f0b01](https://github.com/GetStream/stream-chat-react-native/commit/92f0b0102aacf0574222f59bd186da0f14e1a3d2))
- show selected reaction tab in the message menu when long pressed in bottom reaction list ([#2955](https://github.com/GetStream/stream-chat-react-native/issues/2955)) ([f8e37f3](https://github.com/GetStream/stream-chat-react-native/commit/f8e37f3b6de8557fa91eb7be97cfed59a94bbbeb))

## [6.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.5.1...v6.6.0) (2025-02-13)

### Features

- reactive channel list poc ([#2924](https://github.com/GetStream/stream-chat-react-native/issues/2924)) ([34530c2](https://github.com/GetStream/stream-chat-react-native/commit/34530c2652ef56f4383cbfbfefc2f568783a3e4d))

### Bug Fixes

- add translations for slide to cancel text in async audio ([#2949](https://github.com/GetStream/stream-chat-react-native/issues/2949)) ([f79bc2b](https://github.com/GetStream/stream-chat-react-native/commit/f79bc2b27bb1649de324324ebe65b0a2574dc282))

### [6.5.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.5.0...v6.5.1) (2025-02-11)

### Bug Fixes

- animation start event breaking ui responsiveness ([#2941](https://github.com/GetStream/stream-chat-react-native/issues/2941)) ([621da62](https://github.com/GetStream/stream-chat-react-native/commit/621da62fa7d6785199e5904e876154b760242317))

## [6.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.4.1...v6.5.0) (2025-02-05)

### Features

- add blockquote support for preview in message ([#2929](https://github.com/GetStream/stream-chat-react-native/issues/2929)) ([fd1ccd5](https://github.com/GetStream/stream-chat-react-native/commit/fd1ccd5dcae651e4a8cb37258a61fb60f00f23a1))

### Bug Fixes

- channel.visible not taking sort and pinned channels into account ([#2925](https://github.com/GetStream/stream-chat-react-native/issues/2925)) ([f99d602](https://github.com/GetStream/stream-chat-react-native/commit/f99d60253c9167c280dd86efb7a733bdbdef88a6))
- progress bar hit slop for better touch ([#2927](https://github.com/GetStream/stream-chat-react-native/issues/2927)) ([f3ce24c](https://github.com/GetStream/stream-chat-react-native/commit/f3ce24cc704f27c555ceb5e33356610e95ea3ae5))
- shorten the name of audio attachment files ([#2930](https://github.com/GetStream/stream-chat-react-native/issues/2930)) ([f1c40af](https://github.com/GetStream/stream-chat-react-native/commit/f1c40aff4cdd2da8cba7fdf2514cc8049dc0b367))

### [6.4.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.4.0...v6.4.1) (2025-01-30)

### Bug Fixes

- bottom sheet layout issue interrupting with animated view ([#2917](https://github.com/GetStream/stream-chat-react-native/issues/2917)) ([3627f32](https://github.com/GetStream/stream-chat-react-native/commit/3627f32a9e7e551a9847080c97c811102ffb4675))
- bump stream-chat-js version for poll state invalidation bug ([#2918](https://github.com/GetStream/stream-chat-react-native/issues/2918)) ([555fb68](https://github.com/GetStream/stream-chat-react-native/commit/555fb68db55a787c605103bdf07a9e7eadc18394))
- regression in file upload preview remove item ([#2919](https://github.com/GetStream/stream-chat-react-native/issues/2919)) ([569ed39](https://github.com/GetStream/stream-chat-react-native/commit/569ed39915475e3a6abda990d5018a19dafbae7b))
- warn users about new google policy and to replace cameraroll with image-picker ([#2916](https://github.com/GetStream/stream-chat-react-native/issues/2916)) ([5c16879](https://github.com/GetStream/stream-chat-react-native/commit/5c16879f0f87b70b0d872fea2d576f6b287d3172))

## [6.4.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.3.1...v6.4.0) (2025-01-29)

### Features

- channel pinning and archiving ([#2866](https://github.com/GetStream/stream-chat-react-native/issues/2866)) ([9cf8832](https://github.com/GetStream/stream-chat-react-native/commit/9cf88327eb7274af1f0e5a11f3f06f02c9efb33c))

### Bug Fixes

- add thumbnail info on gallery press handlers ([#2911](https://github.com/GetStream/stream-chat-react-native/issues/2911)) ([059a420](https://github.com/GetStream/stream-chat-react-native/commit/059a42039daca87ea9fedc1b00a0364480b9d21d))
- archive icon name and export, swipeable usage in sample app ([#2913](https://github.com/GetStream/stream-chat-react-native/issues/2913)) ([6657138](https://github.com/GetStream/stream-chat-react-native/commit/66571384668fb9921b51ac1b8948b1f0cad1910e))
- audio attachment reset to 0 issue and refinements ([#2903](https://github.com/GetStream/stream-chat-react-native/issues/2903)) ([c649714](https://github.com/GetStream/stream-chat-react-native/commit/c6497145bea4afaa508706bf75adfd6d4d68fe5d))

### [6.3.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.3.0...v6.3.1) (2025-01-28)

### Bug Fixes

- ignore silent switch on sound as well ([#2908](https://github.com/GetStream/stream-chat-react-native/issues/2908)) ([3f2716c](https://github.com/GetStream/stream-chat-react-native/commit/3f2716cd54ca17be6734bedee37bac265f0bec85))

## [6.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.2.0...v6.3.0) (2025-01-27)

### Features

- enable swipe to reply for message bubble ([#2892](https://github.com/GetStream/stream-chat-react-native/issues/2892)) ([9c37c25](https://github.com/GetStream/stream-chat-react-native/commit/9c37c253f602892fb6b58c90ce2d92764620e174))

### Bug Fixes

- add latest version >11.2.6 compatibility for op-sqlite ([#2899](https://github.com/GetStream/stream-chat-react-native/issues/2899)) ([d69b2f6](https://github.com/GetStream/stream-chat-react-native/commit/d69b2f674ccc05302e275794bd2599289938f1ca))
- properly sync own reads while offline mode is enabled ([#2901](https://github.com/GetStream/stream-chat-react-native/issues/2901)) ([4df41c4](https://github.com/GetStream/stream-chat-react-native/commit/4df41c471ed0e688edb21915c1a044dbdb16a22d))

## [6.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.1.1...v6.2.0) (2025-01-17)

### Features

- add support for video recording take and upload ([#2870](https://github.com/GetStream/stream-chat-react-native/issues/2870)) ([7e50994](https://github.com/GetStream/stream-chat-react-native/commit/7e50994c717487c9cc2abe29389b963c2932f8c6))

### Bug Fixes

- add size prop to ChannelAvatar component ([f7eeec8](https://github.com/GetStream/stream-chat-react-native/commit/f7eeec86b9e8cf305b666689fbe7e30c46da2231))
- change default value of audioRecordingEnabled and not rely on package availability for default value ([#2884](https://github.com/GetStream/stream-chat-react-native/issues/2884)) ([b0a566f](https://github.com/GetStream/stream-chat-react-native/commit/b0a566fdc1b22acd7d3361189fa38da99c39cea8))
- incorrect read state for messages ([#2888](https://github.com/GetStream/stream-chat-react-native/issues/2888)) ([be05c94](https://github.com/GetStream/stream-chat-react-native/commit/be05c947fb4bf5a2af6d0764e5346a1b11d950a5))
- message list connection reconciliation ([#2896](https://github.com/GetStream/stream-chat-react-native/issues/2896)) ([020cecc](https://github.com/GetStream/stream-chat-react-native/commit/020cecc11ed043ac18479981b64dd8c0721158d3))

### [6.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.1.0...v6.1.1) (2025-01-08)

### Bug Fixes

- customize channel avatar size using theme ([#2874](https://github.com/GetStream/stream-chat-react-native/issues/2874)) ([88ed5e3](https://github.com/GetStream/stream-chat-react-native/commit/88ed5e36750bca3ea4735aa1b6d376ce538eb8a9))

## [6.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v6.0.2...v6.1.0) (2024-12-24)

### Features

- mark as unread and mark as read improvements ([#2833](https://github.com/GetStream/stream-chat-react-native/issues/2833)) ([672e060](https://github.com/GetStream/stream-chat-react-native/commit/672e0609d3e21ae6616fe388ce127630087927b9)), closes [#2538](https://github.com/GetStream/stream-chat-react-native/issues/2538) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2539](https://github.com/GetStream/stream-chat-react-native/issues/2539) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2527](https://github.com/GetStream/stream-chat-react-native/issues/2527) [#2534](https://github.com/GetStream/stream-chat-react-native/issues/2534) [#2563](https://github.com/GetStream/stream-chat-react-native/issues/2563) [#2561](https://github.com/GetStream/stream-chat-react-native/issues/2561) [#2541](https://github.com/GetStream/stream-chat-react-native/issues/2541) [#2578](https://github.com/GetStream/stream-chat-react-native/issues/2578) [#2621](https://github.com/GetStream/stream-chat-react-native/issues/2621) [#2627](https://github.com/GetStream/stream-chat-react-native/issues/2627) [#2633](https://github.com/GetStream/stream-chat-react-native/issues/2633) [#2682](https://github.com/GetStream/stream-chat-react-native/issues/2682) [#2646](https://github.com/GetStream/stream-chat-react-native/issues/2646) [#2648](https://github.com/GetStream/stream-chat-react-native/issues/2648) [#2651](https://github.com/GetStream/stream-chat-react-native/issues/2651) [#2649](https://github.com/GetStream/stream-chat-react-native/issues/2649) [#2654](https://github.com/GetStream/stream-chat-react-native/issues/2654) [#2656](https://github.com/GetStream/stream-chat-react-native/issues/2656) [#2657](https://github.com/GetStream/stream-chat-react-native/issues/2657) [#2653](https://github.com/GetStream/stream-chat-react-native/issues/2653) [#2659](https://github.com/GetStream/stream-chat-react-native/issues/2659)
- mark as unread and mark as read improvements ([#2833](https://github.com/GetStream/stream-chat-react-native/issues/2833)) ([bba1505](https://github.com/GetStream/stream-chat-react-native/commit/bba1505c4d64d22209fa78e161e91b44685c15f4)), closes [#2538](https://github.com/GetStream/stream-chat-react-native/issues/2538) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2539](https://github.com/GetStream/stream-chat-react-native/issues/2539) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2527](https://github.com/GetStream/stream-chat-react-native/issues/2527) [#2534](https://github.com/GetStream/stream-chat-react-native/issues/2534) [#2563](https://github.com/GetStream/stream-chat-react-native/issues/2563) [#2561](https://github.com/GetStream/stream-chat-react-native/issues/2561) [#2541](https://github.com/GetStream/stream-chat-react-native/issues/2541) [#2578](https://github.com/GetStream/stream-chat-react-native/issues/2578) [#2621](https://github.com/GetStream/stream-chat-react-native/issues/2621) [#2627](https://github.com/GetStream/stream-chat-react-native/issues/2627) [#2633](https://github.com/GetStream/stream-chat-react-native/issues/2633) [#2682](https://github.com/GetStream/stream-chat-react-native/issues/2682) [#2646](https://github.com/GetStream/stream-chat-react-native/issues/2646) [#2648](https://github.com/GetStream/stream-chat-react-native/issues/2648) [#2651](https://github.com/GetStream/stream-chat-react-native/issues/2651) [#2649](https://github.com/GetStream/stream-chat-react-native/issues/2649) [#2654](https://github.com/GetStream/stream-chat-react-native/issues/2654) [#2656](https://github.com/GetStream/stream-chat-react-native/issues/2656) [#2657](https://github.com/GetStream/stream-chat-react-native/issues/2657) [#2653](https://github.com/GetStream/stream-chat-react-native/issues/2653) [#2659](https://github.com/GetStream/stream-chat-react-native/issues/2659)

### Bug Fixes

- dummy commit adding space between lines ([d0ada39](https://github.com/GetStream/stream-chat-react-native/commit/d0ada39abd89ce42e177d5abf82615f3bbe1fbc9))

### [6.0.2](https://github.com/GetStream/stream-chat-react-native/compare/v6.0.1...v6.0.2) (2024-12-23)

### Bug Fixes

- audio recording default output ([#2858](https://github.com/GetStream/stream-chat-react-native/issues/2858)) ([d43a7b1](https://github.com/GetStream/stream-chat-react-native/commit/d43a7b1785bc434fc99be2df0cd9c97a52f28e73))

### [6.0.1](https://github.com/GetStream/stream-chat-react-native/compare/v6.0.0...v6.0.1) (2024-12-19)

### Bug Fixes

- export useFetchReaction hook from SDK and TS improvements ([#2853](https://github.com/GetStream/stream-chat-react-native/issues/2853)) ([9bda6ea](https://github.com/GetStream/stream-chat-react-native/commit/9bda6eade1317fb78c27a24ed2dd112904f11db7))
- image gallery safe area ([#2855](https://github.com/GetStream/stream-chat-react-native/issues/2855)) ([5825685](https://github.com/GetStream/stream-chat-react-native/commit/5825685179f7803007da5eac530e06caf513ec1f))

## [6.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.44.2...v6.0.0) (2024-12-12)

### ⚠ BREAKING CHANGES

- trigger v6 release
- v6 release

### Features

- V6.0.0 ([#2844](https://github.com/GetStream/stream-chat-react-native/issues/2844)) ([8701379](https://github.com/GetStream/stream-chat-react-native/commit/87013795f795ae0428dabae9a2ce18562e674fdc)), closes [#2538](https://github.com/GetStream/stream-chat-react-native/issues/2538) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2539](https://github.com/GetStream/stream-chat-react-native/issues/2539) [#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537) [#2527](https://github.com/GetStream/stream-chat-react-native/issues/2527) [#2534](https://github.com/GetStream/stream-chat-react-native/issues/2534) [#2563](https://github.com/GetStream/stream-chat-react-native/issues/2563) [#2561](https://github.com/GetStream/stream-chat-react-native/issues/2561) [#2541](https://github.com/GetStream/stream-chat-react-native/issues/2541) [#2578](https://github.com/GetStream/stream-chat-react-native/issues/2578) [#2621](https://github.com/GetStream/stream-chat-react-native/issues/2621) [#2627](https://github.com/GetStream/stream-chat-react-native/issues/2627) [#2633](https://github.com/GetStream/stream-chat-react-native/issues/2633) [#2682](https://github.com/GetStream/stream-chat-react-native/issues/2682) [#2646](https://github.com/GetStream/stream-chat-react-native/issues/2646) [#2648](https://github.com/GetStream/stream-chat-react-native/issues/2648) [#2651](https://github.com/GetStream/stream-chat-react-native/issues/2651) [#2649](https://github.com/GetStream/stream-chat-react-native/issues/2649) [#2654](https://github.com/GetStream/stream-chat-react-native/issues/2654) [#2656](https://github.com/GetStream/stream-chat-react-native/issues/2656) [#2657](https://github.com/GetStream/stream-chat-react-native/issues/2657) [#2653](https://github.com/GetStream/stream-chat-react-native/issues/2653) [#2659](https://github.com/GetStream/stream-chat-react-native/issues/2659)

### Bug Fixes

- dummy commit to trigger v6 release ([#2847](https://github.com/GetStream/stream-chat-react-native/issues/2847)) ([8b94767](https://github.com/GetStream/stream-chat-react-native/commit/8b94767f0295c60d59792f4f05bf9aa34c3c457c))

### [5.44.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.44.1...v5.44.2) (2024-12-10)

### Bug Fixes

- only disable message input ui when capabilities change ([#2836](https://github.com/GetStream/stream-chat-react-native/issues/2836)) ([8cc863d](https://github.com/GetStream/stream-chat-react-native/commit/8cc863de0a9b5fd9c641d8bcde352b7c10bd94f4))

### [5.44.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.44.0...v5.44.1) (2024-12-05)

### Bug Fixes

- add factory fn to determine whether a msg is ai generated ([#2829](https://github.com/GetStream/stream-chat-react-native/issues/2829)) ([79542d8](https://github.com/GetStream/stream-chat-react-native/commit/79542d82e363b7fb5d8596d90e47da2ed391ff8e))

## [5.44.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.43.2...v5.44.0) (2024-12-04)

### Features

- ai chat bot poc ([#2822](https://github.com/GetStream/stream-chat-react-native/issues/2822)) ([4fbc2f4](https://github.com/GetStream/stream-chat-react-native/commit/4fbc2f468a309c9e2fdf5b7145b04a2c03b961b5)), closes [#2819](https://github.com/GetStream/stream-chat-react-native/issues/2819)

### Bug Fixes

- audio attachment title overflow issue ([#2821](https://github.com/GetStream/stream-chat-react-native/issues/2821)) ([1651c16](https://github.com/GetStream/stream-chat-react-native/commit/1651c16173ff69a4df172de77cf04d28f6c0851d))
- show loading indicator instead of returning null from the Chat component when DB not initialized ([#2820](https://github.com/GetStream/stream-chat-react-native/issues/2820)) ([6d5a51b](https://github.com/GetStream/stream-chat-react-native/commit/6d5a51b01bbf2fee71a1ba28ebb00c568dfc67c6))

### [5.43.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.43.1...v5.43.2) (2024-11-28)

### Bug Fixes

- add safeguard for querying app settings ([#2765](https://github.com/GetStream/stream-chat-react-native/issues/2765)) ([f26e974](https://github.com/GetStream/stream-chat-react-native/commit/f26e9742ddf0243b973544d60c9569998ebf11ca))
- show user reactions in threads ([#2814](https://github.com/GetStream/stream-chat-react-native/issues/2814)) ([837c2d2](https://github.com/GetStream/stream-chat-react-native/commit/837c2d234a56c813359486acdbeffa371be67d8e))

### [5.43.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.43.0...v5.43.1) (2024-11-22)

### Bug Fixes

- channel.state break on going to background ([#2809](https://github.com/GetStream/stream-chat-react-native/issues/2809)) ([54ff925](https://github.com/GetStream/stream-chat-react-native/commit/54ff925405ad3cc3c269f92b054955fff3086e0a))

## [5.43.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.42.2...v5.43.0) (2024-11-20)

### Features

- add support for membership customization ([#2802](https://github.com/GetStream/stream-chat-react-native/issues/2802)) ([376ac7d](https://github.com/GetStream/stream-chat-react-native/commit/376ac7d5bd5a5c34080b2272601300633b3412f1))
- moderation v2 support ([#2801](https://github.com/GetStream/stream-chat-react-native/issues/2801)) ([9c55bd5](https://github.com/GetStream/stream-chat-react-native/commit/9c55bd543215a6c615b3e088238154bba34a958f))

### [5.42.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.42.1...v5.42.2) (2024-11-19)

### Bug Fixes

- backporting variety fixes ([008cf01](https://github.com/GetStream/stream-chat-react-native/commit/008cf01ddaa31e105ac2bab7052e1340b7583507))
- channel hook regressions ([e8e3dd0](https://github.com/GetStream/stream-chat-react-native/commit/e8e3dd0af396671949f3c12086816329a962dd08))
- expo media library permissions race conditions ([fc9b908](https://github.com/GetStream/stream-chat-react-native/commit/fc9b908799a3d517a64b6388bdfd268c2dc16981))
- listen to correct channel read events ([5a58a65](https://github.com/GetStream/stream-chat-react-native/commit/5a58a65106d963cd95d3d2df31afe2459b2b902e))
- recursion depth on regex parse issue ([#2790](https://github.com/GetStream/stream-chat-react-native/issues/2790)) ([e6908e9](https://github.com/GetStream/stream-chat-react-native/commit/e6908e9ddfa1722d1f610cb0d4d5be2c05f910e1))

### [5.42.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.42.0...v5.42.1) (2024-11-15)

### Bug Fixes

- android modal size ([#2784](https://github.com/GetStream/stream-chat-react-native/issues/2784)) ([fe64697](https://github.com/GetStream/stream-chat-react-native/commit/fe646976782353836ee5ca58058125e7b9c53132))
- backport crash fix ([#2787](https://github.com/GetStream/stream-chat-react-native/issues/2787)) ([9b5b243](https://github.com/GetStream/stream-chat-react-native/commit/9b5b243cf91bc80a1fbe50913dbbdc954c973bca))

## [5.42.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.41.4...v5.42.0) (2024-11-14)

### Features

- listen to notification.mark_read and notification.mark_unread event and introduce improvements ([#2776](https://github.com/GetStream/stream-chat-react-native/issues/2776)) ([834d124](https://github.com/GetStream/stream-chat-react-native/commit/834d124c9bb8c9ffc24537a5fe870009fd00e3fa))

### Bug Fixes

- scroll to recent issues ([#2775](https://github.com/GetStream/stream-chat-react-native/issues/2775)) ([feea8ee](https://github.com/GetStream/stream-chat-react-native/commit/feea8ee4588d4a048e52d5c719aaf6f6c4011454))

### [5.41.4](https://github.com/GetStream/stream-chat-react-native/compare/v5.41.3...v5.41.4) (2024-11-08)

### Bug Fixes

- poll edge cases ([#2768](https://github.com/GetStream/stream-chat-react-native/issues/2768)) ([b26b98c](https://github.com/GetStream/stream-chat-react-native/commit/b26b98c5cb34e5446c1600026fbaa1f442d8dbcb))
- theme for the message bubble and replies ([#2766](https://github.com/GetStream/stream-chat-react-native/issues/2766)) ([980c383](https://github.com/GetStream/stream-chat-react-native/commit/980c3832a4a59ebab07c67f1d24a50ebe587e8fe))

### [5.41.3](https://github.com/GetStream/stream-chat-react-native/compare/v5.41.2...v5.41.3) (2024-11-07)

### Bug Fixes

- check for channel validity before consuming config ([#2760](https://github.com/GetStream/stream-chat-react-native/issues/2760)) ([ff53399](https://github.com/GetStream/stream-chat-react-native/commit/ff5339982914051b6e8f941a4799fc772ce409aa))
- message disallowed indicator display ([#2754](https://github.com/GetStream/stream-chat-react-native/issues/2754)) ([fe08bd7](https://github.com/GetStream/stream-chat-react-native/commit/fe08bd75ea1d7d3041b86b1e8519f2f04b9c19bc))
- native image picker poll control ([#2762](https://github.com/GetStream/stream-chat-react-native/issues/2762)) ([b9c49be](https://github.com/GetStream/stream-chat-react-native/commit/b9c49be85b8d7927dc64f55d7e9ba01b11737016))
- receiverMessageBackgroundColor hotfix ([#2763](https://github.com/GetStream/stream-chat-react-native/issues/2763)) ([5258a18](https://github.com/GetStream/stream-chat-react-native/commit/5258a18468fe9716918ec9e663ae5e0861b17df5))

### [5.41.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.41.1...v5.41.2) (2024-11-04)

### Bug Fixes

- add polyfill for Array.prototype.at ([#2752](https://github.com/GetStream/stream-chat-react-native/issues/2752)) ([c5a3046](https://github.com/GetStream/stream-chat-react-native/commit/c5a3046c8612581b6beaa9ed88a05925fb043a11))
- disable typing events when offline ([#2753](https://github.com/GetStream/stream-chat-react-native/issues/2753)) ([ba9bccd](https://github.com/GetStream/stream-chat-react-native/commit/ba9bccd89a6b490d15cf34ad22d030622bc5255b))

### [5.41.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.41.0...v5.41.1) (2024-11-01)

### Bug Fixes

- Channel thread type ([#2748](https://github.com/GetStream/stream-chat-react-native/issues/2748)) ([d7deaf4](https://github.com/GetStream/stream-chat-react-native/commit/d7deaf47674cde28e711488488e6054e78ad072e))

## [5.41.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.40.0...v5.41.0) (2024-10-31)

### Features

- rename poll state selector props ([#2745](https://github.com/GetStream/stream-chat-react-native/issues/2745)) ([45e5959](https://github.com/GetStream/stream-chat-react-native/commit/45e5959a85a096423bb49e1c5411a4505cfdd6ca))

## [5.40.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.6...v5.40.0) (2024-10-31)

### Features

- polls implementation ([#2719](https://github.com/GetStream/stream-chat-react-native/issues/2719)) ([c770854](https://github.com/GetStream/stream-chat-react-native/commit/c7708544d49e27dab4a2fee08c235fb39afd2178))

### [5.39.6](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.5...v5.39.6) (2024-10-28)

### Bug Fixes

- state store with new api ([#2726](https://github.com/GetStream/stream-chat-react-native/issues/2726)) ([19d8fda](https://github.com/GetStream/stream-chat-react-native/commit/19d8fda7ee17ad9b19c80d3aa6d2e3ca13c5d9b8))

### [5.39.5](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.4...v5.39.5) (2024-10-24)

### Bug Fixes

- add theme for overlay reaction list icon and introduce shouldShowUnreadOverlay for message bubble ([#2722](https://github.com/GetStream/stream-chat-react-native/issues/2722)) ([2a7cee3](https://github.com/GetStream/stream-chat-react-native/commit/2a7cee35be31546028dc45b6c6659b9e93220df4))
- inline date separator not being rendered for deleted message appropriately ([#2716](https://github.com/GetStream/stream-chat-react-native/issues/2716)) ([9f2bb15](https://github.com/GetStream/stream-chat-react-native/commit/9f2bb15e8c52f3d8b4011108c84608e37ab90667))

### [5.39.4](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.3...v5.39.4) (2024-10-21)

### Bug Fixes

- add sender and receiver background color for message bubble in message overlay ([#2710](https://github.com/GetStream/stream-chat-react-native/issues/2710)) ([7e64290](https://github.com/GetStream/stream-chat-react-native/commit/7e64290c4131c15666102478ca94ce50910d0189))
- double loading when targetting a message ([#2711](https://github.com/GetStream/stream-chat-react-native/issues/2711)) ([fdb4f17](https://github.com/GetStream/stream-chat-react-native/commit/fdb4f17991ffde7f9c59dd690f8913e9a75e8560))

### [5.39.3](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.2...v5.39.3) (2024-10-15)

### Bug Fixes

- ChannelAvatar crash when used outside of ChannelList ([#2708](https://github.com/GetStream/stream-chat-react-native/issues/2708)) ([85f4ab2](https://github.com/GetStream/stream-chat-react-native/commit/85f4ab21adf4b0da636475f0285e3360d9b1309b))

### [5.39.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.1...v5.39.2) (2024-10-14)

### Bug Fixes

- load channel at the very end when messageId is undefined ([#2706](https://github.com/GetStream/stream-chat-react-native/issues/2706)) ([dbfc01e](https://github.com/GetStream/stream-chat-react-native/commit/dbfc01e4aa8875c12aa5f3b5c807164d1e7fe29c))
- native picker max images ([#2699](https://github.com/GetStream/stream-chat-react-native/issues/2699)) ([8d3ef4d](https://github.com/GetStream/stream-chat-react-native/commit/8d3ef4dd84a0bd8b885f67a115832dd9beb2a6a6))
- user online real time change ([#2705](https://github.com/GetStream/stream-chat-react-native/issues/2705)) ([78d83fd](https://github.com/GetStream/stream-chat-react-native/commit/78d83fdbd2238c914c733c83e2e74ca162efcef0))

### [5.39.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.39.0...v5.39.1) (2024-10-02)

### Bug Fixes

- expo refresh control and audio bugs ([#2695](https://github.com/GetStream/stream-chat-react-native/issues/2695)) ([b548a71](https://github.com/GetStream/stream-chat-react-native/commit/b548a717610d2b8863210828ea2ccd4cbf100ea0))
- own message custom theme bug ([#2696](https://github.com/GetStream/stream-chat-react-native/issues/2696)) ([4e2596b](https://github.com/GetStream/stream-chat-react-native/commit/4e2596b631d9a4ea510573cf0f055d2824d35a2d))

## [5.39.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.38.1...v5.39.0) (2024-09-25)

### Features

- threads v2 ([#2668](https://github.com/GetStream/stream-chat-react-native/issues/2668)) ([39a2fb3](https://github.com/GetStream/stream-chat-react-native/commit/39a2fb3650305d99316c0cb53e18386db0f5c841))

### Bug Fixes

- threads v2 minor improvements and docs fixes ([#2689](https://github.com/GetStream/stream-chat-react-native/issues/2689)) ([61c47b5](https://github.com/GetStream/stream-chat-react-native/commit/61c47b55545ef027490c451a4229fc63a4f6e22f))

### [5.38.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.38.0...v5.38.1) (2024-09-25)

### Bug Fixes

- add message action list container theme ([11a2034](https://github.com/GetStream/stream-chat-react-native/commit/11a2034bf6ed5ac4f2eea180eaf13176a3942bc9))
- changing orientation attachment picker issues ([#2687](https://github.com/GetStream/stream-chat-react-native/issues/2687)) ([b6dfbb9](https://github.com/GetStream/stream-chat-react-native/commit/b6dfbb9f5e267a7c904852ad1c667b96d59ebd93))
- copy message action type for message actions ([#2679](https://github.com/GetStream/stream-chat-react-native/issues/2679)) ([6398b73](https://github.com/GetStream/stream-chat-react-native/commit/6398b7380dfe7365f4e3cbba5943f51649f762f2))
- issue with message.status in MessageTextContainer ([#2683](https://github.com/GetStream/stream-chat-react-native/issues/2683)) ([a703d82](https://github.com/GetStream/stream-chat-react-native/commit/a703d82bcba357cf978105967d94e86b0c651f70))
- properly invert list manually android ([#2685](https://github.com/GetStream/stream-chat-react-native/issues/2685)) ([2b5bf07](https://github.com/GetStream/stream-chat-react-native/commit/2b5bf0762d83edfb5e59fafd13b5d4c5e08bb37a))
- update yarn.lock for the project ([#2681](https://github.com/GetStream/stream-chat-react-native/issues/2681)) ([84d678c](https://github.com/GetStream/stream-chat-react-native/commit/84d678cddefafb9cc90318fab3cf4103b3a78167))

## [5.38.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.37.0...v5.38.0) (2024-09-18)

### Features

- add create chat client hook for easy usage ([#2660](https://github.com/GetStream/stream-chat-react-native/issues/2660)) ([68cc67a](https://github.com/GetStream/stream-chat-react-native/commit/68cc67a4e40628f7bd050ca584caa00e55c824ca))

### Bug Fixes

- add theme properties for EmptyStateIndicator for message list ([#2667](https://github.com/GetStream/stream-chat-react-native/issues/2667)) ([2944c07](https://github.com/GetStream/stream-chat-react-native/commit/2944c077e2a372bb5c6deb84b040fa2202035f69))
- apply card cover theme property order ([c5951bc](https://github.com/GetStream/stream-chat-react-native/commit/c5951bc43c8e584501c98f2780689802f9edebd7))
- avoid prepending http before native supported url schemes ([#2661](https://github.com/GetStream/stream-chat-react-native/issues/2661)) ([9f873ca](https://github.com/GetStream/stream-chat-react-native/commit/9f873ca34163e188735879ef8b57b248dd3c1a61))
- bad memoisation in window, screen dimension listener hooks ([#2664](https://github.com/GetStream/stream-chat-react-native/issues/2664)) ([de2724a](https://github.com/GetStream/stream-chat-react-native/commit/de2724a137bbb1f07e76390d28a73b9456b050ff))
- deprecate messageReactions prop and use isMessageActionsVisible instead for messageActions ([#2676](https://github.com/GetStream/stream-chat-react-native/issues/2676)) ([b9b5cd7](https://github.com/GetStream/stream-chat-react-native/commit/b9b5cd7b487f3ea36049784eee60382027d7ddb9))
- pagination typescript errors and db synchronization bugs ([#2669](https://github.com/GetStream/stream-chat-react-native/issues/2669)) ([493cdff](https://github.com/GetStream/stream-chat-react-native/commit/493cdffcb5b2ee915b2f420e359ad685966a0dbe))
- properly resolve sendMessage during memoization ([#2675](https://github.com/GetStream/stream-chat-react-native/issues/2675)) ([87d85c6](https://github.com/GetStream/stream-chat-react-native/commit/87d85c63b078bb018dd93316e1ef8374e864c23f))
- remove nin and ne operator usage in the SDK and the sample app ([#2672](https://github.com/GetStream/stream-chat-react-native/issues/2672)) ([3497bcb](https://github.com/GetStream/stream-chat-react-native/commit/3497bcb1be88b550372db5f77a48a287161036eb))
- request image access permissions for iOS only for native image picking ([#2677](https://github.com/GetStream/stream-chat-react-native/issues/2677)) ([680b6c8](https://github.com/GetStream/stream-chat-react-native/commit/680b6c8049b11eeb346867199f3102b563875fb7))

## [5.37.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.36.2...v5.37.0) (2024-09-10)

### Features

- add live location sharing cookbook ([#2659](https://github.com/GetStream/stream-chat-react-native/issues/2659)) ([8ee1375](https://github.com/GetStream/stream-chat-react-native/commit/8ee1375771018ab0d7607f6c8f6f8e0599aeeb02))

### [5.36.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.36.1...v5.36.2) (2024-09-09)

### Bug Fixes

- issue with loading app settings when the connectUser is not called on app ([#2654](https://github.com/GetStream/stream-chat-react-native/issues/2654)) ([9421a33](https://github.com/GetStream/stream-chat-react-native/commit/9421a33d22671aa560c30f426d4b7a7e22d0afb1))
- unable to upload file due to special characters in the file name ([#2656](https://github.com/GetStream/stream-chat-react-native/issues/2656)) ([c2dacb2](https://github.com/GetStream/stream-chat-react-native/commit/c2dacb27a6a26d04f2012d8e57e2621bffdbbb0d))

### [5.36.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.36.0...v5.36.1) (2024-09-04)

### Bug Fixes

- audio recording variety bugs ([#2648](https://github.com/GetStream/stream-chat-react-native/issues/2648)) ([2011eb2](https://github.com/GetStream/stream-chat-react-native/commit/2011eb24ece9895fe9dc8eadc49660cf019c311f))
- change Block user action to Ban user action and UI cookbook for blocking users ([#2649](https://github.com/GetStream/stream-chat-react-native/issues/2649)) ([327aeac](https://github.com/GetStream/stream-chat-react-native/commit/327aeacfd024f88f41630fafce57a991771f2426))
- loading skeleton in the Channel List unnecessary display ([#2645](https://github.com/GetStream/stream-chat-react-native/issues/2645)) ([08fc71b](https://github.com/GetStream/stream-chat-react-native/commit/08fc71b7e42ca2ea0fcd72517a7a46a7b0aecddd))
- multiple image upload issue using native image picker and generic improvements for upload ([#2638](https://github.com/GetStream/stream-chat-react-native/issues/2638)) ([0b9f18a](https://github.com/GetStream/stream-chat-react-native/commit/0b9f18a69484ca7c0087bd0bec56b7fb44dcdbbf))
- overlay provider crash issue due to bug in bottom sheet ([#2644](https://github.com/GetStream/stream-chat-react-native/issues/2644)) ([9330cf5](https://github.com/GetStream/stream-chat-react-native/commit/9330cf58e1ec639bd9bc0333133226c844cf473a))

## [5.36.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.35.0...v5.36.0) (2024-08-29)

### Features

- Implement SDK Size analysis on CI ([#2612](https://github.com/GetStream/stream-chat-react-native/issues/2612)) ([8812be4](https://github.com/GetStream/stream-chat-react-native/commit/8812be4dc32f3fb1c2da1d7fa07ae1df576ab85d))

### Bug Fixes

- appSettings rerender issue in the ChatContext ([#2620](https://github.com/GetStream/stream-chat-react-native/issues/2620)) ([190be2f](https://github.com/GetStream/stream-chat-react-native/commit/190be2f6a4f12d11918a0d9a6917abbe7af49d29))
- giphy lightning icon in giphy attachments ([0a385db](https://github.com/GetStream/stream-chat-react-native/commit/0a385dba4b0a8d96f3d7555c74a7b72c290a81b9))
- image gallery footer safe area view theme style order ([4832f10](https://github.com/GetStream/stream-chat-react-native/commit/4832f10c3634b9e0571519ea81b03b47dfa5ee2d))
- inability to cancel file uploads ([#2632](https://github.com/GetStream/stream-chat-react-native/issues/2632)) ([b9e904b](https://github.com/GetStream/stream-chat-react-native/commit/b9e904b10360805f96c45ec28338553a21ec26ad))
- issue closing native attachment picker icons when attach button is tapped ([e139a53](https://github.com/GetStream/stream-chat-react-native/commit/e139a53200fbf3c8e63cc98aa5b5c33a8a875496))
- memory leak during remount or user change ([#2639](https://github.com/GetStream/stream-chat-react-native/issues/2639)) ([338d445](https://github.com/GetStream/stream-chat-react-native/commit/338d445f648cbcd9d274a371c1f3689308d38fa3))
- targeting message outside bounds ([#2630](https://github.com/GetStream/stream-chat-react-native/issues/2630)) ([ec9ea53](https://github.com/GetStream/stream-chat-react-native/commit/ec9ea537b7a3bc2dd265b1f7c07974689eac4e76))

## [5.35.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.34.0...v5.35.0) (2024-08-19)

### Features

- make cameraroll library optional ([#2604](https://github.com/GetStream/stream-chat-react-native/issues/2604)) ([d7152f9](https://github.com/GetStream/stream-chat-react-native/commit/d7152f97967a0a63ff5fd612a6d42ab200de5c57))

### Bug Fixes

- attachment picker error component default height ([f0299cb](https://github.com/GetStream/stream-chat-react-native/commit/f0299cb71d5e3c36bda689c59dec29949a3b687d))
- enable frozen channel message actions behaviour ([#2598](https://github.com/GetStream/stream-chat-react-native/issues/2598)) ([eb4ae4c](https://github.com/GetStream/stream-chat-react-native/commit/eb4ae4cabb1208e07b776bfadbad63fe4fe06a45))
- image gallery component theme arrangment ([3926168](https://github.com/GetStream/stream-chat-react-native/commit/392616848f4e7aa9fef2da249d489b308cccfbb8))
- make react-native-image-crop-picker optional ([#2603](https://github.com/GetStream/stream-chat-react-native/issues/2603)) ([3acc942](https://github.com/GetStream/stream-chat-react-native/commit/3acc9421e11dc3c26fa0225951214e43603d05e5))
- message list empty state rerender null issue ([65447fe](https://github.com/GetStream/stream-chat-react-native/commit/65447fe282c473193c8d4b26be56f5f09f5b98c4))
- message read state according to actual read count ([#2609](https://github.com/GetStream/stream-chat-react-native/issues/2609)) ([cfb9d81](https://github.com/GetStream/stream-chat-react-native/commit/cfb9d815dd75c120d446706cf5c7dd76912fdb05))
- re render issue for message text around i18n ([#2607](https://github.com/GetStream/stream-chat-react-native/issues/2607)) ([a95a907](https://github.com/GetStream/stream-chat-react-native/commit/a95a9075817d6ff718a0d7c66c60ae56d2d28f1d))
- Theme color overrides durationText ([#2613](https://github.com/GetStream/stream-chat-react-native/issues/2613)) ([965fac3](https://github.com/GetStream/stream-chat-react-native/commit/965fac395564e9366be45492f31f48c9c5242b5b))

## [5.34.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.33.1...v5.34.0) (2024-07-29)

### Features

- add timezone option to Streami18n instance using moment-timezone ([#2595](https://github.com/GetStream/stream-chat-react-native/issues/2595)) ([a7387a2](https://github.com/GetStream/stream-chat-react-native/commit/a7387a2f87fc04585950a2894b04c4d367563016))

### Bug Fixes

- card play icon theme and dark mode appearance ([#2593](https://github.com/GetStream/stream-chat-react-native/issues/2593)) ([1eb12c4](https://github.com/GetStream/stream-chat-react-native/commit/1eb12c48d5ac9e08f2baedfd933a0c62ccce7877))
- delete message action UI and resend icon ([#2597](https://github.com/GetStream/stream-chat-react-native/issues/2597)) ([6cd283b](https://github.com/GetStream/stream-chat-react-native/commit/6cd283ba26131a33206f1b7fd7eff8bcea93d8b0))
- do not show reactions bubble on deleted message ([#2594](https://github.com/GetStream/stream-chat-react-native/issues/2594)) ([ef677b8](https://github.com/GetStream/stream-chat-react-native/commit/ef677b84343c878d516eed397879b9a056a9cc8b))
- upgrade react-native-video to a stable version 6.4.2 from the previously beta version ([#2601](https://github.com/GetStream/stream-chat-react-native/issues/2601)) ([9f03aa4](https://github.com/GetStream/stream-chat-react-native/commit/9f03aa4843b1a6535026088178eb590a5ef64400))

### [5.33.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.33.0...v5.33.1) (2024-07-08)

### Bug Fixes

- add borderRadius theme property for Gallery image ([#2580](https://github.com/GetStream/stream-chat-react-native/issues/2580)) ([8d0e5a4](https://github.com/GetStream/stream-chat-react-native/commit/8d0e5a435e9868e8a5010723563795e01702584b))
- add copy and flag message action handler to actionHandlers ([#2573](https://github.com/GetStream/stream-chat-react-native/issues/2573)) ([f264bf0](https://github.com/GetStream/stream-chat-react-native/commit/f264bf0fde4ea287250b5833b114187bf57ff0bc))
- channel preview update on new message when coming from BG to FG ([#2585](https://github.com/GetStream/stream-chat-react-native/issues/2585)) ([ea688c3](https://github.com/GetStream/stream-chat-react-native/commit/ea688c3096b368fb245b0d28671791b5c66b248e))
- show parent thread message on navigation through message action if its empty ([#2577](https://github.com/GetStream/stream-chat-react-native/issues/2577)) ([a40facd](https://github.com/GetStream/stream-chat-react-native/commit/a40facd09a620138db9bb27ba4df00de875b7c81))
- sound in silent mode for audio attachments ([87b32c5](https://github.com/GetStream/stream-chat-react-native/commit/87b32c5a3560d401fcc12e04382f8b8733d7f792))
- thread reaction list rerender and add prop to enable/disable press on parent message ([#2575](https://github.com/GetStream/stream-chat-react-native/issues/2575)) ([abf6cd8](https://github.com/GetStream/stream-chat-react-native/commit/abf6cd80487e2bf02312339d40253dacac9355cb))

## [5.33.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.32.1...v5.33.0) (2024-06-27)

### Features

- configure ReactionList reaction theme ([#2561](https://github.com/GetStream/stream-chat-react-native/issues/2561)) ([e89fa89](https://github.com/GetStream/stream-chat-react-native/commit/e89fa897a2c9ce0edb342e69938f0bcf0146e344))

### Bug Fixes

- .eslintrc.json warning ([dadce56](https://github.com/GetStream/stream-chat-react-native/commit/dadce5675ce2f7d348bbace19055926e97618d31))
- audio for the video muted when the silent mode is on for iOS ([#2564](https://github.com/GetStream/stream-chat-react-native/issues/2564)) ([abf6f2a](https://github.com/GetStream/stream-chat-react-native/commit/abf6f2a7b0aae829fbf37d337d77da8237f762ac))
- i18n in message rerender issue for MessageText component ([#2566](https://github.com/GetStream/stream-chat-react-native/issues/2566)) ([d8fecbd](https://github.com/GetStream/stream-chat-react-native/commit/d8fecbdb459796889109dc2998eccd3dac4b7182))
- memoization check for i18n translations ([ab5ca71](https://github.com/GetStream/stream-chat-react-native/commit/ab5ca7151961feae4cdcb2796b34391fc7a50b2b))
- memoization issue for ReactionList count ([#2571](https://github.com/GetStream/stream-chat-react-native/issues/2571)) ([99816a4](https://github.com/GetStream/stream-chat-react-native/commit/99816a4df09632ffa684489c45be52671364ae5d))
- upload image issue when clicking a photo using expo-image-picker on Expo 51 ([#2559](https://github.com/GetStream/stream-chat-react-native/issues/2559)) ([d4b90fc](https://github.com/GetStream/stream-chat-react-native/commit/d4b90fc0720afc9d64e0fd99c8dd4ceebf3e2560))

### [5.32.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.32.0...v5.32.1) (2024-06-18)

### Bug Fixes

- empty message list text string crash bug ([#2556](https://github.com/GetStream/stream-chat-react-native/issues/2556)) ([d518e0a](https://github.com/GetStream/stream-chat-react-native/commit/d518e0a2b1bc71db2b36506a136ba843b2f31baa))

## [5.32.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.31.1...v5.32.0) (2024-06-17)

### Features

- global date time formatting through i18n ([#2552](https://github.com/GetStream/stream-chat-react-native/issues/2552)) ([0ad7016](https://github.com/GetStream/stream-chat-react-native/commit/0ad70167956d0392fd8d9d8af07a8c9bc7664790))
- use queryReactions to fetch and show reactions in OverlayReactions. ([#2532](https://github.com/GetStream/stream-chat-react-native/issues/2532)) ([d7c8243](https://github.com/GetStream/stream-chat-react-native/commit/d7c82433c5ff6f483ae8b513565b4bb3adc05411))

### Bug Fixes

- add expo-clipboard to peer deps of expo-package ([#2537](https://github.com/GetStream/stream-chat-react-native/issues/2537)) ([ae279a1](https://github.com/GetStream/stream-chat-react-native/commit/ae279a1f8096d90a10c749441eb9d9acadd1c01d))
- Correct japanese translation ([#2540](https://github.com/GetStream/stream-chat-react-native/issues/2540)) ([64b2f78](https://github.com/GetStream/stream-chat-react-native/commit/64b2f7817ce2516e9586f92be98102cde3a6b697))
- derive reaction list from reaction_groups and show reaction count while maintaining the order ([#2523](https://github.com/GetStream/stream-chat-react-native/issues/2523)) ([46de441](https://github.com/GetStream/stream-chat-react-native/commit/46de441719fbac90ba099efa4b96467057b4fb2e))
- empty message list UI and scrolling issue ([#2533](https://github.com/GetStream/stream-chat-react-native/issues/2533)) ([95e9dc5](https://github.com/GetStream/stream-chat-react-native/commit/95e9dc5e71f3860d196f3dad8ddd0c780052964e))
- message edited label edited time stamp ([#2547](https://github.com/GetStream/stream-chat-react-native/issues/2547)) ([95abb46](https://github.com/GetStream/stream-chat-react-native/commit/95abb46a89d50f41755e94d2e612d11496bf6c5b))
- store message_text_updated_at field in the offline DB ([#2548](https://github.com/GetStream/stream-chat-react-native/issues/2548)) ([ff86bca](https://github.com/GetStream/stream-chat-react-native/commit/ff86bcae435f1c2322981297559dde458cc49fbf))
- use i18n-parser for build-translations and improve related scripts ([#2553](https://github.com/GetStream/stream-chat-react-native/issues/2553)) ([6037c4d](https://github.com/GetStream/stream-chat-react-native/commit/6037c4dfb258e6581faa1e525d22dfd8f1079ac5))

### [5.31.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.31.0...v5.31.1) (2024-05-28)

### Bug Fixes

- add back formattedDate prop to MessageFooter ([#2528](https://github.com/GetStream/stream-chat-react-native/issues/2528)) ([e553d50](https://github.com/GetStream/stream-chat-react-native/commit/e553d50bdbfa91455bb27c2eda58cfaaf1aca873))

## [5.31.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.30.0...v5.31.0) (2024-05-23)

### Features

- support file_size config in file and image upload ([#2517](https://github.com/GetStream/stream-chat-react-native/issues/2517)) ([d4f5449](https://github.com/GetStream/stream-chat-react-native/commit/d4f54497d9930573a9498cb8c4f953d0ef2e1abf))

### Bug Fixes

- add undefined check for message when checking for isMessageUnread ([#2518](https://github.com/GetStream/stream-chat-react-native/issues/2518)) ([b0a2ce0](https://github.com/GetStream/stream-chat-react-native/commit/b0a2ce0d6710df2085ebabf315d531eba807f6ac))

## [5.30.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.29.0...v5.30.0) (2024-05-16)

### Features

- show edited message label in message UI ([#2514](https://github.com/GetStream/stream-chat-react-native/issues/2514)) ([e19be3c](https://github.com/GetStream/stream-chat-react-native/commit/e19be3ca85ea21c29deb3e26bc43c5e8d1f7c6d5))

### Bug Fixes

- channel.lastRead() returns null after posting a message ([#2480](https://github.com/GetStream/stream-chat-react-native/issues/2480)) ([851d314](https://github.com/GetStream/stream-chat-react-native/commit/851d3148555fc2eaf9927271089b56f6c4bde02d))
- handle react native audio recorder player optionally ([#2515](https://github.com/GetStream/stream-chat-react-native/issues/2515)) ([bdca957](https://github.com/GetStream/stream-chat-react-native/commit/bdca95725c7089ea75154b7c9dfa8730c5be9a97))
- incorrect mentioned users regex users with same prefix ([#2508](https://github.com/GetStream/stream-chat-react-native/issues/2508)) ([c73fd35](https://github.com/GetStream/stream-chat-react-native/commit/c73fd35e939192d62202d7bff3687211b2754643))
- new message in empty messagelist and channel preview latest message ([#2509](https://github.com/GetStream/stream-chat-react-native/issues/2509)) ([fb971a6](https://github.com/GetStream/stream-chat-react-native/commit/fb971a67da203f0783209af5b505758a7504dc42))
- remove redundant console.logs from Audio.ts ([a9a308a](https://github.com/GetStream/stream-chat-react-native/commit/a9a308a58d596b923c110821b6b3e266b4607d5b))
- Stream chat fix http no such file ([#2512](https://github.com/GetStream/stream-chat-react-native/issues/2512)) ([b9cb890](https://github.com/GetStream/stream-chat-react-native/commit/b9cb8905e2783c95ac0c2b203197475abfccde21))

## [5.29.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.28.1...v5.29.0) (2024-05-02)

### Features

- async audio ([#2501](https://github.com/GetStream/stream-chat-react-native/issues/2501)) ([871cdd2](https://github.com/GetStream/stream-chat-react-native/commit/871cdd2be5b7b7790d8dcebbbcd46ef2082def13))

### [5.28.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.28.0...v5.28.1) (2024-04-26)

### Bug Fixes

- image gallery handle height ts issue ([#2496](https://github.com/GetStream/stream-chat-react-native/issues/2496)) ([51f68aa](https://github.com/GetStream/stream-chat-react-native/commit/51f68aad495cdca036f6bbd080b3031a7d3abc14))

## [5.28.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.27.1...v5.28.0) (2024-04-23)

### Features

- add sender and receiver message theme background color ([#2485](https://github.com/GetStream/stream-chat-react-native/issues/2485)) ([7c2567c](https://github.com/GetStream/stream-chat-react-native/commit/7c2567ca684ecb7d883b550deca7d37c3ddcfd5b))
- introduce grouped message theming for message and fix message pinned header styles ([#2488](https://github.com/GetStream/stream-chat-react-native/issues/2488)) ([93a7b25](https://github.com/GetStream/stream-chat-react-native/commit/93a7b2546372c090558333a6c7a95dba5be7df1f))

### Bug Fixes

- broken imports in SDK as per TS ([#2487](https://github.com/GetStream/stream-chat-react-native/issues/2487)) ([6d7af92](https://github.com/GetStream/stream-chat-react-native/commit/6d7af925d7e772506d90d0ef169ec3f3f77e6288))
- improve attachment picker and image gallery bottom sheet implementation ([#2490](https://github.com/GetStream/stream-chat-react-native/issues/2490)) ([54bd86f](https://github.com/GetStream/stream-chat-react-native/commit/54bd86fab5fcfa3b68601cf97f0c88117a8c47e7))
- return type of setInterval and setTimeout ([#2489](https://github.com/GetStream/stream-chat-react-native/issues/2489)) ([46f5fef](https://github.com/GetStream/stream-chat-react-native/commit/46f5fefba7c59fbe1647dd5b9db9ddfada58f51f))
- ts issue in getPhotos around Platform.Version ([#2493](https://github.com/GetStream/stream-chat-react-native/issues/2493)) ([1f3751a](https://github.com/GetStream/stream-chat-react-native/commit/1f3751ae4d7cb594b1e06ab62b1e6a0157631773))

### [5.27.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.27.0...v5.27.1) (2024-04-15)

### Bug Fixes

- giphy border radius and color issue ([cfcb22e](https://github.com/GetStream/stream-chat-react-native/commit/cfcb22e4a1575020919f85c6a77c984a2dd7f5eb))
- giphy border radius and color issue ([#2484](https://github.com/GetStream/stream-chat-react-native/issues/2484)) ([8814112](https://github.com/GetStream/stream-chat-react-native/commit/8814112496f21a09efb99bea4fb8ef355d727404))
- messages not received when connection recovered and do not reload channel when sending message ([#2479](https://github.com/GetStream/stream-chat-react-native/issues/2479)) ([8dff165](https://github.com/GetStream/stream-chat-react-native/commit/8dff165ca21e134d07cf806c1b407546b701131d))

## [5.27.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.26.0...v5.27.0) (2024-04-03)

### Features

- add customizability for attachment picker ios select more photos component ([#2458](https://github.com/GetStream/stream-chat-react-native/issues/2458)) ([bacabd9](https://github.com/GetStream/stream-chat-react-native/commit/bacabd96482d40b1847bb57464b593a4c3798ed1))
- expo 50 version upgrade in sample app ([#2463](https://github.com/GetStream/stream-chat-react-native/issues/2463)) ([4f39e6a](https://github.com/GetStream/stream-chat-react-native/commit/4f39e6a9149db2ac1991501aa34b2daed4f22f34))

### Bug Fixes

- **offline-support:** foreign constraint failure ([#2472](https://github.com/GetStream/stream-chat-react-native/issues/2472)) ([0119754](https://github.com/GetStream/stream-chat-react-native/commit/0119754be82657109c47d24b299b8db331df5a12))
- add channel prop to ChannelPreviewStatus and fix docs props information ([#2455](https://github.com/GetStream/stream-chat-react-native/issues/2455)) ([2ce2548](https://github.com/GetStream/stream-chat-react-native/commit/2ce2548679c304cffe26f662ac7b2a73a9fcef93))
- add missing support for scroll to messageid inside thread ([0b53ffb](https://github.com/GetStream/stream-chat-react-native/commit/0b53ffbdd401c1d48979460b6bbb251d4972f75f))
- attachment picker ios select more photos component theme ([22c57e3](https://github.com/GetStream/stream-chat-react-native/commit/22c57e328c69102c220ea432fa6e9cb47406c276))
- crashes due to negative bottom sheet snap points ([#2473](https://github.com/GetStream/stream-chat-react-native/issues/2473)) ([746280a](https://github.com/GetStream/stream-chat-react-native/commit/746280ae6488e189291f8bae5ffeb5929de3f100))
- deprecate global config from usage and add resizableCDNHosts to resizableCDNHosts ([#2457](https://github.com/GetStream/stream-chat-react-native/issues/2457)) ([47d503d](https://github.com/GetStream/stream-chat-react-native/commit/47d503d8e82bad5b4692ab2a2eda16883972b133))
- image gallery image opening issue ([dbd3805](https://github.com/GetStream/stream-chat-react-native/commit/dbd3805832c6dee6d5114edb19b9560bb795bebd))
- offline support saving cyclic structure ([#2469](https://github.com/GetStream/stream-chat-react-native/issues/2469)) ([792b4c9](https://github.com/GetStream/stream-chat-react-native/commit/792b4c9e09138cafdcb564649274b24d21d5a7f3))
- playing video in image gallery even when thumb_url not present ([#2466](https://github.com/GetStream/stream-chat-react-native/issues/2466)) ([14fb017](https://github.com/GetStream/stream-chat-react-native/commit/14fb01787ee82e7db33056efe96ca586bad6ef5a))
- scroll to bottom issue when the message list is empty ([#2471](https://github.com/GetStream/stream-chat-react-native/issues/2471)) ([a05573f](https://github.com/GetStream/stream-chat-react-native/commit/a05573fcdb024c270c06c1223125d90f53859817))
- theme for MessageList and SendMessageDisallowedIndicator ([#2470](https://github.com/GetStream/stream-chat-react-native/issues/2470)) ([a2119af](https://github.com/GetStream/stream-chat-react-native/commit/a2119afa86980ab7db03981394427783d47ecd46))
- **offline-support:** when user is not connected don't render null ([#2462](https://github.com/GetStream/stream-chat-react-native/issues/2462)) ([1934634](https://github.com/GetStream/stream-chat-react-native/commit/19346344e40867d4b8f06843ac930c2e3fd30ce7))
- undefined local states for reaction count ([#2460](https://github.com/GetStream/stream-chat-react-native/issues/2460)) ([e2c94d8](https://github.com/GetStream/stream-chat-react-native/commit/e2c94d80ce1d71addcccc0043681053591349ddf))

## [5.26.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.25.0...v5.26.0) (2024-03-08)

### Features

- add optional logging for sqlite methods ([#2453](https://github.com/GetStream/stream-chat-react-native/issues/2453)) ([3f39283](https://github.com/GetStream/stream-chat-react-native/commit/3f392830db7e3880366034a71b4e42bcebd9f075))
- add portuguese translation ([#2224](https://github.com/GetStream/stream-chat-react-native/issues/2224)) ([ecffe87](https://github.com/GetStream/stream-chat-react-native/commit/ecffe87bbb0756e535f9943cdb241665d5009537))

### Bug Fixes

- add back channel prop to ChannelPreviewTitle and ChannelPreviewUnreadCount ([#2451](https://github.com/GetStream/stream-chat-react-native/issues/2451)) ([b317e18](https://github.com/GetStream/stream-chat-react-native/commit/b317e18b85c1c09beaf65cbd9b3cc86fc1e4b8f4))
- authorNameFooterContainer theme in Card component ([#2449](https://github.com/GetStream/stream-chat-react-native/issues/2449)) ([068d722](https://github.com/GetStream/stream-chat-react-native/commit/068d72265d2f9200d5f9434a9ec14e3c5a7534e6))
- disable auto merge sets messages addition ([392af2c](https://github.com/GetStream/stream-chat-react-native/commit/392af2c16722c1a34a78d500d8a14cdd73fe5f8d))
- do not merge message sets during targeted message highlighting ([5ec367d](https://github.com/GetStream/stream-chat-react-native/commit/5ec367df4ab7e4d33ec4766f55bcc70f530e81d4))
- race condition on initial channel load with a message id ([11126eb](https://github.com/GetStream/stream-chat-react-native/commit/11126ebef1ea948b5ee2d6c0b89cad62fd99725c))
- scroll to message after channel state is copied reliably ([93f521b](https://github.com/GetStream/stream-chat-react-native/commit/93f521b30b9cf6b272837a4ecfea7473440b1bf7))

## [5.25.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.24.0...v5.25.0) (2024-02-29)

### Features

- ability to override the emoji auto complete search input results using emojiSearchIndex ([#2423](https://github.com/GetStream/stream-chat-react-native/issues/2423)) ([e1dc39f](https://github.com/GetStream/stream-chat-react-native/commit/e1dc39f40c311c3ff9e9074b208b6537d6c6ca3e))
- add a way to insert a custom field into a message through message input context ([#2422](https://github.com/GetStream/stream-chat-react-native/issues/2422)) ([1f46e31](https://github.com/GetStream/stream-chat-react-native/commit/1f46e31f6662e3179b77483812cd1abe5b1fe15e))
- introduce upload progress indicator spinner theme color ([#2437](https://github.com/GetStream/stream-chat-react-native/issues/2437)) ([9d2ff5f](https://github.com/GetStream/stream-chat-react-native/commit/9d2ff5f565e819293bca68e7d85b429eee57764c))

### Bug Fixes

- auto complete suggestion list container theme ([#2429](https://github.com/GetStream/stream-chat-react-native/issues/2429)) ([93b1eb2](https://github.com/GetStream/stream-chat-react-native/commit/93b1eb2ef9e29c707fd01523175027e90357fd16))
- channel disabled/frozen UI re-render issue ([#2436](https://github.com/GetStream/stream-chat-react-native/issues/2436)) ([f18e4a5](https://github.com/GetStream/stream-chat-react-native/commit/f18e4a5bfbcb7b2c1cce6d3e2933061109da7ae9))
- do not render channels on offline support but db init ([#2444](https://github.com/GetStream/stream-chat-react-native/issues/2444)) ([2a6a6da](https://github.com/GetStream/stream-chat-react-native/commit/2a6a6da047f08395a3e992f6e3eb640ace0c78f4))
- lint in language translations ([#2421](https://github.com/GetStream/stream-chat-react-native/issues/2421)) ([ed8adc0](https://github.com/GetStream/stream-chat-react-native/commit/ed8adc0e975d1e66d480ba72ef2214b6abf539c0))
- undefined thumb_url when image grid opens in image gallery ([#2438](https://github.com/GetStream/stream-chat-react-native/issues/2438)) ([00c817a](https://github.com/GetStream/stream-chat-react-native/commit/00c817a2e267fcb75053f17590ced4685eccd070))

## [5.24.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.23.2...v5.24.0) (2024-02-08)

### Features

- add ability to handle bounced message ([#2415](https://github.com/GetStream/stream-chat-react-native/issues/2415)) ([a2ed1bd](https://github.com/GetStream/stream-chat-react-native/commit/a2ed1bd83f7605551387d6704fdb689588c6f3e5))
- Moderation: show Blocked messages in SDK ([#2408](https://github.com/GetStream/stream-chat-react-native/issues/2408)) ([5d76f6e](https://github.com/GetStream/stream-chat-react-native/commit/5d76f6e597be20fc360ec3b179196fa932a6bbac))

### Bug Fixes

- keyboard transition issue when switching from attachment picker to keyboard ([#2404](https://github.com/GetStream/stream-chat-react-native/issues/2404)) ([965691f](https://github.com/GetStream/stream-chat-react-native/commit/965691f3f76d60b12844839291256aa5dc28c5cd))
- my message theme not passed to overlay ([#2416](https://github.com/GetStream/stream-chat-react-native/issues/2416)) ([3589004](https://github.com/GetStream/stream-chat-react-native/commit/3589004df4020ad428675b97d6b2d03b0f6b4bb1))
- outdated unread count on offline support ([#2412](https://github.com/GetStream/stream-chat-react-native/issues/2412)) ([4d1bf2d](https://github.com/GetStream/stream-chat-react-native/commit/4d1bf2d8ae495b44df8ebc49d2f7e18fe19c0f5b))
- scroll to bottom when message is removed from message list ([#2411](https://github.com/GetStream/stream-chat-react-native/issues/2411)) ([88238fd](https://github.com/GetStream/stream-chat-react-native/commit/88238fd0f362e83cb4c44d07186121f2bca44909))
- send button icon theme ([#2417](https://github.com/GetStream/stream-chat-react-native/issues/2417)) ([14ab52f](https://github.com/GetStream/stream-chat-react-native/commit/14ab52f5c3ffdc2076f3a33628d7ff2e2e5c15ee))

### [5.23.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.23.1...v5.23.2) (2024-01-23)

### Bug Fixes

- autocomplete suggestion list scroll issue ([#2394](https://github.com/GetStream/stream-chat-react-native/issues/2394)) ([8c8bfad](https://github.com/GetStream/stream-chat-react-native/commit/8c8bfad564e36c8311ae929b202737484cd8dc59))
- unnecessary thread reload ([#2397](https://github.com/GetStream/stream-chat-react-native/issues/2397)) ([da7eb56](https://github.com/GetStream/stream-chat-react-native/commit/da7eb56632356600cb6c39da9720d3c5f887ceb9))

### [5.23.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.23.0...v5.23.1) (2024-01-22)

### Bug Fixes

- crash when sending a very long emoji ([#2392](https://github.com/GetStream/stream-chat-react-native/issues/2392)) ([e96e9bf](https://github.com/GetStream/stream-chat-react-native/commit/e96e9bfd5e9f150d70f4d89f77c1e5519a4b97fc))

## [5.23.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.22.1...v5.23.0) (2024-01-18)

### Features

- compress images selected through file picker while upload ([#2359](https://github.com/GetStream/stream-chat-react-native/issues/2359)) ([71c756d](https://github.com/GetStream/stream-chat-react-native/commit/71c756d41b410650199a70601f254df68fed53d8))
- introduce focused message input styling using theme ([#2336](https://github.com/GetStream/stream-chat-react-native/issues/2336)) ([e22b8f1](https://github.com/GetStream/stream-chat-react-native/commit/e22b8f116bd3e77853043bbda649a4e34ae85af5))
- optimise message list scrolling performance ([#2388](https://github.com/GetStream/stream-chat-react-native/issues/2388)) ([09737b8](https://github.com/GetStream/stream-chat-react-native/commit/09737b85fa973c4445bb98ae33061307ce2db3d0)), closes [#2352](https://github.com/GetStream/stream-chat-react-native/issues/2352) [#2348](https://github.com/GetStream/stream-chat-react-native/issues/2348) [#2350](https://github.com/GetStream/stream-chat-react-native/issues/2350) [#2359](https://github.com/GetStream/stream-chat-react-native/issues/2359) [#2355](https://github.com/GetStream/stream-chat-react-native/issues/2355)

### Bug Fixes

- do not clear the scroll failure timeouts before the failure scroll completes execution ([#2347](https://github.com/GetStream/stream-chat-react-native/issues/2347)) ([054dcf0](https://github.com/GetStream/stream-chat-react-native/commit/054dcf0ec3a1a73c53dfb39e060a7ead529bc7bb))
- emoji skin_variations undefined warning when emoji is not found ([#2381](https://github.com/GetStream/stream-chat-react-native/issues/2381)) ([206910d](https://github.com/GetStream/stream-chat-react-native/commit/206910d9be7fb5d0ab16fc095720e59121e183dd))
- incorrect message list state when non recent messages are loaded ([#2342](https://github.com/GetStream/stream-chat-react-native/issues/2342)) ([11e8b01](https://github.com/GetStream/stream-chat-react-native/commit/11e8b013f9b044444ba16f7f2ce2134dd0810118))
- limit to max 3 render windows for channel around message method ([c449795](https://github.com/GetStream/stream-chat-react-native/commit/c4497958aaafe9d23fe7fd914033aedc85f432b3))
- make iOS14RefreshGallerySelection optional ([#2346](https://github.com/GetStream/stream-chat-react-native/issues/2346)) ([ed083e9](https://github.com/GetStream/stream-chat-react-native/commit/ed083e9a5023dc1a1348034e49189f295e9a7377))
- message action list item title theme ([#2352](https://github.com/GetStream/stream-chat-react-native/issues/2352)) ([615c47c](https://github.com/GetStream/stream-chat-react-native/commit/615c47c48fb1779b56e657b7a18f0c69358628ed))
- myMessageTheme prop change did not cause a rerender ([#2390](https://github.com/GetStream/stream-chat-react-native/issues/2390)) ([b45417f](https://github.com/GetStream/stream-chat-react-native/commit/b45417fc6b00d57da054178436d5d699ff1eb155))
- null check attachment duration ([#2348](https://github.com/GetStream/stream-chat-react-native/issues/2348)) ([0f516cd](https://github.com/GetStream/stream-chat-react-native/commit/0f516cdfa5479e0ff0fc9f8fc2d58044d46f67eb))
- parsing links from message text having links in markdown format ([#2391](https://github.com/GetStream/stream-chat-react-native/issues/2391)) ([0b62d4f](https://github.com/GetStream/stream-chat-react-native/commit/0b62d4fd436c364d2a48d19cdac5240e648a0460))
- remove url encoding ([#2345](https://github.com/GetStream/stream-chat-react-native/issues/2345)) ([7d33f05](https://github.com/GetStream/stream-chat-react-native/commit/7d33f056892839da5933f8e59cd28569ee9fe02a))
- width and height passed to ImageResizer were reversed ([#2350](https://github.com/GetStream/stream-chat-react-native/issues/2350)) ([8523efb](https://github.com/GetStream/stream-chat-react-native/commit/8523efb039bea1e080d542d2506c2628f4ca2fa0))

### [5.22.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.22.0...v5.22.1) (2023-11-29)

### Bug Fixes

- upgrade stream-chat to fix uploadFile issue ([#2334](https://github.com/GetStream/stream-chat-react-native/issues/2334)) ([e9f88cc](https://github.com/GetStream/stream-chat-react-native/commit/e9f88cc5278085314978d86619639cdda2c72d8b))

## [5.22.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.21.0...v5.22.0) (2023-11-28)

### Features

- add empty channel list translations ([#2307](https://github.com/GetStream/stream-chat-react-native/issues/2307)) ([e286ce6](https://github.com/GetStream/stream-chat-react-native/commit/e286ce6d59264256ecc7b790ffb70a404bcf6bb2))
- Add Spanish translations ([#2292](https://github.com/GetStream/stream-chat-react-native/issues/2292)) ([899aaf2](https://github.com/GetStream/stream-chat-react-native/commit/899aaf2219ff8f2d0c536000f93ea584c0ee7a7a))
- add theme to override the reaction list icon color ([#2306](https://github.com/GetStream/stream-chat-react-native/issues/2306)) ([c30bd36](https://github.com/GetStream/stream-chat-react-native/commit/c30bd361716d94fd8a3b85cb46a5ad63a8211044))
- update stream-chat package to 8.14.3 ([89b5efa](https://github.com/GetStream/stream-chat-react-native/commit/89b5efa4e9afca8880cf1ecd2a3c7f775aad7355))

### Bug Fixes

- app crash when the message links have special characters in it ([#2318](https://github.com/GetStream/stream-chat-react-native/issues/2318)) ([b54afee](https://github.com/GetStream/stream-chat-react-native/commit/b54afeefa5f6cb86a7a84c4d0d9b47c2b60602fc))
- auto restart video in gallery when end reached on Expo ([#2304](https://github.com/GetStream/stream-chat-react-native/issues/2304)) ([9bfa408](https://github.com/GetStream/stream-chat-react-native/commit/9bfa40873d6996bb5f08818f7a78e02d3b0edc9a))
- do not send two upload requests when offline support is enabled ([#2328](https://github.com/GetStream/stream-chat-react-native/issues/2328)) ([c05b335](https://github.com/GetStream/stream-chat-react-native/commit/c05b3350c470fcdc553bff50cf97337d95459cea)), closes [#2331](https://github.com/GetStream/stream-chat-react-native/issues/2331)
- if camera permission cannot be requested go to settings ([#2299](https://github.com/GetStream/stream-chat-react-native/issues/2299)) ([80c2c36](https://github.com/GetStream/stream-chat-react-native/commit/80c2c3677211c6e87c9f697df30034e39ff338a1))
- inability to handle long URLs with params properly when clicked on message ([#2321](https://github.com/GetStream/stream-chat-react-native/issues/2321)) ([8cbc927](https://github.com/GetStream/stream-chat-react-native/commit/8cbc9279d4440083751602d0d4f5565dcc9ebea7))
- issue with camera permissions when clicking the camera picker ([#2315](https://github.com/GetStream/stream-chat-react-native/issues/2315)) ([2e39142](https://github.com/GetStream/stream-chat-react-native/commit/2e3914221319917a9f8e3d4b7c18c6810796748e))
- sample-app crash because of viewport changes ([#2313](https://github.com/GetStream/stream-chat-react-native/issues/2313)) ([be241e1](https://github.com/GetStream/stream-chat-react-native/commit/be241e16690d85fc6d7a123ce304a355ff19e01c))
- unnecessary reanimated warning ([#2311](https://github.com/GetStream/stream-chat-react-native/issues/2311)) ([e723d16](https://github.com/GetStream/stream-chat-react-native/commit/e723d163be4056ad72d694789ce7fb7c45e2ea0f))
- update dimensions dynamically in the SDK ([#2310](https://github.com/GetStream/stream-chat-react-native/issues/2310)) ([813cb12](https://github.com/GetStream/stream-chat-react-native/commit/813cb12b82b8f8d6298c9e5e42b788b057c6068e))
- update editing and quoted state within context correctly ([#2333](https://github.com/GetStream/stream-chat-react-native/issues/2333)) ([2c50dc8](https://github.com/GetStream/stream-chat-react-native/commit/2c50dc89981c1326560acbf51302b23cc8dea032))
- upload progress indicator component type ([#2325](https://github.com/GetStream/stream-chat-react-native/issues/2325)) ([e0dbfae](https://github.com/GetStream/stream-chat-react-native/commit/e0dbfaed8955280723fd3cc8bc6f0f1b51d849fd))

## [5.21.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.20.0...v5.21.0) (2023-11-09)

### Features

- add ability to customize the message error component ([#2296](https://github.com/GetStream/stream-chat-react-native/issues/2296)) ([cf1734b](https://github.com/GetStream/stream-chat-react-native/commit/cf1734bd6492c105633a43954a1d7b1798e90b04))
- add maximum file size limit release translations ([#2294](https://github.com/GetStream/stream-chat-react-native/issues/2294)) ([357c77a](https://github.com/GetStream/stream-chat-react-native/commit/357c77aab8fda5a72282fc3d40087515c8008ff9))
- support refreshing photo selection on iOS ([#2291](https://github.com/GetStream/stream-chat-react-native/issues/2291)) ([5613dfd](https://github.com/GetStream/stream-chat-react-native/commit/5613dfd28eaac32ad15167cfd3d2f61f534508f4))

### Bug Fixes

- apply max file size limit translations ([#2295](https://github.com/GetStream/stream-chat-react-native/issues/2295)) ([20bbaed](https://github.com/GetStream/stream-chat-react-native/commit/20bbaedcdd728d268a723e5dbbacdc46f09adb48))
- resolve mentioned user as user rather than link ([#2289](https://github.com/GetStream/stream-chat-react-native/issues/2289)) ([ff07769](https://github.com/GetStream/stream-chat-react-native/commit/ff077693c96bcd87633f0d47e5240fe947abd8ed))

## [5.20.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.19.3...v5.20.0) (2023-11-06)

### Features

- apply theme to SendButton internal icons ([#2280](https://github.com/GetStream/stream-chat-react-native/issues/2280)) ([c884bf2](https://github.com/GetStream/stream-chat-react-native/commit/c884bf2a9d1df0ede204c03adbd12124fe2ef6f4))
- upgrade axios to v1 ([#2281](https://github.com/GetStream/stream-chat-react-native/issues/2281)) ([ec7767c](https://github.com/GetStream/stream-chat-react-native/commit/ec7767c3e83abe117c0dd052939eac437a3522a4))

### Bug Fixes

- **expo:** do not show reconnecting status while showing gallery ([63f5a8a](https://github.com/GetStream/stream-chat-react-native/commit/63f5a8a337a7366c7094aa37022c21d04e6aba47))
- crash when opening null url ([#2134](https://github.com/GetStream/stream-chat-react-native/issues/2134)) ([660c19d](https://github.com/GetStream/stream-chat-react-native/commit/660c19d20d007268d18bebd75c6f9328fdf48e16))
- multiple mentions render in message text ([#2286](https://github.com/GetStream/stream-chat-react-native/issues/2286)) ([97e9c46](https://github.com/GetStream/stream-chat-react-native/commit/97e9c46260d141d0d98ec5681eb30be992a41374))

### [5.19.3](https://github.com/GetStream/stream-chat-react-native/compare/v5.19.2...v5.19.3) (2023-10-26)

### Bug Fixes

- overlay reactions got cut off when it was not scrollable ([6cfdfbc](https://github.com/GetStream/stream-chat-react-native/commit/6cfdfbc6df3d6b7aa17b471ccd596f130f7914a9))

### [5.19.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.19.1...v5.19.2) (2023-10-20)

### Bug Fixes

- issue with String.replaceAll being undefined function ([#2271](https://github.com/GetStream/stream-chat-react-native/issues/2271)) ([af9050a](https://github.com/GetStream/stream-chat-react-native/commit/af9050a3fb46346ed5d0ba387b42d5a85d937e93))

### [5.19.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.19.0...v5.19.1) (2023-10-19)

### Bug Fixes

- update stream-chat to fix failing get requests with undefined param ([#2269](https://github.com/GetStream/stream-chat-react-native/issues/2269)) ([a85d71a](https://github.com/GetStream/stream-chat-react-native/commit/a85d71af17c87aaa0703a6d71bce0d4bd704266e))

## [5.19.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.18.1...v5.19.0) (2023-10-11)

### Features

- upgrade bottom-sheet to 4.4.8 ([#2255](https://github.com/GetStream/stream-chat-react-native/issues/2255)) ([52b69b0](https://github.com/GetStream/stream-chat-react-native/commit/52b69b0c5081ac0e18d83fa5b8d11f90f2683c75))
- upgrade bottom-sheet to 4.4.8 ([#2255](https://github.com/GetStream/stream-chat-react-native/issues/2255)) ([e5760e9](https://github.com/GetStream/stream-chat-react-native/commit/e5760e9a62474b52efe7a9ebafb2c4e717ba749c))

### [5.18.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.18.0...v5.18.1) (2023-10-04)

### Bug Fixes

- long message content overflowing issue in overlay ([#2244](https://github.com/GetStream/stream-chat-react-native/issues/2244)) ([0e37670](https://github.com/GetStream/stream-chat-react-native/commit/0e37670063fdda71680fc64e119ec0533150459c))
- missing Japanese translation ([#2243](https://github.com/GetStream/stream-chat-react-native/issues/2243)) ([ed2754f](https://github.com/GetStream/stream-chat-react-native/commit/ed2754f9fc011eb91f007789308950b50b66363b))
- url param serialisation issue on iOS 17 ([#2246](https://github.com/GetStream/stream-chat-react-native/issues/2246)) ([0f23d93](https://github.com/GetStream/stream-chat-react-native/commit/0f23d93079c18301aa5717e9140c247e15e307dd))

## [5.18.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.17.1...v5.18.0) (2023-09-26)

### Features

- customize message padding ([#2202](https://github.com/GetStream/stream-chat-react-native/issues/2202)) ([b2f3708](https://github.com/GetStream/stream-chat-react-native/commit/b2f37084e50d5d3232cf5348c90a083fd5211048))

### Bug Fixes

- add pointerEvents to ReactionList ([#2196](https://github.com/GetStream/stream-chat-react-native/issues/2196)) ([f559a0f](https://github.com/GetStream/stream-chat-react-native/commit/f559a0f304f69b1f04613e646a4887bda170b1f9))
- fix reply border style ([#2197](https://github.com/GetStream/stream-chat-react-native/issues/2197)) ([0e84191](https://github.com/GetStream/stream-chat-react-native/commit/0e84191525ab33b713ddd065e3a3933f6000a540))
- inline unread count indicator flickering on muted channels ([#2232](https://github.com/GetStream/stream-chat-react-native/issues/2232)) ([b55d561](https://github.com/GetStream/stream-chat-react-native/commit/b55d56147e387f2efebc4cc33aed16c02c528d65))
- iPad landscape mode broke the height reactions list ([#2226](https://github.com/GetStream/stream-chat-react-native/issues/2226)) ([4449c1d](https://github.com/GetStream/stream-chat-react-native/commit/4449c1dd87d3a63b7cec0d5bac4f9f7cdf61e900))
- parsing the links with unconventional tlds ([#2241](https://github.com/GetStream/stream-chat-react-native/issues/2241)) ([a69d73f](https://github.com/GetStream/stream-chat-react-native/commit/a69d73fadd208d54932e328367970a4f62c330ef))
- special character in mentioned user name causes crash ([#2229](https://github.com/GetStream/stream-chat-react-native/issues/2229)) ([1144c5b](https://github.com/GetStream/stream-chat-react-native/commit/1144c5be0c22fa2a0eed41a9c38b40143e0c3ed2))
- unable to apply reaction list fill color ([#2231](https://github.com/GetStream/stream-chat-react-native/issues/2231)) ([0e1659e](https://github.com/GetStream/stream-chat-react-native/commit/0e1659ebc9775a863aa977a3a8785f2d1c794c3a))

### [5.17.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.17.0...v5.17.1) (2023-09-01)

### Bug Fixes

- image/video picker upload issue from expo apps and getLocalAssetURI improvements ([#2220](https://github.com/GetStream/stream-chat-react-native/issues/2220)) ([6bd6ecd](https://github.com/GetStream/stream-chat-react-native/commit/6bd6ecd82702e620efbc95b28da2b01aa6d0252d))
- order of application of theme for gallery images ([#2221](https://github.com/GetStream/stream-chat-react-native/issues/2221)) ([64ef4e3](https://github.com/GetStream/stream-chat-react-native/commit/64ef4e318bd7959d394f569b75ff1d6d4c4f8e4d))

## [5.17.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.16.0...v5.17.0) (2023-08-30)

### Features

- introduce ability to add theme for the gallery image thumbnail ([#2216](https://github.com/GetStream/stream-chat-react-native/issues/2216)) ([5ea9a76](https://github.com/GetStream/stream-chat-react-native/commit/5ea9a761e76f1e9e7881152286e50dc7342550b2))

### Bug Fixes

- remove message from local state when the status is failed ([#2214](https://github.com/GetStream/stream-chat-react-native/issues/2214)) ([8c00f62](https://github.com/GetStream/stream-chat-react-native/commit/8c00f624171da52d72557d97064669af6ca00dea)), closes [#2215](https://github.com/GetStream/stream-chat-react-native/issues/2215)

## [5.16.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.15.3...v5.16.0) (2023-08-07)

### Features

- add ability to autoplay videos in gallery ([#2195](https://github.com/GetStream/stream-chat-react-native/issues/2195)) ([88dca0c](https://github.com/GetStream/stream-chat-react-native/commit/88dca0c5da13b05a1e07566d0d805169f765a248))

### Bug Fixes

- android picker loop on refuse permission ([#2130](https://github.com/GetStream/stream-chat-react-native/issues/2130)) ([133affc](https://github.com/GetStream/stream-chat-react-native/commit/133affc427c5a9efb49304bbea6edd29c8d4bedf))
- date separators were not visible if previous message was same day of the week ([#2200](https://github.com/GetStream/stream-chat-react-native/issues/2200)) ([e359465](https://github.com/GetStream/stream-chat-react-native/commit/e3594656cf7bdb655831dfdc5de6f8554acc45a5))
- issue with picking files through filePicker with recent version of expo-document-picker ([#2203](https://github.com/GetStream/stream-chat-react-native/issues/2203)) ([b7d1fa6](https://github.com/GetStream/stream-chat-react-native/commit/b7d1fa690a5138e89cfacf63b11be6af28d45747))
- video upload issue through image picker ([#2204](https://github.com/GetStream/stream-chat-react-native/issues/2204)) ([8dbd9a8](https://github.com/GetStream/stream-chat-react-native/commit/8dbd9a868873f4b64ae3772a0af73c2a1daef719))

### [5.15.3](https://github.com/GetStream/stream-chat-react-native/compare/v5.15.2...v5.15.3) (2023-07-18)

### Bug Fixes

- do not render message list items when channel is disconnected ([#2179](https://github.com/GetStream/stream-chat-react-native/issues/2179)) ([53d29c2](https://github.com/GetStream/stream-chat-react-native/commit/53d29c2281c41ad57ccbb78d2dcd27b074832b25))
- hmr issue due to disconnect ([#2169](https://github.com/GetStream/stream-chat-react-native/issues/2169)) ([9c8150f](https://github.com/GetStream/stream-chat-react-native/commit/9c8150fcc08f84a7c5ecbd892e6b327f66729382))
- image upload issue for expo apps ([#2166](https://github.com/GetStream/stream-chat-react-native/issues/2166)) ([84b8a13](https://github.com/GetStream/stream-chat-react-native/commit/84b8a1377a712250fb76a67a0ec7a2fd3c657fb8))
- message action list border overflow ([#2167](https://github.com/GetStream/stream-chat-react-native/issues/2167)) ([ec515b6](https://github.com/GetStream/stream-chat-react-native/commit/ec515b6e80cba456855311143054b4ea1b093bd8))
- ui issue when customizing unread count when there is no count ([#2180](https://github.com/GetStream/stream-chat-react-native/issues/2180)) ([7254bb6](https://github.com/GetStream/stream-chat-react-native/commit/7254bb6cc6a2b5e715f163e5b28e3b98098cbef1))

### [5.15.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.15.1...v5.15.2) (2023-07-03)

### Bug Fixes

- do not sync if last sync is too old ([#2161](https://github.com/GetStream/stream-chat-react-native/issues/2161)) ([3b5e2ff](https://github.com/GetStream/stream-chat-react-native/commit/3b5e2ffe0e836bba86e186ca642317e5626de811))
- double check whether we scroll to an existing index when messageId is… ([#2148](https://github.com/GetStream/stream-chat-react-native/issues/2148)) ([a87b095](https://github.com/GetStream/stream-chat-react-native/commit/a87b0951dc3a8868ec4481f438d312bedaaad4a5))
- message status failed shows sent check mark ([#2127](https://github.com/GetStream/stream-chat-react-native/issues/2127)) ([00941e7](https://github.com/GetStream/stream-chat-react-native/commit/00941e776cfcb6d82d5e444fa3cc4295e40435b5))

### [5.15.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.15.0...v5.15.1) (2023-06-12)

### Bug Fixes

- incorrect typing of getPhotos between expo and native ([#2146](https://github.com/GetStream/stream-chat-react-native/issues/2146)) ([0fa3d94](https://github.com/GetStream/stream-chat-react-native/commit/0fa3d9480a2a044ecda15e970266a62c942695b8))
- use ChannelPreviewMutedStatus prop in the ChannelList ([#2128](https://github.com/GetStream/stream-chat-react-native/issues/2128)) ([4b3010a](https://github.com/GetStream/stream-chat-react-native/commit/4b3010a0100d00c5f4229369ad2d45c60e64d090))

## [5.15.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.14.1...v5.15.0) (2023-05-25)

### Features

- upgrading flatlist mvcp dep. ([#2112](https://github.com/GetStream/stream-chat-react-native/issues/2112)) ([3039600](https://github.com/GetStream/stream-chat-react-native/commit/30396003bc7c8736b54138488dbbd0cd2b5287b3))

### Bug Fixes

- do not sync when there are no channels ([#2117](https://github.com/GetStream/stream-chat-react-native/issues/2117)) ([91162ef](https://github.com/GetStream/stream-chat-react-native/commit/91162ef61f58f9173d0540d753ef4c2550b1c540))
- duplicate failed messages on offline support ([fd14657](https://github.com/GetStream/stream-chat-react-native/commit/fd14657175a0fbfea028d638bdea318a5b612356))
- expo optional dependencies import ([#2118](https://github.com/GetStream/stream-chat-react-native/issues/2118)) ([ac3dbf9](https://github.com/GetStream/stream-chat-react-native/commit/ac3dbf9b3b89ccdc886887a5b043f31ff2a20a1a))
- remove default require in expo sharing ([cc549d9](https://github.com/GetStream/stream-chat-react-native/commit/cc549d9763000591fe6e0d6bd30246fe1b433932))
- require expo-document-picker v11 ([#2100](https://github.com/GetStream/stream-chat-react-native/issues/2100)) ([f0def5c](https://github.com/GetStream/stream-chat-react-native/commit/f0def5cebd824a8767ffbde582685a1cbac3fe4f))
- restore failed messages present in db ([#2111](https://github.com/GetStream/stream-chat-react-native/issues/2111)) ([4eb0e16](https://github.com/GetStream/stream-chat-react-native/commit/4eb0e167ea8280e6cd4426500aa6feb956231104))

### [5.14.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.14.0...v5.14.1) (2023-05-15)

### Bug Fixes

- AutoCompleteInput setInputBoxRef typing ([#2095](https://github.com/GetStream/stream-chat-react-native/issues/2095)) ([9fd7cfc](https://github.com/GetStream/stream-chat-react-native/commit/9fd7cfcbc554ef5d813541b53e018cdf16201238))
- make ws connection more robust when user is not set yet ([#2098](https://github.com/GetStream/stream-chat-react-native/issues/2098)) ([548e5ae](https://github.com/GetStream/stream-chat-react-native/commit/548e5ae719870b3bc5fffe851395bc2547227acb))

## [5.14.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.13.0...v5.14.0) (2023-05-02)

### Features

- enabling offline support with RNQS v8 and removing support for v4 ([#2067](https://github.com/GetStream/stream-chat-react-native/issues/2067)) ([22a541c](https://github.com/GetStream/stream-chat-react-native/commit/22a541c13d35188157ccf0d0442ef18142b35086))
- resizable cdn hosts ([#2058](https://github.com/GetStream/stream-chat-react-native/issues/2058)) ([d90a49c](https://github.com/GetStream/stream-chat-react-native/commit/d90a49cc46df1f7f097c95d2473689b818f3d4a8))

### Bug Fixes

- addPinnedMessages after clearing a channel's state ([#2054](https://github.com/GetStream/stream-chat-react-native/issues/2054)) ([1af97ba](https://github.com/GetStream/stream-chat-react-native/commit/1af97babb123a9b3b2957417c19df6b77f70dc91))
- disable send button if enableOfflineSupport is on and images and files are not uploaded ([#2070](https://github.com/GetStream/stream-chat-react-native/issues/2070)) ([832c377](https://github.com/GetStream/stream-chat-react-native/commit/832c3772a1f642fe4b2363a30b4b030a9e371eba))
- missing translation for pinned by ([#2051](https://github.com/GetStream/stream-chat-react-native/issues/2051)) ([478167b](https://github.com/GetStream/stream-chat-react-native/commit/478167b080b8ced93eb41b0ecf30741e8ad63801))
- remove return null check from OverlayProvider and Chat component ([#2039](https://github.com/GetStream/stream-chat-react-native/issues/2039)) ([c3ceb8c](https://github.com/GetStream/stream-chat-react-native/commit/c3ceb8c8d33f5198eba8274c837b91373d84e080))
- upgrade stream-chat version to 8.6.0 to solve offline support update channel preview issue ([4ebf23c](https://github.com/GetStream/stream-chat-react-native/commit/4ebf23cb53005522d58f06d8156ee8897a352da1))

### Reverts

- Revert "chore: upgrade stream-chat version to 8.6.0 (#2077)" (#2078) ([bffe460](https://github.com/GetStream/stream-chat-react-native/commit/bffe460670efa173710930a06e18ffcd0b7d8a05)), closes [#2077](https://github.com/GetStream/stream-chat-react-native/issues/2077) [#2078](https://github.com/GetStream/stream-chat-react-native/issues/2078)

## [5.13.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.12.1...v5.13.0) (2023-04-13)

### Features

- allow to use different i18n library ([#2038](https://github.com/GetStream/stream-chat-react-native/issues/2038)) ([42e9c67](https://github.com/GetStream/stream-chat-react-native/commit/42e9c6749fc278b43cb6ee4a116c50d921840795))

### Bug Fixes

- do not skip initialisation when querying channels ([#2034](https://github.com/GetStream/stream-chat-react-native/issues/2034)) ([f639ffb](https://github.com/GetStream/stream-chat-react-native/commit/f639ffbb5393daa896031d9ad814fc1725aeded8))
- failing optimistic update tests ([ac334ae](https://github.com/GetStream/stream-chat-react-native/commit/ac334aee7211fb378c7e4bcf3073eff46cc8a63b))
- getPhotos doesn't work if you use android targetSdkVersion 33 ([#2036](https://github.com/GetStream/stream-chat-react-native/issues/2036)) ([a17957d](https://github.com/GetStream/stream-chat-react-native/commit/a17957da62111ececf5eb943ed01caec4ac50f3a))
- offline support tests break randomly as they run parallel by default ([#2046](https://github.com/GetStream/stream-chat-react-native/issues/2046)) ([ab2a335](https://github.com/GetStream/stream-chat-react-native/commit/ab2a33598db6a75f32cfd8d0fc3f5d08a27ccd54))
- using Pressable over TouchableOpacity of gesture handle due to unreli… ([#2052](https://github.com/GetStream/stream-chat-react-native/issues/2052)) ([3da078c](https://github.com/GetStream/stream-chat-react-native/commit/3da078cc6db1e8119cc59becbc7ca9d7fc31f894))

### [5.12.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.12.0...v5.12.1) (2023-03-31)

### Bug Fixes

- make takePhoto native handler compatible with latest expo versions ([#2029](https://github.com/GetStream/stream-chat-react-native/issues/2029)) ([6c447dd](https://github.com/GetStream/stream-chat-react-native/commit/6c447ddf650f9154d70d9b43e5afbc0f7d2c81d5))
- removing a reaction outside of the latest reactions causes to add it ([#2028](https://github.com/GetStream/stream-chat-react-native/issues/2028)) ([87cf045](https://github.com/GetStream/stream-chat-react-native/commit/87cf045adde463b7b0a044ab3bd50dbc676f0122))

## [5.12.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.11.2...v5.12.0) (2023-03-21)

### Features

- add retry ability for image load failure ([#2011](https://github.com/GetStream/stream-chat-react-native/issues/2011)) ([3b5a315](https://github.com/GetStream/stream-chat-react-native/commit/3b5a3153dd2689609453e1a8bc03c311d06ca178))

### Bug Fixes

- Add style prop to Bullet component ([#2008](https://github.com/GetStream/stream-chat-react-native/issues/2008)) ([59b4b64](https://github.com/GetStream/stream-chat-react-native/commit/59b4b64eae7b2efe025072a1b3dd86bc7b8c6c5f))
- android list is inverted when custom flatlist style is used ([#2016](https://github.com/GetStream/stream-chat-react-native/issues/2016)) ([edabea1](https://github.com/GetStream/stream-chat-react-native/commit/edabea13afa1398f7d0cc8865ac80941088a6c06))
- blank screen on offline support if user id is lazily set ([#2003](https://github.com/GetStream/stream-chat-react-native/issues/2003)) ([2cc2d4a](https://github.com/GetStream/stream-chat-react-native/commit/2cc2d4a7618adeb26f83425e2bff9b418fc2edf0))
- eslint sort errors and mode cover in compressImage.ts of native-package ([#2005](https://github.com/GetStream/stream-chat-react-native/issues/2005)) ([107cfef](https://github.com/GetStream/stream-chat-react-native/commit/107cfeff6e30345355da2103ce861a8b0d0c0380))
- initial scroll to first unread message was broken when there more than 55 unread messages ([#2020](https://github.com/GetStream/stream-chat-react-native/issues/2020)) ([76f9ee3](https://github.com/GetStream/stream-chat-react-native/commit/76f9ee3ed2da1e71725d236e64c511d714fcd37b))
- listen to ios more photos selection in gallery ([#1994](https://github.com/GetStream/stream-chat-react-native/issues/1994)) ([2b47ee3](https://github.com/GetStream/stream-chat-react-native/commit/2b47ee3f1357843b4ada8eb98732bef3eddfb5c2))
- misplaced date header, header/footer component in messageList on android 33 ([#1977](https://github.com/GetStream/stream-chat-react-native/issues/1977)) ([e0386be](https://github.com/GetStream/stream-chat-react-native/commit/e0386be1aaca0a9d773b84dfa5f8e0a7aa6410bd))
- missing userSyncStatus db table upon clean install ([#2001](https://github.com/GetStream/stream-chat-react-native/issues/2001)) ([36eb866](https://github.com/GetStream/stream-chat-react-native/commit/36eb866288002853baa34f063a08cdb8eb35c71f))
- rendering the URL Preview for appropriate attachments in message list ([2469075](https://github.com/GetStream/stream-chat-react-native/commit/2469075f65aadd982411ea5cf6fe157355e78367))
- rendering the URL Preview for appropriate attachments in message list ([ee721f0](https://github.com/GetStream/stream-chat-react-native/commit/ee721f0ea438da2cfe5900ed510a62c765d46921))
- scrollToFirstUnreadMessage not working ([#2004](https://github.com/GetStream/stream-chat-react-native/issues/2004)) ([973c21b](https://github.com/GetStream/stream-chat-react-native/commit/973c21bd1031ff79b2e711a9e2e231b29302784e))
- stop sending typing events when the event is not enabled on dashboard ([#2014](https://github.com/GetStream/stream-chat-react-native/issues/2014)) ([04c2206](https://github.com/GetStream/stream-chat-react-native/commit/04c220689f85f96f6ed09c1e781bab8a35ae3828))
- update yarn.lock file of the root, packages and the example apps ([#1986](https://github.com/GetStream/stream-chat-react-native/issues/1986)) ([e7089ac](https://github.com/GetStream/stream-chat-react-native/commit/e7089ac065edf85782c2b7ca1b0b2d86ec4df787))

### [5.11.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.11.1...v5.11.2) (2023-02-17)

### Bug Fixes

- misplaced date header, header/footer component in messageList on android 33 ([#1977](https://github.com/GetStream/stream-chat-react-native/issues/1977)) ([#1978](https://github.com/GetStream/stream-chat-react-native/issues/1978)) ([17908b1](https://github.com/GetStream/stream-chat-react-native/commit/17908b15fa7be070935e34e003d23015b7b8395f))

### [5.11.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.11.0...v5.11.1) (2023-02-14)

### Bug Fixes

- empty state component was falsely inverted ([#1971](https://github.com/GetStream/stream-chat-react-native/issues/1971)) ([14b667a](https://github.com/GetStream/stream-chat-react-native/commit/14b667a57f7cea040f55c4fbf37b87c3cb8eee69))

## [5.11.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.10.0...v5.11.0) (2023-02-10)

### Features

- **build:** add shared github action to install and build SDK ([#1962](https://github.com/GetStream/stream-chat-react-native/issues/1962)) ([3bd0fcc](https://github.com/GetStream/stream-chat-react-native/commit/3bd0fccf4e4e91979795cd5c66ef224d53cd0d4c))

### Bug Fixes

- apply workaround for android anr ([#1964](https://github.com/GetStream/stream-chat-react-native/issues/1964)) ([a356cef](https://github.com/GetStream/stream-chat-react-native/commit/a356cef0fc5b21d95066d7ef05e70d5b367015b7))

## [5.10.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.9.1...v5.10.0) (2023-02-09)

### Features

- add prop for helping multiple channel list implementation ([#1951](https://github.com/GetStream/stream-chat-react-native/issues/1951)) ([e6f700c](https://github.com/GetStream/stream-chat-react-native/commit/e6f700cd91e4a8ad308e18560b37536e282f6e61))

### Bug Fixes

- do not report invalid tlds as valid urls ([#1950](https://github.com/GetStream/stream-chat-react-native/issues/1950)) ([6917dcd](https://github.com/GetStream/stream-chat-react-native/commit/6917dcd9a547ecdbf0574aa50865bfc01c590122))

### [5.9.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.9.0...v5.9.1) (2023-02-02)

### Bug Fixes

- fixes clipboard detection on android when not installed ([#1936](https://github.com/GetStream/stream-chat-react-native/issues/1936)) ([a9ce8b3](https://github.com/GetStream/stream-chat-react-native/commit/a9ce8b303f93ae58d392c3cfed937571955639b1))
- users can receive/send message after returning to app ([#1943](https://github.com/GetStream/stream-chat-react-native/issues/1943)) ([d5059a6](https://github.com/GetStream/stream-chat-react-native/commit/d5059a64f97367c548699a2d3d1407f0c3f9e0fb))

## [5.9.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.8.0...v5.9.0) (2023-01-26)

### Features

- Override `message.new` event function ([#1913](https://github.com/GetStream/stream-chat-react-native/issues/1913)) ([77f218a](https://github.com/GetStream/stream-chat-react-native/commit/77f218abb022dfa0c1f2cc0273f4557eeefbbd8a))

### Bug Fixes

- improve ChannelList performance by improving threshold calls and rerenders of Header ([#1919](https://github.com/GetStream/stream-chat-react-native/issues/1919)) ([6ebabb6](https://github.com/GetStream/stream-chat-react-native/commit/6ebabb609f1cea748762ce01f472a84109b0efdf))
- messageAction type ([#1924](https://github.com/GetStream/stream-chat-react-native/issues/1924)) ([b90cabf](https://github.com/GetStream/stream-chat-react-native/commit/b90cabf64d0b62bea946472112af219bb71f0d95))
- selected video attachment in attachment picker isn't recognized as selected and upload issues on android ([#1931](https://github.com/GetStream/stream-chat-react-native/issues/1931)) ([f1603ff](https://github.com/GetStream/stream-chat-react-native/commit/f1603ff2d7f127fa688d59494fe621854fc46eec))

### Reverts

- Revert "fix: show appropriate channel according to filter type defined when new message received (#1920)" (#1926) ([a73fa86](https://github.com/GetStream/stream-chat-react-native/commit/a73fa8676a2070e3e7131273fdc46ff47fa98140)), closes [#1920](https://github.com/GetStream/stream-chat-react-native/issues/1920) [#1926](https://github.com/GetStream/stream-chat-react-native/issues/1926)

## [5.8.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.7.0...v5.8.0) (2023-01-19)

### Features

- add max file upload size limit of 100MB ([#1888](https://github.com/GetStream/stream-chat-react-native/issues/1888)) ([7ff1698](https://github.com/GetStream/stream-chat-react-native/commit/7ff169818e66cf9bbdf4b4de28fa804f48ea076b))
- add resizeMode prop to the Video component and update native_handlers docs ([878caf0](https://github.com/GetStream/stream-chat-react-native/commit/878caf095995dfc391d2ea827d51b267f9bd0a5d))
- add resizeMode prop to the Video component and update native_handlers docs ([b7379b9](https://github.com/GetStream/stream-chat-react-native/commit/b7379b9e67e85e023d342c491fa684c80be93264))
- update expo example app to expo 47 ([#1892](https://github.com/GetStream/stream-chat-react-native/issues/1892)) ([e396ec0](https://github.com/GetStream/stream-chat-react-native/commit/e396ec09e281f659f63efa55a3f2499d6ce0d310))
- upgrading stream-chat to v8.2.1 ([25e94e9](https://github.com/GetStream/stream-chat-react-native/commit/25e94e9b902e267ffd55bb6788d6b5d0cc2d5610))
- upgrading stream-chat tov8.2.1 ([679bcc1](https://github.com/GetStream/stream-chat-react-native/commit/679bcc1df6cda9fa73564fb5aebcfdae4223fb26))
- upgrading stream-chat tov8.2.1 ([6febba9](https://github.com/GetStream/stream-chat-react-native/commit/6febba919c06d9f70bda145e44e9861d02cf8177))

### Bug Fixes

- add resizeMode support in expo package handlers ([715540f](https://github.com/GetStream/stream-chat-react-native/commit/715540ffe8d590d7c783e240999a9299f1eb7d05))
- avoid double commas in generated channel names ([#1800](https://github.com/GetStream/stream-chat-react-native/issues/1800)) ([99dfee5](https://github.com/GetStream/stream-chat-react-native/commit/99dfee56b3078cc3937180fc34372081614e7b99))
- commands with username must be replaced with userId ([#1890](https://github.com/GetStream/stream-chat-react-native/issues/1890)) ([8001e4d](https://github.com/GetStream/stream-chat-react-native/commit/8001e4dcb0436e4dc0c6402b98246945098ac3ea))
- do not fixate on unnecessary peer dependency versions ([#1903](https://github.com/GetStream/stream-chat-react-native/issues/1903)) ([6cc5bde](https://github.com/GetStream/stream-chat-react-native/commit/6cc5bdebd00860e581f6c8432763424f6137be1f))
- do render images twice on markdown ([#1897](https://github.com/GetStream/stream-chat-react-native/issues/1897)) ([72c80f6](https://github.com/GetStream/stream-chat-react-native/commit/72c80f61fff48df7a500abdc6b845a6dc98dad02))
- trimmed mentioned user text in messages when special characters used ([#1909](https://github.com/GetStream/stream-chat-react-native/issues/1909)) ([e64b1d6](https://github.com/GetStream/stream-chat-react-native/commit/e64b1d6b4abac8fcf5c6002d7657ab6dd6b53417))

## [5.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.6.1...v5.7.0) (2022-12-23)

### Features

- allow theming the container for pinned messages ([#1867](https://github.com/GetStream/stream-chat-react-native/issues/1867)) ([f6ee974](https://github.com/GetStream/stream-chat-react-native/commit/f6ee974274d8bd7fb2db4336293dd8647e7b2ab1))
- initial unread count example ([#1868](https://github.com/GetStream/stream-chat-react-native/issues/1868)) ([d283267](https://github.com/GetStream/stream-chat-react-native/commit/d283267db8bd3d577a9c46d02d0e2894b8341915))

### Bug Fixes

- expo module version incompatibilities ([#1855](https://github.com/GetStream/stream-chat-react-native/issues/1855)) ([a2c0357](https://github.com/GetStream/stream-chat-react-native/commit/a2c0357dd676dc3b91eae2fb57157e971db209b5))

### [5.6.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.6.0...v5.6.1) (2022-12-03)

### Bug Fixes

- expo app crashes due to sqlite being null ([#1845](https://github.com/GetStream/stream-chat-react-native/issues/1845)) ([718e28d](https://github.com/GetStream/stream-chat-react-native/commit/718e28df043e8cdfe051106d9299c60ddcbe8fc3))
- syncStatus of DBSyncManager is not updated correctly ([#1842](https://github.com/GetStream/stream-chat-react-native/issues/1842)) ([92be75a](https://github.com/GetStream/stream-chat-react-native/commit/92be75a563080bb9ebf4a3a91106a2de658d0779))

## [5.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.5.1...v5.6.0) (2022-12-01)

### Features

- Make the DocumentPicker dependency optional ([#1809](https://github.com/GetStream/stream-chat-react-native/issues/1809)) ([8b1eff9](https://github.com/GetStream/stream-chat-react-native/commit/8b1eff9583ad0e6a6892f8037e3e40e0a972968c))
- optimistic DB and UI updates for reactions and messages ([#1758](https://github.com/GetStream/stream-chat-react-native/issues/1758)) ([abe2b70](https://github.com/GetStream/stream-chat-react-native/commit/abe2b70d91bcfb689daa2b7bbf6be205c038fe57))

### Bug Fixes

- Add theme config for BottomSheetFlatList in ImageGrid ([#1831](https://github.com/GetStream/stream-chat-react-native/issues/1831)) ([8411df9](https://github.com/GetStream/stream-chat-react-native/commit/8411df9d5b34359a9bf2a3866cae5a339ce35482))
- remove the unnecessary remapping of chat-core import ([#1837](https://github.com/GetStream/stream-chat-react-native/issues/1837)) ([25815d5](https://github.com/GetStream/stream-chat-react-native/commit/25815d5cd950d954b3130e448ccc70dbee74c924))
- unmatched border radius for attachment picker ([#1829](https://github.com/GetStream/stream-chat-react-native/issues/1829)) ([32d9af8](https://github.com/GetStream/stream-chat-react-native/commit/32d9af84b379b238b34074618b2f085f78d6f7a4))

### [5.5.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.5.0...v5.5.1) (2022-11-25)

### Bug Fixes

- import React Dependency into Video / Sound files ([#1828](https://github.com/GetStream/stream-chat-react-native/issues/1828)) ([47f2e60](https://github.com/GetStream/stream-chat-react-native/commit/47f2e601595ce5afcf245077a1fdadc9c6832343))

## [5.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.4.3...v5.5.0) (2022-11-18)

### Features

- make the clipboard dependency optional ([#1781](https://github.com/GetStream/stream-chat-react-native/issues/1781)) ([1179a94](https://github.com/GetStream/stream-chat-react-native/commit/1179a94bee7b4bcbc9f32c1b51ff4215b3d32c39))

### Bug Fixes

- close db function is broken ([1781bbc](https://github.com/GetStream/stream-chat-react-native/commit/1781bbc4c29d385daaa918eef0bdfb28f85c3a97))
- don't allow empty cids for sync api call ([#1814](https://github.com/GetStream/stream-chat-react-native/issues/1814)) ([a31d899](https://github.com/GetStream/stream-chat-react-native/commit/a31d899025b42cdc0e34c3b21813fa19b59b3cda))
- drop unnecessary react-art dependency ([#1806](https://github.com/GetStream/stream-chat-react-native/issues/1806)) ([92ba10e](https://github.com/GetStream/stream-chat-react-native/commit/92ba10e9988f5674de03d0c7d7f46d83e32df169))
- event handlers when channels is null on channel list component ([#1812](https://github.com/GetStream/stream-chat-react-native/issues/1812)) ([be7c6c0](https://github.com/GetStream/stream-chat-react-native/commit/be7c6c03654e81e3d3f5dfbcd739aff6db8935dc))
- read receipts should not be removed due to message update ([#1808](https://github.com/GetStream/stream-chat-react-native/issues/1808)) ([9da4dba](https://github.com/GetStream/stream-chat-react-native/commit/9da4dba35dd06364cd1c8082b6b010f713508acd))

### [5.4.3](https://github.com/GetStream/stream-chat-react-native/compare/v5.4.2...v5.4.3) (2022-11-15)

### Bug Fixes

- avoid requesting app settings if the client isn't connected ([#1779](https://github.com/GetStream/stream-chat-react-native/issues/1779)) ([0efadaf](https://github.com/GetStream/stream-chat-react-native/commit/0efadaf2bfec0e3dc06add9180cd6098e1a4c729))

### [5.4.2](https://github.com/GetStream/stream-chat-react-native/compare/v5.4.1...v5.4.2) (2022-10-21)

### Bug Fixes

- check-pr and next-release GH actions are broken after bottomsheet upgrade ([#1764](https://github.com/GetStream/stream-chat-react-native/issues/1764)) ([affd3c7](https://github.com/GetStream/stream-chat-react-native/commit/affd3c75f4bf63ca2d69d3db3536ea1367354e63))
- only autofocus when giphy is active ([#1770](https://github.com/GetStream/stream-chat-react-native/issues/1770)) ([3e07b61](https://github.com/GetStream/stream-chat-react-native/commit/3e07b61d73d04bcb5f3a9065d02e689bc4311253))
- **android:** various attachment picker issues ([#1760](https://github.com/GetStream/stream-chat-react-native/issues/1760)) ([ad25f20](https://github.com/GetStream/stream-chat-react-native/commit/ad25f205797a53c5ee78c8c6fae38d4b949dac75))
- messages rendered in correct order when message list is not inve… ([#1751](https://github.com/GetStream/stream-chat-react-native/issues/1751)) ([c603cad](https://github.com/GetStream/stream-chat-react-native/commit/c603cade2f72e0a56a208a851538a61441534c09))
- type of image parameter in MessageInputContext's uploadNewImage prop to Partial<Asset> ([#1762](https://github.com/GetStream/stream-chat-react-native/issues/1762)) ([6d76e3f](https://github.com/GetStream/stream-chat-react-native/commit/6d76e3fccc14d6ca4d0dc061fd8b066b0e45257f))

### [5.4.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.4.0...v5.4.1) (2022-10-12)

### Bug Fixes

- use the default export of haptic feedback ([#1754](https://github.com/GetStream/stream-chat-react-native/issues/1754)) ([e3788a7](https://github.com/GetStream/stream-chat-react-native/commit/e3788a7d53ea2eb34da039626cc7607fe7458c2c))

## [5.4.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.3.1...v5.4.0) (2022-10-10)

### Features

- added support for prop 'getMessagesGroupStyles' on Channel ([#1749](https://github.com/GetStream/stream-chat-react-native/issues/1749)) ([206c898](https://github.com/GetStream/stream-chat-react-native/commit/206c89832d5fdfb67c9d82f05764315699f60b8e))
- always open connection when app goes to foreground ([a168336](https://github.com/GetStream/stream-chat-react-native/commit/a168336fe38655dbd431513b2023fbbedc40d641))
- always open connection when app goes to foreground ([437f9d7](https://github.com/GetStream/stream-chat-react-native/commit/437f9d7f46e8d3665b800ecdc9c599a952bdd109))
- make react-native-share and react-native-haptic-feedback optional ([#1744](https://github.com/GetStream/stream-chat-react-native/issues/1744)) ([7e5e874](https://github.com/GetStream/stream-chat-react-native/commit/7e5e87445fa601fbe0f34f78ed692ed761614562))

### Bug Fixes

- add memoization in ReactionList to update MessageOverlay in Real time ([#1737](https://github.com/GetStream/stream-chat-react-native/issues/1737)) ([eb9a3d8](https://github.com/GetStream/stream-chat-react-native/commit/eb9a3d8d75d1ed6ea8422730b3c8ae415a83795f))
- auto focus on input box on mount and command selection ([60f8194](https://github.com/GetStream/stream-chat-react-native/commit/60f819495a407b5b932500dbb7d1e65ccd0f4ba2))
- auto focus on input box on mount and command selection ([41035ad](https://github.com/GetStream/stream-chat-react-native/commit/41035ad46d75f35a499d9c62d329c7261ee61934))
- export pickDocument from the handler dir ([#1752](https://github.com/GetStream/stream-chat-react-native/issues/1752)) ([9d4e1eb](https://github.com/GetStream/stream-chat-react-native/commit/9d4e1eb2b917ae37102dc5cd6348ee855e22fa7a))
- unresponsive clear button when the file type is not supported ([5ff90fa](https://github.com/GetStream/stream-chat-react-native/commit/5ff90fae60bdec385befa3d9e4640f6b3dbe81e5))
- unresponsve clear button when the file type is not supported ([1f4e439](https://github.com/GetStream/stream-chat-react-native/commit/1f4e439baf44dfe54661b6ab62979cba30e727fa))

### [5.3.1](https://github.com/GetStream/stream-chat-react-native/compare/v5.3.0...v5.3.1) (2022-09-22)

### Bug Fixes

- display date separators before visible messages ([#1733](https://github.com/GetStream/stream-chat-react-native/issues/1733)) ([a5ff69d](https://github.com/GetStream/stream-chat-react-native/commit/a5ff69d04f45173106e2affdb20e188735b03221))
- don't parse [@user](https://github.com/user).name as URLs ([ed05ebc](https://github.com/GetStream/stream-chat-react-native/commit/ed05ebc996562fb4952d05653ff254f8b529bf39))
- don't parse [@user](https://github.com/user).name as URLs ([758d938](https://github.com/GetStream/stream-chat-react-native/commit/758d93817b951457e244a7fade73d510612d81dd))
- remove lookbehind, strip user names from the input instead ([2ccb577](https://github.com/GetStream/stream-chat-react-native/commit/2ccb5773e7dfca30ebeb5d8ec77bbf6de834459a))

## [5.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.2.0...v5.3.0) (2022-09-13)

### Features

- capability to cache images locally ([#1692](https://github.com/GetStream/stream-chat-react-native/issues/1692)) ([c89a3e7](https://github.com/GetStream/stream-chat-react-native/commit/c89a3e7574bd49789a4ec6bc37c9ea848734364b))

### Bug Fixes

- handling of empty channels corresponding to filters/sort in offline support ([#1708](https://github.com/GetStream/stream-chat-react-native/issues/1708)) ([51381fd](https://github.com/GetStream/stream-chat-react-native/commit/51381fd81c3bb0f6560f4f51b74dad090064240c))
- typescript definition was wrong for getLocalAssetUri and initializeSound ([#1714](https://github.com/GetStream/stream-chat-react-native/issues/1714)) ([d66e6bb](https://github.com/GetStream/stream-chat-react-native/commit/d66e6bb2e1080f3cda552e5a6128580b192b6c82))

## [5.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.1.0...v5.2.0) (2022-09-06)

### Features

- add debugcontext to send/receive data to/from the flipper plugin ([14d1e35](https://github.com/GetStream/stream-chat-react-native/commit/14d1e350c6db75fb630f3d737eed4149b4438fe7))
- debug mode for SDK using Flipper plugin ([c5fc2a3](https://github.com/GetStream/stream-chat-react-native/commit/c5fc2a36894f2ab8c67673cb15b44460afee4e6b))
- send client data to the desktop plugin ([268c99c](https://github.com/GetStream/stream-chat-react-native/commit/268c99cd88b5740e6e1f5eeb6a4d7e731d21289b))

### Bug Fixes

- erroneous usage of AudioAttachment and its props from message input context ([9331343](https://github.com/GetStream/stream-chat-react-native/commit/93313432ae3e9f068a29b8715532e1dc0aa5e41c))
- multiple video controls in ImageGallery ([29aab59](https://github.com/GetStream/stream-chat-react-native/commit/29aab59cbe51907e79f4a6523af74862e70ca789))
- repeat memoization and support of new version of rn-video on android ([d0cd043](https://github.com/GetStream/stream-chat-react-native/commit/d0cd043c4f5e18199f7b2d9ebe664e55f0567346))
- theming colors of image gallery video control's progress and duration text ([b6dcec6](https://github.com/GetStream/stream-chat-react-native/commit/b6dcec640e449750c463eab82a86ed10b0b059b6))
- video controls for multiple videos in image gallery ([c5981df](https://github.com/GetStream/stream-chat-react-native/commit/c5981df9d139f4bab8d17835e8d3068753177f2d))

## [5.1.0](https://github.com/GetStream/stream-chat-react-native/compare/v5.0.0...v5.1.0) (2022-08-31)

### Features

- allow customization of the close icon for uploads ([#1668](https://github.com/GetStream/stream-chat-react-native/issues/1668)) ([9a7cfa9](https://github.com/GetStream/stream-chat-react-native/commit/9a7cfa9963d2f0cb0b1675bfc4b6db0d0ad27824))

## [4.15.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.14.0...v4.15.0) (2022-08-17)

### Features

- add asset url for file attachment's press event emitter ([#1637](https://github.com/GetStream/stream-chat-react-native/issues/1637)) ([9df8e59](https://github.com/GetStream/stream-chat-react-native/commit/9df8e59c137e48d87da149e0dce8094addabd6b3))

### Bug Fixes

- channel preview message only updates on the first last message ([#1636](https://github.com/GetStream/stream-chat-react-native/issues/1636)) ([920a776](https://github.com/GetStream/stream-chat-react-native/commit/920a776ade74cecf65a35b44f2cccc396f9b0410))
- generics typing issues if js client is above 6.7.1 ([#1645](https://github.com/GetStream/stream-chat-react-native/issues/1645)) ([79296e0](https://github.com/GetStream/stream-chat-react-native/commit/79296e023d7f72c4c3ca6fe0951254ea2948cc72))
- make onPressMessage possible to override for TextLink ([#1635](https://github.com/GetStream/stream-chat-react-native/issues/1635)) ([0a57442](https://github.com/GetStream/stream-chat-react-native/commit/0a574421a56aa0e536b6ad9043169b2f2f111d08))

## [4.14.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.13.0...v4.14.0) (2022-08-10)

### Features

- add support for sharing mp4 and webp giphy attachments ([#1612](https://github.com/GetStream/stream-chat-react-native/issues/1612)) ([11012d0](https://github.com/GetStream/stream-chat-react-native/commit/11012d04f292184a5ac3289c9b8f08e86233987e))

### Bug Fixes

- handle hidden channels in message.new listener ([#1624](https://github.com/GetStream/stream-chat-react-native/issues/1624)) ([ec9a524](https://github.com/GetStream/stream-chat-react-native/commit/ec9a524dec3b3a7dd80a10b0a31dc8587b62d331))
- rerender message text container when markdown style prop updates ([#1628](https://github.com/GetStream/stream-chat-react-native/issues/1628)) ([dc36f2b](https://github.com/GetStream/stream-chat-react-native/commit/dc36f2ba86deba4f9f6939be6d64ca88da195f82))

## [4.13.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.12.2...v4.13.0) (2022-08-05)

### Features

- update markdown package ([0c23acd](https://github.com/GetStream/stream-chat-react-native/commit/0c23acd99ee45d3e2543350a43fbb18465b19934))

### Bug Fixes

- allow overriding message from props on gallery component ([#1620](https://github.com/GetStream/stream-chat-react-native/issues/1620)) ([44ecf98](https://github.com/GetStream/stream-chat-react-native/commit/44ecf98cc59ff4701dfd95e725ecd68231ffa3c0))
- update markdown package to fix prop types import error ([1438321](https://github.com/GetStream/stream-chat-react-native/commit/1438321c396750aeee8b51680452783846d850d3))

### Reverts

- Revert "Revert "fix: update markdown package to fix prop types import error " (#1622)" (#1623) ([12ab5d5](https://github.com/GetStream/stream-chat-react-native/commit/12ab5d5d20daed6534e423f570b4b99d531e8015)), closes [#1622](https://github.com/GetStream/stream-chat-react-native/issues/1622) [#1623](https://github.com/GetStream/stream-chat-react-native/issues/1623)

### [4.12.2](https://github.com/GetStream/stream-chat-react-native/compare/v4.12.1...v4.12.2) (2022-08-03)

### Bug Fixes

- reactions and pinning are not updating on attachments ([#1609](https://github.com/GetStream/stream-chat-react-native/issues/1609)) ([fc55611](https://github.com/GetStream/stream-chat-react-native/commit/fc55611f9fbc8c09fcbea464273cfa0fe6d6f384))

### [4.12.1](https://github.com/GetStream/stream-chat-react-native/compare/v4.12.0...v4.12.1) (2022-08-01)

### Bug Fixes

- broken touch listeners on reaction list ([#1600](https://github.com/GetStream/stream-chat-react-native/issues/1600)) ([5510e62](https://github.com/GetStream/stream-chat-react-native/commit/5510e629295136089f6d96505ac859a05647a925))

## [4.12.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.11.0...v4.12.0) (2022-07-29)

### Features

- show audio attachments in message list ([#1582](https://github.com/GetStream/stream-chat-react-native/issues/1582)) ([d2bc714](https://github.com/GetStream/stream-chat-react-native/commit/d2bc714a13bacd7656c439250211811c368d8456))
- support playing audio attachments from message input ([#1489](https://github.com/GetStream/stream-chat-react-native/issues/1489)) ([d7dd0f7](https://github.com/GetStream/stream-chat-react-native/commit/d7dd0f7926e99199c8eee421f27e4727dcd32fe5))

### Bug Fixes

- add pathFill to the image and file upload Close icon ([#1573](https://github.com/GetStream/stream-chat-react-native/issues/1573)) ([b51a71e](https://github.com/GetStream/stream-chat-react-native/commit/b51a71e80623b8fcc5bb8379486c4e3ff2609ddb))
- added condition to render only the video thumbnail in video reply and fix styles and theming ([#1565](https://github.com/GetStream/stream-chat-react-native/issues/1565)) ([d4d7fd2](https://github.com/GetStream/stream-chat-react-native/commit/d4d7fd2a06d53fdbce815dc599d9c02c9a24d593))
- allow pound sign in link paths ([#1581](https://github.com/GetStream/stream-chat-react-native/issues/1581)) ([6711b7d](https://github.com/GetStream/stream-chat-react-native/commit/6711b7dbe2c01b73a1c7947541634b79990ff9c9))
- center align the image loading indicator ([#1593](https://github.com/GetStream/stream-chat-react-native/issues/1593)) ([db4248f](https://github.com/GetStream/stream-chat-react-native/commit/db4248fbe3e88988f4a845eb56f7351dfb5fdc60))
- erroneous usage of AudioAttachment and its props from message input context ([#1588](https://github.com/GetStream/stream-chat-react-native/issues/1588)) ([75561fd](https://github.com/GetStream/stream-chat-react-native/commit/75561fdc2d59732a6b8a35dd12d3a0f2b6a56126))
- ignore thread response from latest message preview on channel list ([#1580](https://github.com/GetStream/stream-chat-react-native/issues/1580)) ([07c6f89](https://github.com/GetStream/stream-chat-react-native/commit/07c6f894b4596b69dcecff5b1da9933749b92e53))
- image sharing in android ([#1575](https://github.com/GetStream/stream-chat-react-native/issues/1575)) ([b638eec](https://github.com/GetStream/stream-chat-react-native/commit/b638eecf3a26b03ae9cd1a6826c8f4c310f2db49))
- reposition image error indicator ([#1577](https://github.com/GetStream/stream-chat-react-native/issues/1577)) ([edfd8ca](https://github.com/GetStream/stream-chat-react-native/commit/edfd8cac42284cc08afa46e249cbe66debddb111))

## [4.11.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.10.0...v4.11.0) (2022-07-20)

### Features

- upgrade react-native-reanimated to 2.7.0 ([#1560](https://github.com/GetStream/stream-chat-react-native/issues/1560)) ([602f728](https://github.com/GetStream/stream-chat-react-native/commit/602f7282eed3ee18b58432329c79defc5f889344))

### Bug Fixes

- added translation for Video label in Reply and changed ImageGalleryOverlay header text ([ad6c9f9](https://github.com/GetStream/stream-chat-react-native/commit/ad6c9f97cc2b45a6b9162a9972f8fac865ddb51b))
- added translation for Video label in Reply and changed ImageGalleryOverlay header text ([559c9ca](https://github.com/GetStream/stream-chat-react-native/commit/559c9cacb3c5b8f2433a92b20f4eb9e18b4d0d56))
- avoid use of finally as redux middlewares remove it ([#1558](https://github.com/GetStream/stream-chat-react-native/issues/1558)) ([0a35e31](https://github.com/GetStream/stream-chat-react-native/commit/0a35e311098c6eb9d8e69c33ecde08225a268aad))
- image gallery footer background color for dark mode ([19447f0](https://github.com/GetStream/stream-chat-react-native/commit/19447f02078c512247acd6170937cbefddfcb8c7))
- image gallery footer background color for dark mode ([9631dd3](https://github.com/GetStream/stream-chat-react-native/commit/9631dd3caf71a6173a7a163a0e5ecfa556fc0e00))
- update flat list mvcp lib in core ([#1557](https://github.com/GetStream/stream-chat-react-native/issues/1557)) ([72641c4](https://github.com/GetStream/stream-chat-react-native/commit/72641c4a56f3cba16fe3d672c5493740cc07e460))

## [4.10.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.9.0...v4.10.0) (2022-07-13)

### Features

- support automatically translated messages ([#1526](https://github.com/GetStream/stream-chat-react-native/issues/1526)) ([b50ed73](https://github.com/GetStream/stream-chat-react-native/commit/b50ed73904c72748b3ad2306c91742574f6da010))

### Bug Fixes

- image and giphy sharing issue ([5d7cf30](https://github.com/GetStream/stream-chat-react-native/commit/5d7cf303df4a092e6e2a0d6cc8d4a50d12633cc9))
- update bottom sheet lib to avoid race condition ([#1553](https://github.com/GetStream/stream-chat-react-native/issues/1553)) ([8e4b2a4](https://github.com/GetStream/stream-chat-react-native/commit/8e4b2a46e8e304d54b0d28c116ce399259dfef5f))

## [4.9.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.8.0...v4.9.0) (2022-07-11)

### Features

- add loading indicator to gallery images ([0b33e2e](https://github.com/GetStream/stream-chat-react-native/commit/0b33e2ec04b2a83de7f597432c9a72f8ecdfc3d3))
- replace static video thumbnails with actual thumbnails ([12caa9d](https://github.com/GetStream/stream-chat-react-native/commit/12caa9da9d260e68f75c8c2f7b0fbd023a20620a))

### Bug Fixes

- align placeholderText to right when when in RTL ([a072c5f](https://github.com/GetStream/stream-chat-react-native/commit/a072c5f34a1e971e90ce26ba8131b239294b4383))
- RTL command up ([217f945](https://github.com/GetStream/stream-chat-react-native/commit/217f9452ab5435774501be2a6e5203fc36729e05))
- rtl-blocked-file-&-image-indicator ([80a5a91](https://github.com/GetStream/stream-chat-react-native/commit/80a5a91047b272eb6e4c42170fc4376fc213316b))

## [4.8.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.7.3...v4.8.0) (2022-06-29)

### Features

- hebrew locale support ([20a73f0](https://github.com/GetStream/stream-chat-react-native/commit/20a73f0ee46742b8117bdc175c56fc70ee6074a5))

### [4.7.3](https://github.com/GetStream/stream-chat-react-native/compare/v4.7.2...v4.7.3) (2022-06-22)

### Bug Fixes

- video attachment when video dependency is not installed ([9d9f65c](https://github.com/GetStream/stream-chat-react-native/commit/9d9f65c3c1a179f06370c8f2b60cf4fdcd9c1a5c))

### [4.7.2](https://github.com/GetStream/stream-chat-react-native/compare/v4.7.1...v4.7.2) (2022-06-17)

### Bug Fixes

- remove error thrown in useMessageContext ([4673f21](https://github.com/GetStream/stream-chat-react-native/commit/4673f210798f310bbbf809d4147041e022eca74e))

### [4.7.1](https://github.com/GetStream/stream-chat-react-native/compare/v4.7.0...v4.7.1) (2022-06-15)

### Bug Fixes

- consistent link preview component ([0e3c003](https://github.com/GetStream/stream-chat-react-native/commit/0e3c003e282e88291b3b92a6910157943fec5ee3))
- Error handling of the context consumer hooks [CRNS - 430] ([066d08a](https://github.com/GetStream/stream-chat-react-native/commit/066d08a8d2c0b1d9c8584d4e35776597d373d149))
- image uploads issue in iOS devices ([f6844f2](https://github.com/GetStream/stream-chat-react-native/commit/f6844f2a9cb6db1a1f28997ade1a596d43207580))

## [4.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.6.1...v4.7.0) (2022-06-07)

### Features

- ability to customize onPress handler for urls ([e5b840f](https://github.com/GetStream/stream-chat-react-native/commit/e5b840f07983c71cc58322194c5b62ebbefa9252))
- allow video upload from image picker and file picker ([6009d36](https://github.com/GetStream/stream-chat-react-native/commit/6009d3626bed416c1bd043fbf1c6ebb156186677))
- inline video renderer/player support for SDK ([862c4bb](https://github.com/GetStream/stream-chat-react-native/commit/862c4bb990f98f26c6c81e2335692569a44018b9))

### Bug Fixes

- correctly truncate channel name in useChannelPreviewDisplayName ([cdabaa3](https://github.com/GetStream/stream-chat-react-native/commit/cdabaa3682747c3590df37a2ad86380c67e0ef29))
- filePicker appearing issue on tapping the attachment picker icon after file is selected ([ae19950](https://github.com/GetStream/stream-chat-react-native/commit/ae19950b397b5e999e10c9ae7f1a41ad5dfdec12))
- issue with the link text overflowing the reply view ([1c5aa3e](https://github.com/GetStream/stream-chat-react-native/commit/1c5aa3eac161f115a4c6799dfecd48966f770c06))
- issues with video upload in expo from attachment picker and component displayname ([d8d621d](https://github.com/GetStream/stream-chat-react-native/commit/d8d621d0754d0d7962791a8756142955b2d661d6))
- smart gallery rendering while optimistically adding a message to list ([748f36b](https://github.com/GetStream/stream-chat-react-native/commit/748f36b7db4ce69c8d39cad24d9588359b6346f3))

### [4.6.1](https://github.com/GetStream/stream-chat-react-native/compare/v4.6.0...v4.6.1) (2022-05-25)

### Bug Fixes

- hotfixes borderRadius ([1dd116d](https://github.com/GetStream/stream-chat-react-native/commit/1dd116de7d402a8b301438c88e996a28ba15970e))

## [4.6.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.5.0...v4.6.0) (2022-05-25)

### Features

- allow video upload from image picker ([6989c1d](https://github.com/GetStream/stream-chat-react-native/commit/6989c1d72133518687a5c94f2e44ee38f46efacd))

### Bug Fixes

- race condition when bottom sheet is closed during keyboard show ([994addf](https://github.com/GetStream/stream-chat-react-native/commit/994addf9e907f5ba78e81cd9fb46a93221a6070f))

## [4.5.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.4.0...v4.5.0) (2022-05-17)

### Features

- ability to add onPress handler for mentioned user names - [Documentation link](https://getstream.io/chat/docs/sdk/reactnative/core-components/channel/#onpressmessage) ([7894bf9](https://github.com/GetStream/stream-chat-react-native/commit/7894bf92eeb5a02cc0e5028f25f19486214f6306))
- add theming support for the chevron icon in scroll to bottom button ([2a4bc9a](https://github.com/GetStream/stream-chat-react-native/commit/2a4bc9a647595aff0ea2f3e57718219d0b60f7e2))

### Bug Fixes

- url without http/s opening issue ([46da678](https://github.com/GetStream/stream-chat-react-native/commit/46da6787423f751f7e1de02d1d865b1e5fe8a07a))

### [4.3.1](https://github.com/GetStream/stream-chat-react-native/compare/v4.3.0...v4.3.1) (2022-04-12)

### Bug Fixes

- fixes the broken giphy "shuffle" behaviour ([16f139a](https://github.com/GetStream/stream-chat-react-native/commit/16f139ab609304193d3d19488bd5227d0078e17d))
- typescript for "giphyVersion" prop on `OverlayProvider` component ([35c1c10](https://github.com/GetStream/stream-chat-react-native/commit/35c1c10889d30106002bcd0b7b2e55ca27fbcbcb))

### Reverts

- "feat: add appSettings to ChatContext" ([5d947a3](https://github.com/GetStream/stream-chat-react-native/commit/5d947a30222ef99c50d6568cff4f8770bf16a237))

## [4.3.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.2.0...v4.3.0) (2022-04-04)

### Features

- add isAttachmentEqual props around memoization of custom properties [CRNS - 290] ([cd51ee8](https://github.com/GetStream/stream-chat-react-native/commit/cd51ee89ab959cd3e38bbdbd5e949bc401b40ec4))
- editing state header, reply state header and giphy input customization [CRNS - 535] ([4c1d67d](https://github.com/GetStream/stream-chat-react-native/commit/4c1d67d9a4e45050a45a402a53c2cf9b6fbc39b8))
- open giphy in image viewer when pressed [CRNS - 540] ([3cc2e93](https://github.com/GetStream/stream-chat-react-native/commit/3cc2e939bb4f935e245e46006d4fb607f4cde47c))

### Bug Fixes

- handling the case of undefined updated_at on message ([bad1f45](https://github.com/GetStream/stream-chat-react-native/commit/bad1f45d1d6466532d8b5cbc4d2806221b639f03))
- issues with opening old Giphy on ImageGallery ([7f21b6c](https://github.com/GetStream/stream-chat-react-native/commit/7f21b6c5c98dca210d8b77030c4442c644bb86a1))
- re-render ownCapabilitiesContext when channel capabilities are u… ([9bbf25e](https://github.com/GetStream/stream-chat-react-native/commit/9bbf25e9237c1a0bf770bd194b67e0737046def8))

## [4.2.0](https://github.com/GetStream/stream-chat-react-native/compare/v4.1.4...v4.2.0) (2022-03-17)

### Features

- add giphy size customisation [CRNS-514] ([90c87da](https://github.com/GetStream/stream-chat-react-native/commit/90c87da095bd6f243613853091f11a9b6564632e))
- update core to rn 0.67 [CRNS-539] ([46e9b37](https://github.com/GetStream/stream-chat-react-native/commit/46e9b3761021c0f6ddbe03f5afb81e3426877625))
- upgrade react native gesture handler version to 2.3.1 ([f9eba70](https://github.com/GetStream/stream-chat-react-native/commit/f9eba70d5f961f2aed7f52eeb458b4ea6f18678e))

### Bug Fixes

- show background for Giphy on long press ([459a595](https://github.com/GetStream/stream-chat-react-native/commit/459a59522c7acb9d20b5e78809efc31084201257))

### [4.1.4](https://github.com/GetStream/stream-chat-react-native/compare/v4.1.3...v4.1.4) (2022-03-13)

### Bug Fixes

- overrideOwnCapabilities typescript issue ([a8010ef](https://github.com/GetStream/stream-chat-react-native/commit/a8010efe6d841d447c32bf7f1fe0e3ecab2761c3))

### [4.1.3](https://github.com/GetStream/stream-chat-react-native/compare/v4.1.2...v4.1.3) (2022-03-10)

### Bug Fixes

- add missing own_capabilities field after channel.updated event [CRNS-537] ([0a27963](https://github.com/GetStream/stream-chat-react-native/commit/0a279637dbf0cc4474b0ffc3052f6df6cdbfacf1))
- cleanup of keyboard listeners ([7f4d6f2](https://github.com/GetStream/stream-chat-react-native/commit/7f4d6f27e061c66a8f6631a3840a7a911650c423))
- pull to refresh functionality [CRNS-536] ([df6e6df](https://github.com/GetStream/stream-chat-react-native/commit/df6e6df3b70a6c9f986723b9328c8a99def67511))

### [4.1.2](https://github.com/GetStream/stream-chat-react-native/compare/v4.1.1...v4.1.2) (2022-03-07)

### Bug Fixes

- export ownCapabilitiesContext from SDK ([e0a9f75](https://github.com/GetStream/stream-chat-react-native/commit/e0a9f757e431bd29310e8bfc16f4abf5fdca0ae2))

### [4.1.1](https://github.com/GetStream/stream-chat-react-native/compare/v4.1.0...v4.1.1) (2022-03-03)

### Bug Fixes

- image gallery cleanup and fixing race condition ([4c53f33](https://github.com/GetStream/stream-chat-react-native/commit/4c53f3374a7ebe7e42f61473480acd7642de489d))
- mark channel as read when messages length is less than visible screen ([2dd87b3](https://github.com/GetStream/stream-chat-react-native/commit/2dd87b340d4d5d66911c9306b58d8307e089ed33))

### [3.10.2](https://github.com/GetStream/stream-chat-react-native/compare/v3.10.1...v3.10.2) (2021-11-23)

### Bug Fixes

- 'Block User' message action ([9959955](https://github.com/GetStream/stream-chat-react-native/commit/9959955fd665b708172d27fc0bbeb4cee4d104eb))

### [3.10.1](https://github.com/GetStream/stream-chat-react-native/compare/v3.10.0...v3.10.1) (2021-11-15)

### Bug Fixes

- render attachment type video in FileAttachment view [CRNS-480] ([1649ee3](https://github.com/GetStream/stream-chat-react-native/commit/1649ee3bee43b3062ed1998d7683025429aad5a9))

## [3.10.0](https://github.com/GetStream/stream-chat-react-native/compare/v3.9.2...v3.10.0) (2021-11-11)

### Features

- added support for channelListSkeleton.maskFillColor theme property [CRNS-471] ([e20e6c7](https://github.com/GetStream/stream-chat-react-native/commit/e20e6c7d3bbc34e9e9ce8f5c912236005c1e9aed))

### [3.9.2](https://github.com/GetStream/stream-chat-react-native/compare/v3.9.1...v3.9.2) (2021-11-02)

### Bug Fixes

- handling the errors when channel which is open gets deleted [CRNS-468] ([2598091](https://github.com/GetStream/stream-chat-react-native/commit/25980911841c8dc213a0b799036eca6e3638d588))
- update message text when theme changes [CRNS-467] ([17ad925](https://github.com/GetStream/stream-chat-react-native/commit/17ad92519e328b0453f1c1d760ed5b3883978c71))

### [3.9.1](https://github.com/GetStream/stream-chat-react-native/compare/v3.9.0...v3.9.1) (2021-10-22)

### Bug Fixes

- fixed react warnings - Can not perform a React state update on an unmounted component [CRNS-444] ([6240948](https://github.com/GetStream/stream-chat-react-native/commit/6240948d731ea8a6d98c3aa9c8896344392d1a40))

## [3.9.0](https://github.com/GetStream/stream-chat-react-native/compare/v3.8.3...v3.9.0) (2021-10-12)

### Features

- added 'stateUpdateThrottleInterval' prop on Channel component ([ce471fc](https://github.com/GetStream/stream-chat-react-native/commit/ce471fcf14fcedbb307fdc7fb9d3adbc6c7fab19))
- added a support for prop 'newMessageStateUpdateThrottleInterval' ([04b0b83](https://github.com/GetStream/stream-chat-react-native/commit/04b0b83ac5e6876f054400c8eed7dac121c47f2d))
- added support for 'enableMessageGroupingByUser' prop ([e704519](https://github.com/GetStream/stream-chat-react-native/commit/e704519c8755ac65908f83864f0bf7ca2cbba123))
- added support for 'hideStickyDateHeader' prop ([969575e](https://github.com/GetStream/stream-chat-react-native/commit/969575e00e78775648890d7b1daffb8d5592eb45))
- added support for prop 'legacyImageViewerSwipeBehaviour' ([95d15e0](https://github.com/GetStream/stream-chat-react-native/commit/95d15e08f9d6f43f1d9e314fc200d60e1ce04413))

### Bug Fixes

- avoid unnecessary gallery image re-rendering upon message update ([198c437](https://github.com/GetStream/stream-chat-react-native/commit/198c437dafd1d531f7c9cd537bfaebaa46406f52))
- fixed AppState subscription logic to support RN 0.65 ([8a1ec82](https://github.com/GetStream/stream-chat-react-native/commit/8a1ec82b306542d931056932defaea779af61c57))
- fixed markRead() logic when Channel is mounted ([53e495e](https://github.com/GetStream/stream-chat-react-native/commit/53e495e9fd1d7d2a1becd5fc65b2e100632f9fd4))
- fixed offset-limit logic for channel list pagination ([cd77227](https://github.com/GetStream/stream-chat-react-native/commit/cd77227fb321d67617c00f86d78e972f00418fc9))
- fixed UX of removing of failed attachment ([ef91d30](https://github.com/GetStream/stream-chat-react-native/commit/ef91d3065e67758aea6030658e8e465c129577cc))
- fixing deprecated warning around AppState for RN 0.65 compatibility ([08679d5](https://github.com/GetStream/stream-chat-react-native/commit/08679d593064c80a252adb86c1376dbc2edb2dc8))
- issue with autocomplete suggestions for channel with more than 100 members ([f91b4be](https://github.com/GetStream/stream-chat-react-native/commit/f91b4befbf359c8ce07feae6c0b18848784d62b7))
- **Channel:** Copy channel state on leading edge of throttling ([56a47d4](https://github.com/GetStream/stream-chat-react-native/commit/56a47d4f3fa5e67ef84f9ed5d000edc595e03145))

### [3.8.3](https://github.com/GetStream/stream-chat-react-native/compare/v3.8.2...v3.8.3) (2021-09-16)

### Bug Fixes

- type definition directory structure ([9a4d2c3](https://github.com/GetStream/stream-chat-react-native/commit/9a4d2c30fef18222f25396e7453686d503a69462))

### [3.8.2](https://github.com/GetStream/stream-chat-react-native/compare/v3.8.1...v3.8.2) (2021-09-14)

### Bug Fixes

- fixed markdown issues with lists ([e40777a](https://github.com/GetStream/stream-chat-react-native/commit/e40777a7dedeb8f89ba8f03e295d06b9c7df610f))

### [3.8.1](https://github.com/GetStream/stream-chat-react-native/compare/v3.8.0...v3.8.1) (2021-09-13)

### Bug Fixes

- allow images attached through file picker to display in gallery view ([afd84a9](https://github.com/GetStream/stream-chat-react-native/commit/afd84a9d7536f2e47ce1e7888ca29c46a9f81e32))
- delegate content type detection to backend for image/file uploads ([8de7d8d](https://github.com/GetStream/stream-chat-react-native/commit/8de7d8d22a3e6152185db3f86ce705af904e75c6))
- share photo functionality ([41231a0](https://github.com/GetStream/stream-chat-react-native/commit/41231a0eee5e74a7063bdc6f901862c028e55880))

## [3.8.0](https://github.com/GetStream/stream-chat-react-native/compare/v3.7.3...v3.8.0) (2021-08-30)

### Features

- added support for japanese and korean language ([5708201](https://github.com/GetStream/stream-chat-react-native/commit/5708201c43b7e12c4cb96879527ccd59026b73a8))
- added support for props - `autoCompleteSuggestionsLimit`, `mentionAllAppUsersEnabled` and `mentionAllAppUsersQuery` on Channel component ([ff15650](https://github.com/GetStream/stream-chat-react-native/commit/ff1565085182516fb02c8699c198332b71a2cc35))

## [4.0.0](https://github.com/GetStream/stream-chat-react-native/compare/v3.7.3...v4.0.0) (2021-08-22)

### ⚠ BREAKING CHANGES

- Parent channels rendering threads should add a threadList prop if thread is active

### Features

- added support for props - `autoCompleteSuggestionsLimit`, `mentionAllAppUsersEnabled` and `mentionAllAppUsersQuery` on Channel component ([ff15650](https://github.com/GetStream/stream-chat-react-native/commit/ff1565085182516fb02c8699c198332b71a2cc35))

### Bug Fixes

- **concurrency:** Channels concurrency general improvements ([bfb9f66](https://github.com/GetStream/stream-chat-react-native/commit/bfb9f66f309bbfaf6b96e9b0afbfca6601cf1143))
- Channel concurrency fixes ([eab95f0](https://github.com/GetStream/stream-chat-react-native/commit/eab95f0be97226793f9bc8bc2bc2ad4cfe2c93aa))
- move channel states to parent level & filter out active channels on channel list refresh ([7c7b714](https://github.com/GetStream/stream-chat-react-native/commit/7c7b71426fd3bacf029f1af68dc894fc01e7348d))

### [3.7.3](https://github.com/GetStream/stream-chat-react-native/compare/v3.7.2...v3.7.3) (2021-08-20)

### Bug Fixes

- Hotfix for peer deps collision ([83cf002](https://github.com/GetStream/stream-chat-react-native/commit/83cf002a86c3ccd683b2ad7440388f8e781baa11))

### [3.7.2](https://github.com/GetStream/stream-chat-react-native/compare/v3.7.1...v3.7.2) (2021-08-04)

### Bug Fixes

- **attachment-picker:** fixing sync logic between `imageUploads` and `selectedImages` ([46de905](https://github.com/GetStream/stream-chat-react-native/commit/46de9055b1df3e0a9cedbe2018628f7025f5cb27))
- Fix infinite loop in bottom sheet or image gallery on notched iOS phones ([1bc81f0](https://github.com/GetStream/stream-chat-react-native/commit/1bc81f0aabedbd42d70624d4b3a13abe2e77d826))

### [3.7.1](https://github.com/GetStream/stream-chat-react-native/compare/v3.7.0...v3.7.1) (2021-07-30)

### Bug Fixes

- Fix giphy and attachment icon hiding issue ([1b1f8fe](https://github.com/GetStream/stream-chat-react-native/commit/1b1f8fef5a263a735922cd2dc2057b384676866c))

## [3.7.0](https://github.com/GetStream/stream-chat-react-native/compare/v3.6.7...v3.7.0) (2021-07-29)

### Features

- added mutesEnabled prop on Channel component, to toggle "Mute User" action ([b5c1f38](https://github.com/GetStream/stream-chat-react-native/commit/b5c1f38cf5a4510283a2ff30c2884eaf73662577))
- Allow images and attachments on the same message ([9a36352](https://github.com/GetStream/stream-chat-react-native/commit/9a36352cd34c36b0dcf0552fe5dc50c5ebc9f513))

### Bug Fixes

- Fix messages disappearing on reconnect ([dc0fc3d](https://github.com/GetStream/stream-chat-react-native/commit/dc0fc3d21cbb38d3442f8f94d30bd1f795fb2ba8))
- Fix quoted images/attachments ([2bb1f14](https://github.com/GetStream/stream-chat-react-native/commit/2bb1f14ce60d7455c4ff7272440965be0a7e32c8))

### [3.6.7](https://github.com/GetStream/stream-chat-react-native/compare/v3.6.6...v3.6.7) (2021-07-20)

### Bug Fixes

- Clean user's typing state when app goes to background ([d4b9f3e](https://github.com/GetStream/stream-chat-react-native/commit/d4b9f3e1b18af62b02620f68eb341624ebcfa5d3))

### [3.6.6](https://github.com/GetStream/stream-chat-react-native/compare/v3.6.5...v3.6.6) (2021-07-19)

### Bug Fixes

- Fix missing translations for message deleted ([7e7f653](https://github.com/GetStream/stream-chat-react-native/commit/7e7f6533904510fa0f02a22f5c7b45d4171cdefc))

### [3.6.5](https://github.com/GetStream/stream-chat-react-native/compare/v3.6.4...v3.6.5) (2021-07-15)

### Bug Fixes

- **reactions:** Fix overflowing reactions list and double scroll on Android ([04dbc9b](https://github.com/GetStream/stream-chat-react-native/commit/04dbc9bf3e0f334215b6bac3221a8963951e97e2))

## [3.6.4](https://github.com/GetStream/stream-chat-react-native/compare/stream-chat-react-native-core@3.6.3...stream-chat-react-native-core@3.6.4) (2021-07-13)

**Note:** Version bump only for package stream-chat-react-native-core

## [3.6.3](https://github.com/GetStream/stream-chat-react-native/compare/stream-chat-react-native-core@3.6.2...stream-chat-react-native-core@3.6.3) (2021-07-13)

**Note:** Version bump only for package stream-chat-react-native-core

## 3.6.2 (2021-07-13)

### Bug Fixes

- **android:** use react native FlatList instead of RNGH's on ChannelListMessenger ([1267f64](https://github.com/GetStream/stream-chat-react-native/commit/1267f64d2f003477e12edbb8b1e833872416510d))

## 3.6.2-rc.0 (2021-07-13)

### Bug Fixes

- **android:** use react native FlatList instead of RNGH's on ChannelListMessenger ([1267f64](https://github.com/GetStream/stream-chat-react-native/commit/1267f64d2f003477e12edbb8b1e833872416510d))

## [3.6.1] (2021-07-07)

- Fixed problem where it wasn't possible to clear giphy messages inside of a thread [6d8977d](https://github.com/GetStream/stream-chat-react-native/commit/6d8977d43e804db95c44d95b7a546f6534d0f5c7)

## [3.6.0] (2021-06-22)

This release provides full support for Expo 41 and React Native 0.64

Please make sure to upgrade following packages to specified versions:

- `react-native-reanimated@2.1.0`
- `react-native-share@6.0.1`

## [3.5.0] (2021-05-28)

### **🛑 BREAKING**

Following props have been renamed:

- `reply` -> `quotedReply`
- `handleReply` -> `handleQuotedReply`
- `handleReplyMessage` -> `handleQuotedReplyMessage`

### Features

- Added new props to Channel component [219b307](https://github.com/GetStream/stream-chat-react-native/commit/219b307e3d2db36a6974e4870dc0eb00213bcca2)
  - maxMessageLength (number)
  - reactionsEnabled (boolean)
  - readEventsEnabled (boolean)
  - repliesEnabled (boolean)
  - typingEventsEnabled (boolean)
  - uploadsEnabled (boolean)
  - quoteRepliesEnabled (boolean)
  - threadRepliesEnabled (boolean)

### Bug fixes

- Update messages when mute status updates [885f8c2](https://github.com/GetStream/stream-chat-react-native/commit/885f8c20306ef46eb6ad20cd2942618acf967741)
- Fixed broken "Resend message" functionality for failed messages [359c192](https://github.com/GetStream/stream-chat-react-native/commit/359c192903b3e34836ffadcca55f2a4e0a7fc509)
- Fixed read receipts [f7510e8](https://github.com/GetStream/stream-chat-react-native/commit/f7510e8134ad14fbfa1d920e68267d3080d2b1ba)
- Fixed images as attachment from File Picker [5ca1a25](https://github.com/GetStream/stream-chat-react-native/commit/5ca1a250a9d1c75c86e9c89dda1c116dd77bb1b3)

## [3.4.0] (2021-05-14)

### Features

- Updated implementation around network recovery for smooth UX [#658](https://github.com/GetStream/stream-chat-react-native/pull/658)
- Added support for `MessageDeleted` prop on Channel component, for overriding default deleted message component [65861d9](https://github.com/GetStream/stream-chat-react-native/commit/65861d9a52e8d289d6e66bbc63d2814aa6f87c9e)
- Refresh channel list when `sort` prop updates, on ChannelList [42450fa](https://github.com/GetStream/stream-chat-react-native/commit/42450fa23d6221931b0b14d5f39fba2484b7dadf)
- Added support for typing indicator in threads [6f518ca](https://github.com/GetStream/stream-chat-react-native/commit/6f518ca1879943edaa6606209c2f63672df1dd75)
- Added handler for `channel.visible` event [476c36e](https://github.com/GetStream/stream-chat-react-native/commit/476c36e30eb41ca5843c0f679c18880e46d7564e)

### Bug fixes

- Added default sizes to Icons in `OverlayReactionList` component. [6b4db5f](https://github.com/GetStream/stream-chat-react-native/commit/6b4db5fd1ad4816506a2f567409201374d6d3f3c)
- Miscellaneous fixes around image picker opening and closing [950f746](https://github.com/GetStream/stream-chat-react-native/commit/950f746412422cdb2fb6b358a24a3bc694a9032a) [4845e4e](https://github.com/GetStream/stream-chat-react-native/commit/4845e4e08e6725b612f17360d1fe031c0acf6578)

## [3.3.2] (2021-04-13)

- Allow re-rerendering of MessageInput component, on changes to `additionalTextInputProps` [1b95a64](https://github.com/GetStream/stream-chat-react-native/commit/1b95a64f15642829d2b4296615c2d8572065f213)
- Fixed Android camera permissions check [5b77516](https://github.com/GetStream/stream-chat-react-native/commit/5b775160b814c9d69fdb5f9879662c76064581af)

## [3.3.1] (2021-04-09)

- Fixed `supportedReactions` prop support on `OverlayReactions` [#594](https://github.com/GetStream/stream-chat-react-native/pull/594/files)
- Fixed mentions autocomplete functionality for channels with > 100 members [e8c93d3](https://github.com/GetStream/stream-chat-react-native/commit/e8c93d39825ecf7e3fb01dc6da8a1096cef50bf3)
- Fixed theming issue on overlay for sent message (or my message) [7f11364](https://github.com/GetStream/stream-chat-react-native/commit/7f113649975620391dca1ff447e70ae89c08b5bb)
- Exporting following components and hooks from SDK
  - ChannelListLoadingIndicator
  - ChannelPreviewMessage
  - ChannelPreviewStatus
  - ChannelPreviewTitle
  - ChannelPreviewUnreadCount
  - InputButtons
  - useAppStateListener

## [3.3.0] (2021-04-07)

### New Features 🎉

- Added inline date separators, which can be customized by adding your own UI component [#581](https://github.com/GetStream/stream-chat-react-native/pull/581/files)

  ```jsx
  <Channel
    InlineDateSeparator={({ date }) => { /** Your custom UI */ }}
    maxTimeBetweenGroupedMessages={40000} // number of ms, after which further messages will be considered part of new group.
  >
  ```

- Added ability to override default onLongPress, onPress, onPressIn and onDoubleTap handlers using following props on Channel component:
  - onLongPressMessage
  - onPressMessage
  - onPressInMessage
  - onDoubleTapMessage

  You will have access to payload of that handler as param:

  ```jsx
  <Channel
    ...
    onLongPressMessage={({
      actionHandlers: {
          deleteMessage, // () => Promise<void>;
          editMessage, // () => void;
          reply, // () => void;
          resendMessage, // () => Promise<void>;
          showMessageOverlay, // () => void;
          toggleBanUser, // () => Promise<void>;
          toggleMuteUser, // () => Promise<void>;
          toggleReaction, // (reactionType: string) => Promise<void>;
      },
      defaultHandler, // () => void
      event, // any event object corresponding to touchable feedback
      emitter, // which component trigged this touchable feedback e.g. card, fileAttachment, gallery, message ... etc
      message // message object on which longPress occurred
    }) => {
      /** Your custom action */
    }}
  />
  ```

### **🛑 BREAKING**

- Following props are no longer accessible on `Input` component (which is used to customize underlying input box). They should be accessed from `MessageInputContext` (or corresponding hook - `useMessageInputContext`)
  - openAttachmentPicker
  - closeAttachmentPicker
  - toggleAttachmentPicker
  - openCommandsPicker
  - openMentionsPicker
  - openFilePicker

- Value `typing` (which is list of users who are typing), has been moved from `ChannelContext` to its own separate context - `TypingContext` [c450719](https://github.com/GetStream/stream-chat-react-native/commit/c4507194956360ae27731fc81fed1d7dc1ed1861)

### Fixes

- [#522](https://github.com/GetStream/stream-chat-react-native/issues/522) `initialValue` not being set for inputbox [63b3d79](https://github.com/GetStream/stream-chat-react-native/pull/572/commits/63b3d7995b30dccf23aece51cbc7479388890fd0)
- Fixed goToMessage functionality (when you press on quotedMessage) in MessageList [#580](https://github.com/GetStream/stream-chat-react-native/pull/580)
- Fixed image picker not loading when swapping from keyboard [a180ad4](https://github.com/GetStream/stream-chat-react-native/commit/a180ad43fb1766f0252467c4d6aec84ca7c9e26d)

## [3.2.0] (2021-03-23)

### **🛑 BREAKING**

- Minimum required `stream-chat` version is `3.5.1`.
- Following values have been moved from `MessagesContext` a separate context - `PaginatedMessageListContext`
  - hasMore
  - messages
  - loadMore
  - loadMoreRecent
  - loadMoreThread
  - loadingMore
  - loadingMoreRecent

### Non breaking:

#### Websocket and Push

From this release when app goes to background, websocket connection will be dropped by default.
This is necessary to allow push notifications.

We only send push notification, when user doesn't have any active websocket connection (which is established when you call `client.connectUser`). When your app goes to background, your device will keep the ws connection alive for around 15-20 seconds, and so within this period you won't receive any push notification. Until now, it was upto end user to drop the connection by explicitly calling `client.closeConnection()` or `client.wsConnection.disconnect()`, when app goes to background.
But from this release, we have moved this functionality to OOTB.

- If you don't have push system configured for your application, you can disable this functionality by adding a prop on Chat component - `closeConnectionOnBackground={false}`
- As described earlier, please make sure you are on `stream-chat >= 3.5.1`

#### Other

- Allow use of Channel component with uninitialized channel
- Allow custom config of i18next config
- UI fixes and animation improvements for reactions

## [3.1.2] (2021-03-17)

**NO CODE CHANGE**

Fixed version.json during package publishing, which we use to track the version of RN sdk through
`client.setUserAgent` call

## [3.1.1] (2021-03-17)

Fixed type definition pointers in package.json

- [Issue #560](https://github.com/GetStream/stream-chat-react-native/issues/560)

## [3.1.0] (2021-03-15)

- **🛑 BREAKING**: Removed a prop `handleOnPress` on `Input` component.
- Added support for new props on `Input` component, which can be used on Channel component as prop to replace undelying input component ([reference](https://github.com/GetStream/stream-chat-react-native/wiki/Cookbook-v3.0#how-to-change-the-layout-of-messageinput-component))
  - closeAttachmentPicker (function)
  - openAttachmentPicker (function)
  - openCommandsPicker (function)
  - toggleAttachmentPicker (function)

- Added support for new prop on `Channel` component - `InputButtons`, to replace the extra buttons on the left on input box [#536](https://github.com/GetStream/stream-chat-react-native/pull/536)

- Added support for `messageActions` prop as callback. Also added support for prop `messageActions` on Channel component [#548](https://github.com/GetStream/stream-chat-react-native/pull/548)
  Earlier you could override messageActions prop as following:

  ```jsx
  <Channel
    messageActions=[
      {
        action: () => { /** Some message action logic */ };
        title: "Pin Message";
        icon: PinIcon;
        titleStyle: {};
      },
      {
        action: () => { /** Some message action logic */ };
        title: "Delete Message";
        icon: PinIcon;
        titleStyle: {};
      }
    ]
  >
    {/** MessageList and MessageInput component here */}
  </Channel>
  ```

  But now, you can selectly keep certain action and remove some:

  ```jsx
  /** Lets say you only want to keep threadReply and copyMessage actions */
  <Channel
    messageActions={({
      blockUser,
      copyMessage,
      deleteMessage,
      editMessage,
      flagMessage,
      muteUser,
      reply,
      retry,
      threadReply,
    }) => [threadReply, copyMessage]}
  >
    {/** MessageList and MessageInput component here */}
  </Channel>
  ```

- Issue fix: make OverlayReactions customizable through props. [c7a83b8](https://github.com/GetStream/stream-chat-react-native/commit/c7a83b87804d9492ce01ef0dfa63fe9b6cc203ad)
- Issue fix: Image upload for expo and assets-library [5a2d0e8](https://github.com/GetStream/stream-chat-react-native/commit/5a2d0e827dd4a4067058787b49b07c584f3e370c)
- Issue fix: Compatibility with jest as described in [#508](https://github.com/GetStream/stream-chat-react-native/issues/508) [a172c15](https://github.com/GetStream/stream-chat-react-native/commit/a172c15b1304932051f0f699daf47981e488fde4)

## [3.0.0] (2021-02-23)

Version 3.x is a major revamp of the SDK and comes with **many breaking changes**. The new implementation takes advantage of React Context along with many popular community libraries such as Reanimated V2 to deliver a superior chat experience. **Upgrading will require re-implementing** your integration but will yield performance and functional benefits. It is highly recommended you read the Cookbook and examine the SampleApp / TypeScriptMessaging apps before upgrading to understand what is required.

### New features

- Modern UX around reaction picker functionality, similar to iMessage
- Inline replies
- "Also send to channel" option on Threads
- In app attachment picker
- Improved avatars for grouped channels.
- Rich image viewers with options to share the image outside the app, or view the image in gallery view.
- "Copy Message" action as part of message actions.

### Improvements

- In previous versions, we did a lot of prop drilling throughout component trees, which makes it quite hard for end user to decide exactly where to set a particular prop. We have tried to centralize component customization on following three higher order components:
  - OverlayProvider
  - ChannelList
  - Channel

  We have prepared a visual guide to help you with component customizations - [Guide](https://github.com/GetStream/stream-chat-react-native/wiki/Cookbook-v3.0#custom-components)

- In v2.x.x, we decided to move away from class based components, towards functional components along with react hooks. React hooks are definitely a big addition to react eco-system, but when not careful it has potential to hammer the performance. We have handled all these issues as part of v3.0.0 using careful revamp around all the contexts and memoizations, which improves the app performance by a great margin.

- We have decided to abondon styled-components, are decided to have our own implementation
  - Removed dot notation for theming applications
  - Removed css string notation for styles on theme
  - Added displayName to components with bracket notation denoting the theme path e.g. `MessageStatus.displayName = 'MessageStatus{message{status}}';` indicates the theme path would be modified via `const customTheme: DeepPartial<Theme> = { message: { status: { ...customizations } } }`. Please check our [theme docs](https://github.com/GetStream/stream-chat-react-native/wiki/Cookbook-v3.0#theme) for more details.

### Dependency changes:

- Added peer dependencies for:
  - BlurView using one of these
    - Expo: [expo-blur](https://docs.expo.io/versions/latest/sdk/blur-view/#installation)
    - React Native: [@react-native-community/blur](https://github.com/Kureev/react-native-blur#installation)
  - Image Compression using one of these
    - Expo: [expo-image-manipulator](https://docs.expo.io/versions/latest/sdk/imagemanipulator/#installation)
    - React Native: [react-native-image-resizer](https://github.com/bamlab/react-native-image-resizer#setup)
  - FileSystem using one of these
    - Expo: [expo-file-system](https://docs.expo.io/versions/latest/sdk/filesystem/#installation)
    - React Native: [react-native-fs](https://github.com/itinance/react-native-fs/)
  - Share using one of these
    - Expo [expo-sharing](https://docs.expo.io/versions/latest/sdk/sharing/#installation)
    - React Native: [react-native-share](https://github.com/react-native-share/react-native-share#getting-started)
  - Image Picking using one of these
    - Expo [expo-media-library](https://docs.expo.io/versions/latest/sdk/media-library/#installation)
    - React Native: [react-native-cameraroll](https://github.com/react-native-cameraroll/react-native-cameraroll#getting-started)
  - [react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler/docs/#installation)
  - [react-native-reanimated v2](https://docs.swmansion.com/react-native-reanimated/docs/installation)
  - [react-native-svg](https://github.com/react-native-svg/react-native-svg#installation)

- Removed peer dependencies for:
  - [react-native-get-random-values](https://github.com/LinusU/react-native-get-random-values)

- Removed seamless-immutable
- Removed styled-components:

Please find detailed docs about this release in our [wiki](https://github.com/GetStream/stream-chat-react-native/wiki#v300)

### Note for Expo

- As of this release, expo is on version 40 which uses a version of React Native with a bug in the Dimensions API that occurs upon reloading an app in the simulator. Version 3.x uses relative sizing widely and depends on this API so issues will be visible in Expo until they update the custom React Native version they ship.

- [Android] As part of this release, we implemented a new feature - inline replies, similar to whatsapp. Bi-directional scrolling/pagination was necessary for this feature. To keep smooth scrolling experience, we implemented our [own solution](https://github.com/GetStream/flat-list-mvcp#maintainvisiblecontentposition-prop-support-for-android-react-native) for react-native. Although, Expo being close-source project, we can't do any such thing for Expo. So inline reply feature is not recommended to use in Expo, since you will not have a good scroll experience on Android, while scrolling down in message list.

## [2.2.2] 2021-02-07

Handling the case of standlone Channel component (without ChannelList) on top of fix in [v2.2.1](https://github.com/GetStream/stream-chat-react-native/releases/tag/v2.2.1) - [ba7d744](https://github.com/GetStream/stream-chat-react-native/commit/ba7d744dcdf76e16bcee29a9daa6f8879ef0ec79)

## [2.2.1] 2021-02-03

For push notifications, we usually recommend users to disconnect websocket when app goes to background and reconnect when app comes to foreground. But channel list UI doesn't update properly once the ws is re-connected. This issue has been fixed in this commit [8a35e50](https://github.com/GetStream/stream-chat-react-native/commit/8a35e505fadb059b0a3b48fdc33a3a72021bd158)

## [2.2.0] 2021-02-02

- Switched to `react-native-markdown-package` for markdown of message text [#505](https://github.com/GetStream/stream-chat-react-native/pull/505/files)

## [2.1.4] 2021-01-29

Fixed broken re-send message functionality, upon failure [b3c028f](https://github.com/GetStream/stream-chat-react-native/commit/b3c028f7bb91d00286717564764cb0fcf42b75b3)

## [2.1.3] 2021-01-26

- Fix markdown on message
  - fixes [#498](https://github.com/GetStream/stream-chat-react-native/issues/498)
  - commit [d4713aa](https://github.com/GetStream/stream-chat-react-native/commit/d4713aa32515df8c4726860508661645ade13598)
- Fixes issue with un-necessary queryChannels api call, when filters are provided as inline object [9f4528b](https://github.com/GetStream/stream-chat-react-native/commit/9f4528b0035cbcc5898f5da88109e703413b2f4f)

## [2.1.2] 2021-01-09

- Fixed infinite re-rendering issue on mentions suggestion box [5fd521a](https://github.com/GetStream/stream-chat-react-native/commit/5fd521a075170004fe551dd3ffbac111256274fe)

## [2.1.1] 2020-12-21

- Fixed broken mentions autocomplete feature for channels with more than 100 members. #457
- Added a new prop autocompleteSuggestionsLimit on MessageInput - Max number of suggestions to display in list. Defaults to 10.

## [2.1.0] 2020-12-07

### Dependency changes

- Bumping dependency to stream-chat@2.9.0

### Fixes

- Fixed plenty of issues around reload/refresh of channellist upon failures.
- Fixing retry message functionality [7a423f7](https://github.com/GetStream/stream-chat-react-native/commit/7a423f7c059336f770fd107ff8cc6f2bd6e4a939)

### New Props:

- MessageList component
  - MessageNotification [5b5c2ac](https://github.com/GetStream/stream-chat-react-native/commit/5b5c2ac1a021018834696b57c4dfb030635c9cb8)
  - onListScroll [5b5c2ac](https://github.com/GetStream/stream-chat-react-native/commit/5b5c2ac1a021018834696b57c4dfb030635c9cb8)
  - FooterComponent [d803bab](https://github.com/GetStream/stream-chat-react-native/commit/d803bab3d25a4e34bb8192e06fd41db5bfd07ea7)
  - inverted [d803bab](https://github.com/GetStream/stream-chat-react-native/commit/d803bab3d25a4e34bb8192e06fd41db5bfd07ea7)
  - NetworkDownIndicator [e09b9fc](https://github.com/GetStream/stream-chat-react-native/commit/e09b9fc93fb5064efe16b1c6c7572116d8f2ee69)

## [2.0.2] 2020-11-16

- Fixing issue - when you cancel 'edit message' flow, input box attachments don't get cleared [425db22](https://github.com/GetStream/stream-chat-react-native/commit/425db22cc1ad51be651e61e64af92128763f51ca)

- Adding reload behaviour on error indicator on messagelist [6047671](https://github.com/GetStream/stream-chat-react-native/commit/604767192daeb1c621b3763d4a56be95688bff12)

## [2.0.1] 2020-11-16

- Fixed issue - When you edit a message which has image attachments, images disappear from message - [68c0acb](https://github.com/GetStream/stream-chat-react-native/commit/68c0acbbb66e2f116db84be503054c8d2046778f)
- Fixed maxFiles value on image picker and file picker taking into account already selected number of attachments - [176f675](https://github.com/GetStream/stream-chat-react-native/commit/176f6751d2240cd502d1d84b91fa07b849c943ea)

## [2.0.0] 2020-10-29

Please check [Upgrade Docs](https://github.com/GetStream/stream-chat-react-native/wiki/Upgrade-helper#upgrade-from-0xx-to-2xx) for upgrading from 0.x.x to 2.x.x

**BREAKING CHANGES**

- You will need to install https://github.com/LinusU/react-native-get-random-values and add this line `import 'react-native-get-random-values';` to your `index.js`
- Expo 39 is now the lowest supported version

### Typescript

This library has been moved to full typescript. Please check [Typescript doc](https://github.com/GetStream/stream-chat-react-native/wiki/Typescript-support) for details

### Component prop changes

_Channel_

- add `additionalKeyboardAvoidingViewProps` prop to allow custom keyboard props

_ChannelListMessenger_

- remove `setActiveChannel` prop

_ChannelPreviewMessenger_

- renamed the `latestMessage` prop to `latestMessagePreview`. This name change is more semantic to what the prop does and reduces confusion with the `lastMessage` prop

_MessageContent_

- removed `retrySendMessage` prop in favor of `retrySendMessage` within `MessagesContext`

_MessageInput_

- remove `parent` prop to `parent_id` as it needs to be just an id string instead of the entire parent object
- add `setInputRef` prop to actually allow forwarding of the TextInput ref controls

_MessageSystem_

- add `formatDate` prop to allow custom date formatting

_ChannelContext_

- We have split the `ChannelContext` into three separate contexts to further modularize the code and reduce renders as items in context change. The following contexts now contain the following values, previously all held within the `ChannelContext`:
  - `ChannelContext`:
    - `channel`
    - `disabled`
    - `EmptyStateIndicator`
    - `error`
    - `eventHistory`
    - `lastRead`
    - `loading`
    - `LoadingIndicator`
    - `markRead`
    - `members`
    - `read`
    - `setLastRead`
    - `typing`
    - `watcherCount`
    - `watchers`

  - `MessagesContext`
    - `Attachment`
    - `clearEditingState`
    - `editing`
    - `editMessage`
    - `emojiData`
    - `hasMore`
    - `loadingMore`
    - `loadMore`
    - `Message`
    - `messages`
    - `removeMessage`
    - `retrySendMessage`
    - `sendMessage`
    - `setEditingState`
    - `updateMessage`

  - `ThreadContext`
    - `closeThread`
    - `loadMoreThread`
    - `openThread`
    - `thread`
    - `threadHasMore`
    - `threadLoadingMore`
    - `threadMessages`

- All contexts are exported and any values can be accessed through a higher order component (ex: `withMessagesContext`) or with one of our custom context hooks (ex: access `MessagesContext` by `const { messages } = useMessagesContext();`).

## [1.3.5] 2020-10-27

- Fixing [keyboard issue](https://github.com/GetStream/stream-chat-react-native/issues/397) during app state change [a8aa4ed](https://github.com/GetStream/stream-chat-react-native/commit/a8aa4edebd723120ea41d88b2f9d45df5a75f848)

## [1.3.4] 2020-10-13

- Fixing keyboard glitch functionality for android [a7f94b9](https://github.com/GetStream/stream-chat-react-native/commit/a7f94b93a12c997055a706316902aafbd256f29b)

## [1.3.3] 2020-10-05

- Fixing retry upload functionality [e89b87f](https://github.com/GetStream/stream-chat-react-native/commit/e89b87fb6b519d5433717d14ba12591236459586)

## [1.3.2] 2020-10-02

- SuggestionsList (for user-mentions feature in MessageInput) doesn't update the position as per keyboard position. For the time being, we have fixed this by dismissing the suggestions list when keyboard gets dismissed - [0fdff4f](https://github.com/GetStream/stream-chat-react-native/commit/0fdff4f327908d4b554b8d4172028e666df65242)

- Exported IconBadge and IconSquare components, to fix the tutorial [f1b6a39](https://github.com/GetStream/stream-chat-react-native/commit/f1b6a393930e7fcd1571d7d80b56937154454b47)

- Added file size to file attachment [7e653a4](https://github.com/GetStream/stream-chat-react-native/commit/7e653a4a302ba24e5f9b664d2fccba778084ed0b)

## [1.3.1] 2020-09-29

**No changes**

## [1.3.0] 2020-09-25

**BREAKING CHANGES**

## MessageInput

- Replaced the default image picker [react-native-image-picker](https://github.com/react-native-community/react-native-image-picker) for [react-native-image-crop-picker](https://github.com/ivpusic/react-native-image-crop-picker) and added `compressImageQuality` prop to support image compression out-of-the-box
- Added `FileUploadPreview` and `ImageUploadPreview` props to support custom overrides to those components

## KeyboardCompatibleView and Channel component

Implementation of internal KeyboardCompatibleView has been changed so as to make animations smoother and fix existing issues with keyboard behavior.
Support for following props have been dropped from Channel and KeyboardCompatibleView

- keyboardDismissAnimationDuration
- keyboardOpenAnimationDuration

Following new props have been introduced on `Channel` component. They are the same props accepted by KeyboardAvoidingView of react-native.

- keyboardBehavior ['height' | 'position' | 'padding']
- keyboardVerticalOffset

## ChannelList

- We converted the ChannelList component from a class to a function and abstracted the event listener logic into custom hooks. The default event handlers can still be overridden by providing custom prop functions to the ChannelList component. Custom logic can be provided for the following events:
  - `onAddedToChannel` overrides `notification.added_to_channel` default
  - `onChannelDeleted` overrides `channel.deleted` default
  - `onChannelHidden` overrides `channel.hidden` default
  - `onChannelTruncated` overrides `channel.truncated` default
  - `onChannelUpdated` overrides `channel.updated` default
  - `onMessageNew` overrides `notification.message_new` default
  - `onRemovedFromChannel` overrides `notification.removed_from_channel` default

- All custom event handlers now accept two arguments, with the `this` reference no longer needed in the functional component.
  - 1st argument: `setChannels` reference to the `useState` hook that sets the `channels` in the React Native FlatList
  - 2nd argument: `event` object returned by the StreamChat instance

e.g.,

```js
// In following example we will override the default handler for notification.added_to_channel
<ChannelList
  filters={}
  onAddedToChannel={(setChannels, event) => {
    setChannels(channels => {
      // Do additional actions on channels array.
      return channels;
    })
  }}
>
```

- On upgrading to this release, ensure events and any custom handling functions (ex: `onAddedToChannel` or `onMessageNew`) are properly processed and update the list UI as expected.

## FileUploadPreview

- We fixed a bug for being unable to remove a file from the `MessageInput` and made it consistent to `ImageUploadPreview`
- We have removed support for the `fileUploadPreview.dismissText` theme value
- We have added support for `fileUploadPreview.dismiss`, `fileUploadPreview.dismissImage`, and `fileUploadPreview.imageContainer` theme values

## MessageInput

- We replaced the default image picker [react-native-image-picker](https://github.com/react-native-community/react-native-image-picker) for [react-native-image-crop-picker](https://github.com/ivpusic/react-native-image-crop-picker) and added `compressImageQuality` prop to support image compression out-of-the-box
- Added `FileUploadPreview` and `ImageUploadPreview` props to support custom overrides to those components

## MessageSystem

- Added `formatDate` prop to support custom date formatting

## Deprecated Props

- We have removed support for the `MessageList` component's `onMessageTouch` prop. Please use the `onPress` prop on the `MessageSimple` component to perform an action on touch of a message.

- We have removed support for the `Message` component's `readOnly` prop. Please use the `disabled` value from the `ChannelContext` instead.

- We renamed the `latestMessage` prop on the `ChannelPreviewMessenger` component to `latestMessagePreview`. This name change is more semantic to what the prop does and reduces confusion with the `lastMessage` prop.

- We have also dropped support for the following `MessageList` props:
  - `dateSeparator` (use DateSeparator instead)
  - `headerComponent` (use HeaderComponent instead)

## this Reference Removal

- We have removed the `this` class component reference from the prop functions in `MessageSimple`. For example, if you wish to override the SDK's standard long press behavior on a message, the `onLongPress` function passed in to `MessageSimple` no longer takes the `this` component reference as it's first argument. The message and the event object become the first and second arguments, respectively.

## renderText Function

- The `renderText` function utilized in the `MessageTextContainer` component now accepts a single object containing `markdownRules`, `markdownStyles`, and `message`. Previously each value was a separate function parameter.

## [1.2.0] 2020-08-21

**NO BREAKING CHANGES**

- Following components have been converted to functional component from class based component.
  - Chat
  - KeyboardCompatibleView
  - SuggestionsProvider
  - AutoCompleteInput
  - Spinner

- So far we exported bundled/transpiled version of components from package as single file - dist/index.js, dist/index.es using rollup. But now we are moving away from this approach and instead distributing original source of components since react-native handles bundling/transpiling part anyways. This also makes it easy for end-users to debug components exported from stream-chat-react-native.

## [1.1.1] 2020-08-03

- Fixed [#270](https://github.com/GetStream/stream-chat-react-native/issues/270) - [8ec70bd](https://github.com/GetStream/stream-chat-react-native/pull/273/commits/8ec70bdd2bae4f03c595466ba60d247c44f4c474)

- Upgraded `@testing-library/react-native` to v7 [4c687b4](https://github.com/GetStream/stream-chat-react-native/commit/4c687b48d689abb97ba00228224169d70c245076)

## [1.1.0] 2020-07-31

- Fixed exports of MessageStatus, MessageContent, MessageAvatar, MessageTextContainer components [#268](https://github.com/GetStream/stream-chat-react-native/pull/268)

- Moving following components to functional components
  - ChannelPreview
  - ChannelPreviewMessenger
  - Attachment
  - Card
  - FileAttachment
  - EmptyStateIndicator, LoadingIndicator, LoadingErrorIndicator

- Decoupled actionsheet from MessageInput component [59618ad](https://github.com/GetStream/stream-chat-react-native/commit/59618adbc238763cf7fd3d5ba3dd0304012877de)

## [1.0.0] 2020-07-29

We've already been on a v1 release for a while but never updated our versioning. Right now we're in the process of rewriting our components to be more future proof and we started using hooks, hence the v1.0.0 today.

Breaking change: stream-chat-react-native now relies on hooks and will need react-native >= 0.59.0 to work

Rewrite will involve following changes:

1. Functional components instead of class based components
2. Static typing using typescript
3. UI tests

We are going to incrementally implement these changes and will try to keep everything backwards compatible unless really necessary.

## [0.15.2] 2020-07-29

- Exporting `AutoCompleteInput` component [d41d0d5](https://github.com/GetStream/stream-chat-react-native/commit/d41d0d58ce02556cedf1825a2adb6a5c366a770c)

## [0.15.1] 2020-07-29 (Bad release)

## [0.15.0] 2020-07-27

- Upgrading @stream-io/react-native-simple-markdown to 1.2.1 [d89f012](https://github.com/GetStream/react-native-simple-markdown/commit/d89f0128e6c4f179f2afe9f9a896b289288e2afd)

  It fixes the issue with markdown where text like "#stream" was treated as heading, thus disallowing anyone to use hashtags in chat.

- Internal directory restructuring of components

## [0.14.0] 2020-07-16

- Fixing compatibility issues with react-native 0.63 [88721a0](https://github.com/GetStream/stream-chat-react-native/commit/88721a077b3bb3369c3d8dbde9451d84f6761d87)
- Updating stream-chat to 0.13.x [4af1b1d](https://github.com/GetStream/stream-chat-react-native/commit/4af1b1d63a3c7dec662f8c75426ea7a7082f26a4)

## [0.13.1] 2020-07-14

- [84ded29](https://github.com/GetStream/stream-chat-react-native/commit/84ded29bf7afd9e9e5178e76e79953d8b27dc77c) Bug fix - **Only** set active channel in ChannelList component on complete reload, which happens in following cases:
  - first load on chat
  - changes in filters

## [0.13.0] 2020-07-08

- Upgrading `@stream-io/react-native-simple-markdown` to 1.2.0. It fixes markdown related issues regarding line breaks
- Added a new prop to the MessageInput component - `sendImageAsync`. It’s value defaults to false, but when set to true, if the user hits send on a message before an attached image has finished uploading, the message text will be sent immediately and the image will be sent as a follow-up message as soon as a successful response has been received by the CDN [455571d](https://github.com/GetStream/stream-chat-react-native/commit/455571d68db5e617882b59a81e15f934f0365952)
- Fixed typescript for isMyMessage function [7d55134](https://github.com/GetStream/stream-chat-react-native/commit/7d5513479e55b014562b7d07082628f4215e4a92)

## [0.12.4] 2020-06-30

- Improving MessageInput component, to better handle the case of rapid typing [3fddf06](https://github.com/GetStream/stream-chat-react-native/commit/3fddf06426cce5a9cc8dad1e80f9dec1efb4751d)
- Fixing fallback avatar for MentionsItem component [159fcb8](https://github.com/GetStream/stream-chat-react-native/commit/159fcb856171eaa1f0e2f57f5e9442177eb10b88)

## [0.12.3 2020-06-17

- Fixing `enabled` prop on KeyboardCompatibleView

## [0.12.2] 2020-06-17

- Fixing broken file upload functionality on android [2cb26e7](https://github.com/GetStream/stream-chat-react-native/commit/2cb26e7951e2030f1c319ad82c55bf0273ef6532)

## [0.12.1] 2020-06-16

- Allow search for special characters in mentions autocomplete [a2cb083](https://github.com/GetStream/stream-chat-react-native/commit/a2cb083a3d6657b5c3a122fcd5843d0c9f51a5a6)

## [0.12.0] 2020-06-15

- **Improvements to autocomplete feature in MessageInput component**.

Until now if your channel had more than 100 members, then you couldn't see members (besides first 100) in mentions popup box. This was because queryChannels api only populates 100 members in channel state and mentions feature was based on searching for members in channel state.

From now on, autocomplete input (specifically mentions autocomplete) will be api based search. So that mentions feature will work even for the channels with more than 100 members.

## [0.11.0] 2020-06-01

**Non breaking changes**

### UX improvements of ChannelList component

  <div style="display: inline">
    <img src="./screenshots/7.png" alt="IMAGE ALT TEXT HERE" width="250" border="1" style="margin-right: 30px" />
    <img src="./screenshots/8.png" alt="IMAGE ALT TEXT HERE" width="250" border="1" style="margin-right: 30px" />
    <img src="./screenshots/9.png" alt="IMAGE ALT TEXT HERE" width="250" border="1" />
  </div>

- So far we only had `LoadingErrorIndicator` (which can be customized using prop `LoadingErrorIndicator`). This error indicator replaces the entire channel
  list on screen. So if your 2nd page of list results in error, we used to remove all the already fetched channels and show this full screen error indicator.
  Instead we have introduced following error indicators, which will be displayed at top of the list in case or error. Please note that if first page of
  queryChannels api results in error, we will display LoadingErrorIndicator
  - HeaderErrorIndicator
  - HeaderNetworkDownIndicator

- Introducing following new props to ChannelList component
  - `FooterLoadingIndicator` {UI Component} To override default spinner at footer of channel list (introduced in this release)
  - `HeaderErrorIndicator` {UI Component} To override default HeaderErrorIndicator
  - `HeaderNetworkDownIndicator`{UI Component} To override default HeaderNetworkDownIndicator

- Introduced pull to refresh functionality, to refresh the ChannelList in case of failure.
- Adding following prop to `LoadingErrorIndicator`
  - `retry` {func} If you are using custom `LoadingErrorIndicator` for your ChannelList component, you can attach this function to CTA button
    to reload the ChannelList.

- Added retry mechanism to ChannelList's queryChannels api call. In case of failure, api will be retried 3 times (max) at the interval of 2 seconds.

## [0.10.3] 2020-05-15

- Updating `stream-chat` to `1.10.1` in add [token refresh functionality](https://github.com/GetStream/stream-chat-js/blob/main/docs/userToken.md)
- Disable longPress on Image gallery [f7aacb5](https://github.com/GetStream/stream-chat-react-native/commit/f7aacb5741e85811de37d5e3b550d2be539b89a4)
- Fixing markdown issue [ac621f0](https://github.com/GetStream/stream-chat-react-native/commit/ac621f0eb1f6be7f0496b82ee425f3bc90c10839)

## [0.10.2] 2020-04-29

- Fixing crashes in KeyboardCompatibleView and better handling of AppState changes
  - https://github.com/GetStream/stream-chat-react-native/pull/193
  - [84cf8f7](https://github.com/GetStream/stream-chat-react-native/commit/84cf8f772d454b471c0e9ad81a10acd219ba6be2)

- Fixes with message component [2d21b19](https://github.com/GetStream/stream-chat-react-native/commit/2d21b19ad3856f516efcc3c0a19c52f145f7fcec)
  - Adding support for prop `additionalTouchableProps` in `MessageSimple` to allow adding additional prop to inner TouchableOpacity components
  - Same (additionalTouchableProps) prop gets forwarded to all inner components which has some touchable feedback attached such as Gallery, FileAttachment, etc

- Adding `setFlatListRef` function prop to ChannelList and MessageList to get access to ref to inner FlatList component [4c49373](https://github.com/GetStream/stream-chat-react-native/commit/4c4937334c10e71a918d360bf6c95daf74222b5b)
- Fix for threadMessages in event handler for Channel component - [17f32df](https://github.com/GetStream/stream-chat-react-native/commit/17f32df69cb06237e9c5590a3745a3d557c56b1b)
- Adding margin for very last MessageSystem [f4661d6](https://github.com/GetStream/stream-chat-react-native/commit/f4661d6ec842d6a1a797d01a5953125a7fb1f863)
- Hiding AttachButton if both `hasImagePicker` and `hasFilePicker` props are false [7de46b5](https://github.com/GetStream/stream-chat-react-native/commit/7de46b55b7f431df4d957bf9502af370c6221782)
- Fixing custom reactions [5deea55](https://github.com/GetStream/stream-chat-react-native/commit/5deea5529a0647f42e259185b547b24effc9c15f)

## [0.10.1] 2020-04-15

- Adding following theme keys [7ae43d4](https://github.com/GetStream/stream-chat-react-native/commit/7ae43d4d1788b14ee9cd7c6d0f3d6d49ac5ebdf5)
  - messageInput.suggestions.command.args
  - messageInput.suggestions.command.description

- Handling `channel.hidden` event in `ChannelList` component
- Adding support for function prop `onChannelHide` on `ChannelList`
- Avoid breaking markRead api call if channel is disconnected [a1cfd96](https://github.com/GetStream/stream-chat-react-native/commit/a1cfd96ebfcd2859164c60a0535abe8791f826ac)
- Updating `stream-chat` version to `1.7.3`
- Fixing the error: `[Unhandled promise rejection: TypeError: mimeType.startsWith is not a function. (In 'mimeType.startsWith('image/')', 'mimeType.startsWith' is undefined)]` [451b2a4](https://github.com/GetStream/stream-chat-react-native/commit/451b2a4e19ad202f5c5f428b369301ee312e0c3f)

## [0.10.0] 2020-04-09

**All the changes are non-breaking**

- Adding support for custom UI component prop - `Input` to `MessageInput`. It allows shuffling of UI inside MessageInput

- Adding support for following UI component props to `MessageSimple`
  - UrlPreview
  - Giphy
  - FileAttachment
  - FileAttachmentGroup
  - Card
  - CardHeader
  - CardCover
  - CardFooter

- Adding support for following UI component props to `Attachment`
  - UrlPreview
  - Giphy
  - FileAttachment
  - FileAttachmentGroup
  - Card
  - CardHeader
  - CardCover
  - CardFooter

- Adding support for following UI component props to `Card`
  - Header
  - Cover
  - Footer

- Adding following theme keys:
  - `message.card.footer.title` (Text)
  - `message.card.footer.description` (Text)
  - `message.card.footer.link` (Text)
  - `message.card.footer.logo` (Image)
  - `iconSquare.container` (TouchableOpacity or View)

- Fixing typos in docs
- Updating format of message date time to `LT` from `hh:ssA`, to allow i18n
- Fixing pagination logic for ChannelList in case of duplicates

## [0.9.2] 2020-04-04

**NOTE** Please make sure to use `stream-chat@^1.7.0`

- Fixing moderator, owner, admin checks for message actions [80dfb86](https://github.com/GetStream/stream-chat-react-native/commit/80dfb86ff7f07d1eb223be0c766eef991fb438db)

## [0.9.1] 2020-04-02

- Adding support for following props on MessageInput component [c5ada59](https://github.com/GetStream/stream-chat-react-native/commit/c5ada5951a9528eaab7945bf4ed2e74b4c9724f2)
  - onChangeText
  - initialValue

## [0.9.0] 2020-04-02

- Disabling (disabling `TouchableOpacity` wrapper) `SendButton` if message is not valid (empty text and no attachments)
- Syncing this `rc` with latest master (0.8.1)
- Moving external expo dependencies to peerDependencies
- Fixing issue with MessageStatus not showing up on mount [61388c3](https://github.com/GetStream/stream-chat-react-native/commit/61388c3ac4f80cf264bda3fc3a5fed2f7ede9761)

### Prop changes to components (non-breaking)

- MessageSimple

  **new props**
  - `MessageReplies` UI component to override default `2 replies` text/component
  - `MessageHeader` UI component to add some content on top of message content (text, attachments)
  - `ReactionList` UI component to override default ReactionList component
  - `supportedReactions` Array of reactions which should be available or supported in reaction picker. [Example](https://github.com/GetStream/stream-chat-react-native/blob/vishal/docs-improvement/docs/cookbook.md#message-with-custom-reactions)

  **deprecated props**
  - `emojiDate` Please use supportedReactions instead

- MessageAvatar

  **new props**
  - `alignment` ('right' | 'left')

- MessageContent

  **new props**
  - All the new props to MessageSimple are available in MessageContent
  - `alignment` ('right' | 'left')

- ReactionPickerWrapper

  In previous version, you could open reaction picker only after clicking/pressing `ReactionList`, which made it hard to change the
  functionality of `ReactionList` without copy pasting lots of code regarding opening of `ReactionPicker`. And also ReactionPicker
  logic was tightly coupled with MessageContent component (which meant added complexity)
  With ReactionPickerWrapper, we are taking out all the ReactionPicker related logic (setting the position of reaction picker
  at message which was touched) from MessageContent. So you can now add _open reaction picker on press_ functionality
  on any component that you wish. You just need to wrap your component with `ReactionPickerWrapper` component.

  You can also adjust the relative position at which ReactionPicker opens up or shows up by altering `offset`
  prop on ReactionPickerWrapper.

  Default value is:

  ```
  {
      top: 40,
      left: 30,
      right: 10,
  }
  ```

  NOTE: This component was present in repository in previous versions as well, but it was super buggy.

  **TL;DR** Enables you to build custom ReactionList, on touch of which, ReactionPicker will open up

  Please check this example from cookbook for details - https://github.com/GetStream/stream-chat-react-native/blob/vishal/docs-improvement/docs/cookbook.md#message-bubble-with-reactions-at-bottom-of-message

- Channel
  - Update the component, when `channel` prop changes.

## [0.9.0-rc.3] 2020-04-02

- Fixing issue with MessageStatus not showing up on mount [61388c3](https://github.com/GetStream/stream-chat-react-native/commit/61388c3ac4f80cf264bda3fc3a5fed2f7ede9761)

## [0.9.0-rc.2] 2020-04-02

- Moving external expo dependencies to peerDependencies

## [0.9.0-rc.1] 2020-04-02

- Disabling (disabling `TouchableOpacity` wrapper) `SendButton` if message is not valid (empty text and no attachments)
- Syncing this `rc` with latest master (0.8.1)

## [0.8.1] 2020-04-01

- Disabling interactions with MessageList and MessageInput if channel is frozen. [2c4e1a2](https://github.com/GetStream/stream-chat-react-native/commit/2c4e1a2713825b861717e002da483c182e80213c)
- Adding missing `style` to all our component in typescript [a2ac0b4](https://github.com/GetStream/stream-chat-react-native/commit/a2ac0b44882913db065e8099bd03a7b286255d47)

## [0.9.0-rc.0] 2020-03-31

### Non-breaking changes

- MessageSimple

  **new props**
  - `MessageReplies` UI component to override default `2 replies` text/component
  - `MessageHeader` UI component to add some content on top of message content (text, attachments)
  - `ReactionList` UI component to override default ReactionList component
  - `supportedReactions` Array of reactions which should be available or supported in reaction picker. [Example](https://github.com/GetStream/stream-chat-react-native/blob/vishal/docs-improvement/docs/cookbook.md#message-with-custom-reactions)

  **deprecated props**
  - `emojiDate` Please use supportedReactions instead

- MessageAvatar

  **new props**
  - `alignment` ('right' | 'left')

- MessageContent

  **new props**
  - All the new props to MessageSimple are available in MessageContent
  - `alignment` ('right' | 'left')

- ReactionPickerWrapper

  In previous version, you could open reaction picker only after clicking/pressing `ReactionList`, which made it hard to change the
  functionality of `ReactionList` without copy pasting lots of code regarding opening of `ReactionPicker`. And also ReactionPicker
  logic was tightly coupled with MessageContent component (which meant added complexity)
  With ReactionPickerWrapper, we are taking out all the ReactionPicker related logic (setting the position of reaction picker
  at message which was touched) from MessageContent. So you can now add _open reaction picker on press_ functionality
  on any component that you wish. You just need to wrap your component with `ReactionPickerWrapper` component.

  You can also adjust the relative position at which ReactionPicker opens up or shows up by altering `offset`
  prop on ReactionPickerWrapper.

  Default value is:

  ```
  {
      top: 40,
      left: 30,
      right: 10,
  }
  ```

  NOTE: This component was present in repository in previous versions as well, but it was super buggy.

  **TL;DR** Enables you to build custom ReactionList, on touch of which, ReactionPicker will open up

  Please check this example from cookbook for details - https://github.com/GetStream/stream-chat-react-native/blob/vishal/docs-improvement/docs/cookbook.md#message-bubble-with-reactions-at-bottom-of-message

- Channel
  - Update the component, when `channel` prop changes.

## [0.8.0] 2020-03-30

- Replacing momentjs with dayjs
  - [8294baf](https://github.com/GetStream/stream-chat-react-native/commit/8294bafcdfcb6078cd8f3a18690da70aa5b93539)
  - [a81e69e](https://github.com/GetStream/stream-chat-react-native/commit/a81e69ef18d0ad8c2257a52ca3c14fb168fdc577)
  - [0a119bd](https://github.com/GetStream/stream-chat-react-native/commit/0a119bde5b9105448aa1fadc605e778099fa02ce)
- Changes to `Streami18n` constructor options:
  - **Breaking change:** replacing `momentLocaleConfigForLanguage` with `dayjsLocaleConfigForLanguage`
  - deprecating `Moment`. Instead use `DateTimeParser`
- Updating `stream-chat` to `1.6.0` [b62fa95](https://github.com/GetStream/stream-chat-react-native/commit/b62fa9542bc82192a4ffc7a9e9bf61b52155c932)
- Avoid showing empty cover if image url is empty [ddbbadb](https://github.com/GetStream/stream-chat-react-native/commit/ddbbadba8f125cca6196495ceaf5d9442afb4fdb)
- Subscribing ChannelList to `user.updated` event [7ea6110](https://github.com/GetStream/stream-chat-react-native/commit/7ea6110c0238319833033e39356b7b2055164ea2)
- Fixing channel.updated and channel.deleted event handler to not break if channel is not in list [1404860](https://github.com/GetStream/stream-chat-react-native/commit/140486018f8eecf17d2bea27bdc65f26360aa016)

## [0.7.2] 2020-03-20

- Extending style support for `TypingIndicator` component, [5874b73](https://github.com/GetStream/stream-chat-react-native/commit/5874b7368890fd1de5247b521381f3e076201fec)
- Added styling support for editing box of `MessageInput`. [2968684](https://github.com/GetStream/stream-chat-react-native/commit/2968684d459bbeeb16bf836c0de731eda5807aaf)
- Adding prop `doMarkReadRequest` to Channel component, to override markRead api call. [1afda94](https://github.com/GetStream/stream-chat-react-native/commit/1afda948360eb80a4af763111b5bb4de86744f25)
- Adding boolean prop `hideReactionCount` and `hideReactionOwners` in `MessageSimple` component. [3814266](https://github.com/GetStream/stream-chat-react-native/commit/38142667fb3290b4c81495a5a92fbfda7856bfe4)
- `MessageInput` and `MessageList` component as prop in `Thread` component. [db97289](https://github.com/GetStream/stream-chat-react-native/commit/db97289f7f79c055816cfdc6377b590076e178ee)
- Disabling keyboard listeners when app goes to background [8a372e6](https://github.com/GetStream/stream-chat-react-native/commit/8a372e62f56cdd9389d73dfc4ab5ba8d5077a37e)
- Dismiss keyboard when opening action sheet. [bb12a55](https://github.com/GetStream/stream-chat-react-native/commit/bb12a55c9125c6168289f642f10d0340ea3b3abe)
- Disable escaping in translator function. [a5118dc](https://github.com/GetStream/stream-chat-react-native/commit/a5118dc9606878242de3a2c9015a88fc6ccd7021)
- Allow moderator to edit/delete message. [44165f6](https://github.com/GetStream/stream-chat-react-native/commit/44165f677d5883ab53c908a615bbd914ccb9401b)

## [0.7.1] 2020-03-18

- Adding support for custom moment object in Streami18n class [7557c70](https://github.com/GetStream/stream-chat-react-native/commit/7557c70687181d40db3f6f0dda7ddf86c063abd5)

## [0.7.0] 2020-03-17

- Introducing internationalization (i18n) support for the sdk https://github.com/GetStream/stream-chat-react-native/blob/main/package/src/components/docs/Streami18n.md

## [0.6.6] 2020-02-20

- Adding following props to KeyboardCompatibleView component [6650109](https://github.com/GetStream/stream-chat-react-native/commit/6650109669cdd13c3b2a5bc59cc235d7a2796b3e)
  - keyboardDismissAnimationDuration
  - keyboardOpenAnimationDuration
  - enabled

- Adding following props to Channel component [6650109](https://github.com/GetStream/stream-chat-react-native/commit/6650109669cdd13c3b2a5bc59cc235d7a2796b3e)
  - KeyboardCompatibleView
  - disableKeyboardCompatibleView

- Fixing title of send button [0990cb5](https://github.com/GetStream/stream-chat-react-native/commit/0990cb55982d7233d617950c5d6a679f9c13f133)

- Fixing channel preview avatar for one-on-one conversation [790b0b9](https://github.com/GetStream/stream-chat-react-native/commit/790b0b91b6cbb9d4d16bfa15b5b3fa42015381bc)

- Fixing types for context providers - [dc40c8a](https://github.com/GetStream/stream-chat-react-native/commit/dc40c8a92d0f9bc8244d5c211afdbf3064521a68)

## [0.6.5] 2020-02-04

- Adding a simple check to see if lastReceivedId has changed, before updating the state - to avoid infinite loop [3da5e4a](https://github.com/GetStream/stream-chat-react-native/commit/3da5e4a2a8fb6db0f86a031102e0d5b6cd5197cc)

## [0.6.4] 2020-02-04

- Fixing image index for Image viewer ([d16e86c](https://github.com/GetStream/stream-chat-react-native/commit/d16e86c555e2fb0d65a882fa7434b24a22e50d70))

  Issue - if attachment gallery, when you click/touch on 1st photo, it opens image viewer at 1st photo. But if you touch 2nd photo, it still opens image viewer at first photo.

## [0.6.3] 2020-01-29

- Adding support for prop `formatLatestMessageDate` in `ChannelPreviewMessenger` component ([9a8d9a3](https://github.com/GetStream/stream-chat-react-native/commit/9a8d9a3ca57fbc9474e24d60928fe92d377cb728))
- Adding support for prop `latestMessageLength` in `ChannelPreviewMessenger` component ([ef5b887](https://github.com/GetStream/stream-chat-react-native/commit/ef5b887b075d0a7dba60772dbffa95303a96193f))
- Adding types for `SendButton` to typescript file ([ad5c728](https://github.com/GetStream/stream-chat-react-native/commit/ad5c728bdea1929d0d6d39802efdf94a41eb4b0d))
- Fixing date issue in `MessageSystem` component. ([35c18e3](https://github.com/GetStream/stream-chat-react-native/commit/35c18e3da0503f152d8caec9011d9d2132529661))
- Adding prop for AttachButton to MessageInput ([600b1d2](https://github.com/GetStream/stream-chat-react-native/commit/600b1d28d87e837de7f1249880bb436065277e0f))
- Adding prop `formatDate` to `MessageSimple` component ([c3cfdf6](https://github.com/GetStream/stream-chat-react-native/commit/c3cfdf67b7887f7bb171f21daf1ed980da21f44b))
- Adding style and text customization to LoadingIndicator ([232241c](https://github.com/GetStream/stream-chat-react-native/commit/232241c1b84a7cf9f6729039e8e1a404e092818e))

## [0.6.2] 2020-01-20

- Added support for following props to `Channel` component:
  1. doSendMessageRequest [c75be29](https://github.com/GetStream/stream-chat-react-native/commit/c75be290cbe4a44e84b10652615e3c21215353e6)
  2. doUpdateMessageRequest [7227c19](https://github.com/GetStream/stream-chat-react-native/commit/7227c1992148f8bf4cfd2871a09a8aa4acf889bb)

## [0.6.1] 2020-01-14

- When you change the filters prop on the ChannelList component this now we will refresh the channels with the new query

## [0.6.0] 2020-01-07

- Exporting all the missing components and utils
  - AutoCompleteInput
  - Card
  - CommandsItem
  - DateSeparator
  - EmptyStateIndicator
  - EventIndicator
  - FileAttachmentGroup
  - FileUploadPreview
  - Gallery
  - IconSquare
  - ImageUploadPreview
  - KeyboardCompatibleView
  - LoadingErrorIndicator
  - LoadingIndicator
  - MentionsItem
  - Message
  - MessageNotification
  - MessageSystem
  - ReactionList
  - Spinner
  - SuggestionsProvider
  - UploadProgressIndicator
- Refining prop-types and typescript types for components.
- Fixed issue about app crash when document picker is cancelled - [#110](https://github.com/GetStream/stream-chat-react-native/issues/110)
- Adding `onPress` and `onLongPress` props on `MessageSimple` component
  - Fixes issue [#108](https://github.com/GetStream/stream-chat-react-native/issues/108)
  - commit [9e3064d](https://github.com/GetStream/stream-chat-react-native/commit/8ffde0010a6e8a4a61c47063570350849fd995f4)
- Fixing theme paths for MessageNotification component.

#### Breaking Change

- Replacing theme path `messageList.messageNotificationText` with `messageList.messageNotification.text` ([#3593dfb](https://github.com/GetStream/stream-chat-react-native/commit/9ad366562996edaef09b66bbee4eb657a99fb89e#diff-bff2172a77e0b6357dc54230974c9a61))
- Replacing theme path `messageList.messageNotification` with `messageList.messageNotification.container` ([#3593dfb](https://github.com/GetStream/stream-chat-react-native/commit/9ad366562996edaef09b66bbee4eb657a99fb89e#diff-bff2172a77e0b6357dc54230974c9a61))

## [0.5.1] 2019-12-23

#### stream-chat-expo (Expo package)

- Adding support for following props
  - `additionalParentMessageProps`
  - `additionalMessageListProps`
  - `additionalMessageInputProps`
- Adding missing types for prop `additionalFlatListProps` in MessageList and ChannelList

#### stream-chat-react-native (Native package)

- Adding support for following props
  - `additionalParentMessageProps`
  - `additionalMessageListProps`
  - `additionalMessageInputProps`
- Adding missing types for prop `additionalFlatListProps` in MessageList and ChannelList

## [0.5.0] 2019-12-23

#### stream-chat-expo (Expo package)

- Changes to add compatibility for Expo 36. Adding [netinfo](https://github.com/react-native-community/react-native-netinfo) as peer dependency - https://github.com/GetStream/stream-chat-react-native/issues/97
- Disabling the long press on image viewer (in Attachment) - https://github.com/GetStream/stream-chat-react-native/issues/100 to avoid freezing of UI.
- Fixing broken threads issue
- Support for `additionalFlatListProps` prop in `MessageList` and `ChannelList` component
- Changing prop-type for component type props to `elementType` instead of `func`

#### stream-chat-react-native (Native package)

- Disabling the long press on image viewer (in Attachment) - https://github.com/GetStream/stream-chat-react-native/issues/100 to avoid freezing of UI.
- Fixing broken threads issue
- Support for `additionalFlatListProps` prop in `MessageList` and `ChannelList` component
- Changing prop-type for component type props to `elementType` instead of `func`

## [0.4.0] 2019-12-16

- Adding support for customizing markdown styles - https://github.com/GetStream/stream-chat-react-native/pull/99/files#diff-ede54911d9164ea37e65e92f2e18cb91R56
- Removing `text` property theme with `textContainer`.

## [0.3.12] 2019-12-03

- Adding support for `onChannelTruncated` prop to ChannelList
- Updating channel from channel list once `channel.truncated` event is received
- Fixed image picker for native package and examples

## [0.3.11] 2019-12-02

- Adding support for `onChannelDeleted` prop to ChannelList
- Removing channel from channel list once `channel.deleted` event is received

## [0.3.10] 2019-11-28

- Adding strict string type check for channel name
- Updated example apps
- Updated readme doc

## [0.3.9] 2019-11-20

- Showing TypingIndicatorContainer only when necessary

## [0.3.8] 2019-11-06

- Adding logs to Chat, ChannelList and Channel component
- Optimizing MessageList and ChannelList component - https://github.com/GetStream/stream-chat-react-native/pull/84

## [0.3.7] 2019-11-04

- Adding support for `AttachmentFileIcon` prop.

## [0.3.6] 2019-11-04

- Adding support for `actionSheetStyles` prop, so as to add more customization for styles of action sheet.

## [0.3.5] 2019-10-28

- Fixing some styles for action sheet in MessageSimple component.

## [0.3.4] 2019-10-03

- Avoiding query channel api call when there are no more messages to render
- Making markRead api call only if unread count is > 0

## [0.3.3] 2019-10-02

- Making empty value of `typing` object - immutable
- Adding support for `SendButton` UI component prop

## [0.3.2] 2019-10-01

- Fixing bug in themed HOC

## [0.3.1] 2019-09-30

- Adding typescript declaration file for expo and native package

## [0.3.0] 2019-09-30

- Adding typescript declaration file
- Adding style customization support for action sheet

## [0.2.6] 2019-09-23

- Fixing expo package for NetInfo changes

## [0.2.5] 2019-09-23

- Fixing deprecated warnings coming from NetInfo library
- Adding onMessageTouch and dismissKeyboardOnMessageTouch prop for MessageList component
- Fixing style issue (background color) of MessageText component, introduced in 0.2.4

## [0.2.4] 2019-09-13

- Fixing bug in theme logic
- Adding ability to customize more the MessageSimple component

## [0.2.3] 2019-09-09

- Fixing pagination issue when oldest message is not received yet

## [0.2.2] 2019-09-06

- Updated example two to react native 0.60
- Fixing UX for image/file picker - closing keyboard when you open file/image picker action sheet

## [0.2.1] 2019-09-02

- Making sdk compatible with Expo 33 and 34

## [0.2.0] 2019-08-26

- Making sdk compatible with react native 0.60

## [0.1.19] 2019-08-26

- Updating ChannelPreviewMessenger component to show other member's name as channel title if channel has no explicate name in channel.data

## [0.1.18] 2019-08-12

- Fixing keyboard compatible view for android. Status bar height was not taken into account while calculating the height of channel after opening keyboard.

## [0.1.17] 2019-08-08

- Fixing prop to override Attachment UI component

## [0.1.16] 2019-08-07

- Attachment for URL preview were broken. Fixed.

## [0.1.15] 2019-07-18

- Adding prop function `onChannelUpdated` as callback for event `channel.updated`
- Bug fix - Channel list component doesn't update when custom data on channel is updated.
