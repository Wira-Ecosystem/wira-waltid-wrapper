package expo.modules.waltidexpo.walletcore

import expo.modules.waltidexpo.keys.KeyManager
import id.walt.credentials.CredentialParser
import id.walt.credentials.formats.DigitalCredential
import id.walt.did.dids.document.DidDocument
import id.walt.oid4vc.OpenID4VP
import id.walt.oid4vc.data.dif.PresentationDefinition
import id.walt.oid4vc.interfaces.PresentationResult
import id.walt.sdjwt.SDJwt
import id.walt.sdjwt.SDMap
import id.walt.w3c.PresentationBuilder
import id.walt.wallet.CoreWalletOpenId4VCI
import id.walt.wallet.CoreWalletOpenId4VP
import io.ktor.client.call.body
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

object WalletCore {
    suspend fun claimVc(offerUrl: String, jwkKey: String, holderDidDocument: String): List<JsonObject> {
        val key = KeyManager.importKey(jwkKey)
        val jsonDocument = Json.parseToJsonElement(holderDidDocument)
        val didDocument = DidDocument(jsonDocument.jsonObject)

        val did = didDocument["id"]?.jsonPrimitive?.content
            ?: throw Exception("No se encontró el ID en el documento DID")

        val offer = CoreWalletOpenId4VCI.resolveCredentialOffer(offerUrl)
        val responses = CoreWalletOpenId4VCI.fullIssuanceReceivalFlow(
            resolvedOffer = offer,
            key = key,
            did = did,
            clientId = did
        )

        val credentials = responses.map {
            if (!it.isSuccess) {
                throw Exception("Error claiming VC: " + it.error)
            } else {
                it.toJSON()
            }
        }

        return credentials
    }

    suspend fun parseCredentials(jwtVcJsonList: List<JsonObject>): List<DigitalCredential> {
        val credentials = jwtVcJsonList.map {
            if (it.jsonObject["credential"]?.jsonPrimitive?.content == null) {
                throw Exception("No credential in response")
            } else {
                CredentialParser.parseOnly(it.jsonObject["credential"]!!.jsonPrimitive.content)
            }
        }

        return credentials
    }

    suspend fun presentCredential(openid4vpUrl: String, holderDid: String, holderKeyJwk: String, credentialsJsonList: String): JsonObject {
        val holderKey = KeyManager.importKey(holderKeyJwk)
        val credentialsList = Json.parseToJsonElement(credentialsJsonList).jsonArray.map {
            it.jsonObject["signedWithDisclosures"]!!.jsonPrimitive.content
        }

        val httpResponse = CoreWalletOpenId4VP.presentCredential(
            presentationRequestUrl = openid4vpUrl,
            signVpCallback = { authzRequest ->
                // Filter disclosures
                val pd = OpenID4VP.resolvePresentationDefinition(authzRequest)
                val filteredCredentials = credentialsList.map {
                    this.filterSdJwtByPresentationDefinition(it, pd)
                }

                // Select credentials based on the request; build VP JWT
                val vpJwt = PresentationBuilder()
                    .apply {
                        did = holderDid
                        nonce = authzRequest.nonce
                        filteredCredentials.forEach { addCredential(JsonPrimitive(it)) }
                    }
                    .buildAndSign(holderKey)

                // Map VP -> PresentationSubmission for the Presentation Definition
                val submission = CoreWalletOpenId4VP
                    .makePresentationSubmissionForPresentationDefinition(pd, credentialsList)

                PresentationResult(listOf(JsonPrimitive(vpJwt)), submission)
            }
        )

        return buildJsonObject {
            put("status", JsonPrimitive(httpResponse.status.value))
            put("body", JsonPrimitive(httpResponse.body<String>()))
        }
    }

    fun filterSdJwtByPresentationDefinition(credential: String, pd: PresentationDefinition): String {
        if (!SDJwt.isSDJwt(credential)) throw Exception("Invalid SD-JWT")

        val sdJwt = SDJwt.parse(credential)

        // Extract defined path in constrains of presentation
        val requestedPaths = pd.inputDescriptors
            .flatMap { it.constraints?.fields ?: emptyList() }
            .flatMap { it.path }
            .map { it.removePrefix("$.") } // clean prefix
            .toMutableSet()

        // Generate Selective disclosure map
        val sdMap = SDMap.generateSDMap(requestedPaths)

        // Return only the requested fields of VC
        return sdJwt.present(sdMap).toString()
    }
}
