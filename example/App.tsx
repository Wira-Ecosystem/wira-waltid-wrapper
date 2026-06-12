import WiraWaltidWrapper, { WiraWaltidWrapperView, WiraWaltidWrapperSwiftUIView, WiraWaltidWrapperComposeView, wiraWaltidWrapperSwiftUIModifier, wiraWaltidWrapperComposeModifier, useWiraWaltidWrapperModuleSharedObject } from 'wira-waltid-wrapper';
import { useEvent } from 'expo';
import { Host as SwiftUIHost, Text as SwiftUIText } from '@expo/ui/swift-ui';
import { padding, cornerRadius, background } from '@expo/ui/swift-ui/modifiers';
import { VStack } from '@expo/ui/swift-ui';
import { Host as ComposeHost, Text as ComposeText } from '@expo/ui/jetpack-compose';
import { paddingAll, background as composeBackground } from '@expo/ui/jetpack-compose/modifiers';
import { Column } from '@expo/ui/jetpack-compose';
import { useEffect, useState } from 'react';
import { Button, ScrollView, Text, View, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const onChangePayload = useEvent(WiraWaltidWrapper, 'onChange');
  const sharedObject = useWiraWaltidWrapperModuleSharedObject();
  const [sharedObjectCount, setSharedObjectCount] = useState(0);

  const [key, setKey] = useState<string | null>(null);
  const [did, setDid] = useState<string | null>(null);
  const [offerUrl, setOfferUrl] = useState<string>('');
  const [credentialResponse, setCredentialResponse] = useState<string | null>(null);

  const [vpUrl, setVpUrl] = useState<string>('');
  const [presentationResponse, setPresentationResponse] = useState<string | null>(null);

  useEffect(() => {
    // Initialize the DID service when the app starts
    WiraWaltidWrapper.initDidService();
  }, []);

  const generateKey = async () => {
    const newKey = await WiraWaltidWrapper.generateKey();
    setKey(newKey);
  }

  const generateDidFromKey = async () => {
    if (key) {
      const newDid = await WiraWaltidWrapper.generateDidFromKey(key);
      setDid(newDid);
    }
  }

  const claimCredential = async () => {
    if (!offerUrl || !key || !did) {
      Alert.alert('Error', 'Please enter an offer URL and generate a key and DID');
      return;
    }

    try {
      const credentialResponses = await WiraWaltidWrapper.claimVc(offerUrl, key!, did!);
      setCredentialResponse(credentialResponses);
    } catch (error) {
      console.log('Error claiming credential:', error);
    }
  }

  const presentCredential = async () => {
    if (presentationResponse) {
      // Clear the presentation response if it already exists
      setPresentationResponse(null);
      return;
    }

    if (!vpUrl || !did || !key || !credentialResponse) {
      Alert.alert('Error', 'Please enter a VP URL and ensure a credential is claimed');
      return;
    }

    try {
      const holderDid = JSON.parse(did).id; // Extract the DID string from the DID Document
      const presentationResponses = await WiraWaltidWrapper.presentCredential(vpUrl, holderDid, key, credentialResponse);
      setPresentationResponse(presentationResponses);
    } catch (error) {
      setPresentationResponse(`Error presenting credential: ${error}`);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.container}>
        <Text style={styles.header}>WaltID Wallet Module Example</Text>
        <Group name="Generate Key">
          <Text>Key:</Text>
          <JsonValue value={key} emptyMessage="No key generated" />
          <Button
            title="Generate ESCDA key"
            onPress={generateKey}
          />
        </Group>
        <Group name="Generate DID from Key">
          <Text>DID:</Text>
          <JsonValue value={did} emptyMessage="No DID generated" />
          <Button
            title="Generate DID"
            onPress={generateDidFromKey}
          />
        </Group>
        <Group name="OID4VC Issuance">
          <TextInput
            placeholder='Enter Offer URL'
            onChangeText={setOfferUrl}
          />
          <Button
            title="Claim Credential"
            onPress={claimCredential}
          />
          <Text>Credential Response:</Text>
          <JsonValue value={credentialResponse} emptyMessage="No credential claimed" />
        </Group>
        <Group name="OID4VP Presentation">
          <TextInput
            placeholder='Enter VP URL'
            onChangeText={setVpUrl}
          />
          <Button
            title={presentationResponse ? "Clear" : "Present Credential"}
            onPress={presentCredential}
          />
          <Text>Presentation Response:</Text>
          <JsonValue value={presentationResponse} emptyMessage="No presentation made" />
        </Group>
        <Group name="Async functions">
          <Button
            title="Set value"
            onPress={async () => {
              await WiraWaltidWrapper.setValueAsync('Hello from JS!');
            }}
          />
        </Group>
        <Group name="Events">
          <Text>{onChangePayload?.value}</Text>
        </Group>
        <Group name="Views">
          <WiraWaltidWrapperView onTap={() => console.log('Tapped!')} style={styles.view} />
        </Group>
        <Group name="Shared Object">
          <Text>Count: {sharedObjectCount}</Text>
          <Button title="Read count" onPress={() => setSharedObjectCount(sharedObject.count)} />
          <Button
            title="Increment count"
            onPress={() => {
              sharedObject.count += 1;
            }}
          />
        </Group>
        {process.env.EXPO_OS === 'ios' && (
          <Group name="SwiftUI View">
            <SwiftUIHost style={styles.view}>
              <WiraWaltidWrapperSwiftUIView
                title="Hello from WiraWaltidWrapper"
                modifiers={[padding({ all: 16 }), cornerRadius(12), background('#f0f0f0')]}>
                <SwiftUIText>Child content</SwiftUIText>
              </WiraWaltidWrapperSwiftUIView>
            </SwiftUIHost>
          </Group>
        )}
        {process.env.EXPO_OS === 'ios' && (
          <Group name="SwiftUI Modifier">
            <SwiftUIHost style={styles.view}>
              <VStack
                modifiers={[
                  padding({ all: 20 }),
                  wiraWaltidWrapperSwiftUIModifier({ color: '#FF6B35', width: 3, cornerRadius: 8 }),
                ]}>
                <SwiftUIText>Custom modifier example</SwiftUIText>
              </VStack>
            </SwiftUIHost>
          </Group>
        )}
        {process.env.EXPO_OS === 'android' && (
          <Group name="Compose View">
            <ComposeHost style={styles.view}>
              <WiraWaltidWrapperComposeView
                title="Hello from WiraWaltidWrapper"
                modifiers={[paddingAll(16), composeBackground('#f0f0f0')]}>
                <ComposeText>Child content</ComposeText>
              </WiraWaltidWrapperComposeView>
            </ComposeHost>
          </Group>
        )}
        {process.env.EXPO_OS === 'android' && (
          <Group name="Compose Modifier">
            <ComposeHost style={styles.view}>
              <Column
                modifiers={[
                  paddingAll(20),
                  wiraWaltidWrapperComposeModifier({ color: 0xFFFF6B35, width: 3, cornerRadius: 8 }),
                ]}>
                <ComposeText>Custom modifier example</ComposeText>
              </Column>
            </ComposeHost>
          </Group>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function JsonValue(props: { value: string | null; emptyMessage: string }) {
  if (!props.value) {
    return <Text>{props.emptyMessage}</Text>;
  }

  return (
    <ScrollView
      horizontal
      style={styles.jsonScroll}
      contentContainerStyle={styles.jsonScrollContent}
      showsHorizontalScrollIndicator>
      <View>
        <Text style={styles.copyHint}>Long press to copy</Text>
        <Text selectable style={styles.jsonText}>{toPrettyJson(props.value)}</Text>
      </View>
    </ScrollView>
  );
}

function toPrettyJson(value: string): string {
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

function Group(props: { name: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupHeader}>{props.name}</Text>
      {props.children}
    </View>
  );
}

const styles = {
  header: { fontSize: 30, margin: 20 },
  groupHeader: { fontSize: 20, marginBottom: 20 },
  group: { margin: 20, backgroundColor: '#fff', borderRadius: 10, padding: 20 },
  container: { flex: 1, backgroundColor: '#eee' },
  view: { flex: 1, height: 200 },
  jsonText: {
    fontFamily: 'monospace',
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    padding: 12,
  },
  copyHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  jsonScroll: {
    marginTop: 8,
    marginBottom: 12,
  },
  jsonScrollContent: {
    flexGrow: 1,
  }
};
