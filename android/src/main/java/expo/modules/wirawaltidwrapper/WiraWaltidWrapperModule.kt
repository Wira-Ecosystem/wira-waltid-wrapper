package expo.modules.wirawaltidwrapper

import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.ui.ExpoUIView
import expo.modules.kotlin.records.recordFromMap
import expo.modules.ui.ModifierRegistry
import expo.modules.waltidexpo.walletcore.WalletCore
import id.walt.credentials.formats.DigitalCredential
import id.walt.crypto.keys.KeyType
import id.walt.crypto.keys.jwk.JWKKey
import id.walt.did.dids.DidService
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonObject
import java.security.Security
import org.bouncycastle.jce.provider.BouncyCastleProvider

class WiraWaltidWrapperModule : Module() {
  private val json = Json

  override fun definition() = ModuleDefinition {
    Name("WiraWaltidWrapper")

    Events("onChange")

    Constant("PI") {
      Math.PI
    }

    Function("hello") {
      "Hello world! 👋"
    }

    AsyncFunction("setValueAsync") { value: String ->
      sendEvent("onChange", mapOf(
        "value" to value
      ))
    }

    View(WiraWaltidWrapperView::class) {
      // Defines an event that the view can send to JavaScript.
      Events("onTap")
    }

    Class(WiraWaltidWrapperModuleSharedObject::class) {
      Constructor {
        val instance = WiraWaltidWrapperModuleSharedObject(appContext)
        return@Constructor instance
      }

      Property("count")
        .get { ref: WiraWaltidWrapperModuleSharedObject ->
          ref.count
        }
        .set { ref: WiraWaltidWrapperModuleSharedObject, count: Int ->
          ref.count = count
        }
    }

    ExpoUIView<WiraWaltidWrapperComposeViewProps>("WiraWaltidWrapperComposeView") {
      Content { props ->
        WiraWaltidWrapperComposeViewContent(props)
      }
    }

    OnCreate {
      // Register BouncyCastle
      Security.removeProvider("BC")
      Security.insertProviderAt(BouncyCastleProvider(), 1)

      ModifierRegistry.register("wiraWaltidWrapperComposeModifier") { params, _, _, _ ->
        recordFromMap<WiraWaltidWrapperComposeModifierParams>(params).toModifier()
      }
    }

    // Key services
    AsyncFunction("generateKey") Coroutine { ->
      val key = JWKKey.generate(KeyType.Ed25519)
      return@Coroutine key.exportJWK()
    }

    // DID service
    AsyncFunction("initDidService") Coroutine { ->
      DidService.minimalInit()
    }

    AsyncFunction("generateDidFromKey") Coroutine { jwkKey: String ->
      val keyResult = JWKKey.importJWK(jwkKey)
      if (keyResult.isFailure) {
        throw Exception("Invalid key")
      }

      val didDocument = DidService.registerByKey(
        method = "key",
        key = keyResult.getOrThrow()
      )

      return@Coroutine json.encodeToString(didDocument.didDocument.toJsonObject())
    }

    // OID4VCI
    AsyncFunction("claimVc") Coroutine { offerUrl: String, jwkKey: String, didDocument: String ->
      val jwtCredentials = WalletCore.claimVc(offerUrl, jwkKey, didDocument)
      val parsedCredentials = WalletCore.parseCredentials(jwtCredentials)

      val jsonParsedCredentials = parsedCredentials.map {
        json.encodeToJsonElement(DigitalCredential.serializer(), it)
      }

      return@Coroutine json.encodeToString(jsonParsedCredentials)
    }

    // OID4VP
    AsyncFunction("presentCredential") Coroutine { openid4vpUrl: String, holderDid: String, holderKeyJwk: String, credentialsJsonList: String ->
      val result =
        WalletCore.presentCredential(openid4vpUrl, holderDid, holderKeyJwk, credentialsJsonList)
      return@Coroutine json.encodeToString(result)
    }
  }
}
