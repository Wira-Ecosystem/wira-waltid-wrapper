package expo.modules.waltidexpo.keys

import id.walt.crypto.keys.jwk.JWKKey

object KeyManager {
    suspend fun importKey(jwkKey: String): JWKKey {
        val keyResult = JWKKey.importJWK(jwkKey)
        if (keyResult.isFailure) {
            throw Exception("Invalid key")
        }
        return keyResult.getOrThrow()
    }
}