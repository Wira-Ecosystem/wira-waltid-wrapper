# wira-waltid-wrapper

An [Expo module](https://docs.expo.dev/modules/overview/) that wraps [walt.id](https://walt.id) libraries to enable Self-Sovereign Identity (SSI) operations on mobile devices — key generation, DID management, OID4VC credential issuance, and OID4VP credential presentation.

> **Note:** This package is not yet published to npm. See [Installation](#installation) for how to use it today.

---

## Features

- Generate cryptographic keys (ECDSA/JWK)
- Create and manage Decentralized Identifiers (DIDs)
- Claim Verifiable Credentials via **OID4VC** (OpenID for Verifiable Credential Issuance)
- Present Verifiable Credentials via **OID4VP** (OpenID for Verifiable Presentations)

## Platform Support

| Platform | Minimum Version |
|----------|----------------|
| Android  | API 30 (Android 11) |
| iOS      | 16.4 |

---

## Installation

Since the package is not yet published to npm, install it directly from the GitHub repository:

```bash
# Using npm
npm install github:Wira-Ecosystem/wira-waltid-wrapper

# Using yarn
yarn add github:Wira-Ecosystem/wira-waltid-wrapper
```

Or clone it locally and reference it from your project:

```bash
git clone https://github.com/Wira-Ecosystem/wira-waltid-wrapper.git
```

Then in your app's `package.json`:

```json
{
  "dependencies": {
    "wira-waltid-wrapper": "file:../wira-waltid-wrapper"
  }
}
```

If using local autolinking (as in the example app), add this to your `package.json`:

```json
{
  "expo": {
    "autolinking": {
      "nativeModulesDir": "../wira-waltid-wrapper"
    }
  }
}
```

After installing, rebuild the native app:

```bash
# Android
expo run:android

# iOS
expo run:ios
```

---

## Quickstart

The following example shows the full SSI flow: generating a key, creating a DID, claiming a Verifiable Credential, and presenting it to a verifier.

```tsx
import WiraWaltidWrapper from 'wira-waltid-wrapper';
import { useEffect, useState } from 'react';
import { Button, Text, TextInput, View, Alert } from 'react-native';

export default function App() {
  const [key, setKey] = useState<string | null>(null);
  const [did, setDid] = useState<string | null>(null);
  const [credential, setCredential] = useState<string | null>(null);

  // Initialize the DID service once on mount
  useEffect(() => {
    WiraWaltidWrapper.initDidService();
  }, []);

  // 1. Generate a key
  const generateKey = async () => {
    const jwk = await WiraWaltidWrapper.generateKey();
    setKey(jwk);
  };

  // 2. Derive a DID from the key
  const generateDid = async () => {
    if (!key) return;
    const didDocument = await WiraWaltidWrapper.generateDidFromKey(key);
    setDid(didDocument);
  };

  // 3. Claim a Verifiable Credential (OID4VC)
  const claimCredential = async (offerUrl: string) => {
    if (!key || !did) return;
    const vc = await WiraWaltidWrapper.claimVc(offerUrl, key, did);
    setCredential(vc);
  };

  // 4. Present the credential to a verifier (OID4VP)
  const presentCredential = async (vpRequestUrl: string) => {
    if (!key || !did || !credential) return;
    const holderDid = JSON.parse(did).id; // extract DID string from DID Document
    const result = await WiraWaltidWrapper.presentCredential(
      vpRequestUrl,
      holderDid,
      key,
      credential
    );
    console.log('Presentation result:', result);
  };

  return (
    <View>
      <Button title="1. Generate Key" onPress={generateKey} />
      <Button title="2. Generate DID" onPress={generateDid} />
      <Button title="3. Claim VC" onPress={() => claimCredential('openid-credential-offer://...')} />
      <Button title="4. Present VC" onPress={() => presentCredential('openid4vp://...')} />
    </View>
  );
}
```

---

## API Reference

### `initDidService(): Promise<void>`

Initializes the DID service. Call this once when your app starts (e.g., inside a `useEffect`).

```ts
await WiraWaltidWrapper.initDidService();
```

---

### `generateKey(): Promise<string>`

Generates an ECDSA key pair and returns it as a JSON Web Key (JWK) string.

```ts
const jwk: string = await WiraWaltidWrapper.generateKey();
// e.g. '{"kty":"EC","crv":"P-256","x":"...","y":"...","d":"..."}'
```

---

### `generateDidFromKey(jwkKey: string): Promise<string>`

Derives a DID Document from the provided JWK key.

| Parameter | Type   | Description              |
|-----------|--------|--------------------------|
| `jwkKey`  | string | JWK key from `generateKey()` |

Returns a JSON string containing the DID Document.

```ts
const didDocument: string = await WiraWaltidWrapper.generateDidFromKey(jwk);
// e.g. '{"id":"did:key:z...","verificationMethod":[...],...}'
```

---

### `claimVc(offerUrl, jwkKey, didDocument): Promise<string>`

Claims a Verifiable Credential from an issuer using the OID4VC protocol.

| Parameter     | Type   | Description                              |
|---------------|--------|------------------------------------------|
| `offerUrl`    | string | Credential offer URL (`openid-credential-offer://...`) |
| `jwkKey`      | string | Holder's JWK key                         |
| `didDocument` | string | Holder's DID Document JSON string        |

Returns a JSON string representing the issued credential(s).

```ts
const credential: string = await WiraWaltidWrapper.claimVc(offerUrl, jwk, didDocument);
```

---

### `presentCredential(openid4vpUrl, holderDid, holderKeyJwk, credentialsJsonList): Promise<string>`

Presents a Verifiable Credential to a verifier using the OID4VP protocol.

| Parameter              | Type   | Description                                         |
|------------------------|--------|-----------------------------------------------------|
| `openid4vpUrl`         | string | Verifier's presentation request URL (`openid4vp://...`) |
| `holderDid`            | string | Holder's DID string (e.g. `did:key:z...`)           |
| `holderKeyJwk`         | string | Holder's JWK key                                    |
| `credentialsJsonList`  | string | JSON string of the credential(s) to present         |

Returns a JSON string with the presentation response.

```ts
const holderDid = JSON.parse(didDocument).id;
const result: string = await WiraWaltidWrapper.presentCredential(
  vpRequestUrl,
  holderDid,
  jwk,
  credential
);
```

---

## Running the Example App

```bash
git clone https://github.com/Wira-Ecosystem/wira-waltid-wrapper.git
cd wira-waltid-wrapper/example

npm install

# Run on Android
npm run android

# Run on iOS
npm run ios
```

The example app demonstrates the complete flow: key generation, DID creation, OID4VC credential issuance, and OID4VP presentation.

---

## Development

```bash
# Build the TypeScript sources
npm run build

# Lint
npm run lint

# Run tests
npm test

# Open the example in Android Studio
npm run open:android

# Open the example in Xcode
npm run open:ios
```

---

## Dependencies

This module is backed by the [walt.id multiplatform libraries](https://github.com/walt-id/waltid-identity):

| Library | Version |
|---------|---------|
| `waltid-crypto` | 0.20.4 |
| `waltid-did` | 0.20.4 |
| `waltid-core-wallet` | 0.20.4 |
| `waltid-openid4vc` | 0.20.4 |
| `waltid-digital-credentials` | 0.20.4 |

---

## License

See [LICENSE](./LICENSE).
