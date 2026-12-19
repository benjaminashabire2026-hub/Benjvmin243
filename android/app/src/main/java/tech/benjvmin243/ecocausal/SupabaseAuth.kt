package tech.benjvmin243.ecocausal

import android.content.Context
import android.content.Intent
import android.net.Uri
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit
import java.security.MessageDigest
import java.security.SecureRandom
import java.net.URLEncoder
import android.util.Base64

/** Supabase Auth REST client. Publishable key is public; never embed service-role keys. */
class SupabaseAuth(private val context: Context) {
    companion object {
        const val PROJECT_URL = "https://hwslyepdwhtgqdbvkzbo.supabase.co"
        const val PUBLISHABLE_KEY = "sb_publishable_cYWtdW9Fpvwxar7xqD3QPA_5t7kLksy"
        const val REDIRECT_URI = "ecocausal://auth/callback"
    }
    private val client = OkHttpClient.Builder().callTimeout(45, TimeUnit.SECONDS).build()
    @Volatile var accessToken: String? = null
        private set
    @Volatile var refreshToken: String? = null
        private set

    private fun request(path: String, body: JSONObject): JSONObject {
        val req = Request.Builder().url("$PROJECT_URL/auth/v1/$path")
            .header("apikey", PUBLISHABLE_KEY).header("Accept", "application/json")
            .post(body.toString().toRequestBody("application/json".toMediaType())).build()
        client.newCall(req).execute().use { response ->
            val raw = response.body?.string().orEmpty()
            val json = try { JSONObject(raw) } catch (_: Exception) { JSONObject() }
            if (!response.isSuccessful) {
                val message = json.optString("msg",
                    json.optString("message", json.optString("error_description",
                        json.optString("error", "Authentication failed (HTTP " + response.code + ")"))))
                throw IllegalStateException(message)
            }
            return json
        }
    }
    private fun acceptSession(json: JSONObject): String {
        accessToken = json.optString("access_token").takeIf { it.isNotBlank() }
        refreshToken = json.optString("refresh_token").takeIf { it.isNotBlank() }
        return json.optJSONObject("user")?.optString("email")?.takeIf { it.isNotBlank() } ?: "Authenticated"
    }
    fun signUp(fullName: String, email: String, password: String): String {
        val metadata = JSONObject().put("full_name", fullName.trim())
        val json = request("signup?redirect_to=" + URLEncoder.encode(REDIRECT_URI, "UTF-8"), JSONObject().put("email", email).put("password", password).put("data", metadata))
        return if (json.has("access_token")) acceptSession(json)
        else "Registration submitted. Check your email to verify your account."
    }
    fun signIn(email: String, password: String): String =
        acceptSession(request("token?grant_type=password", JSONObject().put("email", email).put("password", password)))
    fun requestWhatsAppOtp(phoneE164: String): String {
        request("otp", JSONObject().put("phone", phoneE164).put("channel", "whatsapp"))
        return "WhatsApp verification code requested for $phoneE164."
    }
    fun verifyWhatsAppOtp(phoneE164: String, code: String): String =
        acceptSession(request("verify", JSONObject().put("phone", phoneE164).put("token", code).put("type", "sms")))
    fun launchOAuth(provider: String) {
        require(provider == "google" || provider == "github")
        val random = ByteArray(32).also { SecureRandom().nextBytes(it) }
        val verifier = Base64.encodeToString(random, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        val challengeBytes = MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII))
        val challenge = Base64.encodeToString(challengeBytes, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        context.getSharedPreferences("ecocausal_auth", Context.MODE_PRIVATE)
            .edit().putString("pkce_verifier", verifier).apply()
        val url = Uri.parse("$PROJECT_URL/auth/v1/authorize").buildUpon()
            .appendQueryParameter("provider", provider)
            .appendQueryParameter("redirect_to", REDIRECT_URI)
            .appendQueryParameter("code_challenge", challenge)
            .appendQueryParameter("code_challenge_method", "s256")
            .build()
        context.startActivity(Intent(Intent.ACTION_VIEW, url))
    }
    fun handleCallback(uri: Uri): String {
        val error = uri.getQueryParameter("error_description") ?: uri.getQueryParameter("error")
        if (error != null) throw IllegalStateException(error)
        val tokenHash = uri.getQueryParameter("token_hash")
        if (tokenHash != null) {
            val type = uri.getQueryParameter("type") ?: "signup"
            return acceptSession(request("verify", JSONObject().put("token_hash", tokenHash).put("type", type)))
                .let { "Email verified. Signed in as $it." }
        }
        val code = uri.getQueryParameter("code")
        if (code != null) {
            val prefs = context.getSharedPreferences("ecocausal_auth", Context.MODE_PRIVATE)
            val verifier = prefs.getString("pkce_verifier", null)
                ?: throw IllegalStateException("Sign-in verifier missing. Please retry OAuth sign-in.")
            val session = request("token?grant_type=pkce",
                JSONObject().put("auth_code", code).put("code_verifier", verifier))
            prefs.edit().remove("pkce_verifier").apply()
            return acceptSession(session).let { "Signed in as $it." }
        }
        val values = uri.fragment.orEmpty().split("&").mapNotNull {
            val p = it.split("=", limit = 2)
            if (p.size == 2) p[0] to Uri.decode(p[1]) else null
        }.toMap()
        accessToken = values["access_token"]
        refreshToken = values["refresh_token"]
        if (accessToken == null) throw IllegalStateException("No authorization code or session token returned")
        return "Signed in successfully."
    }
    fun signOut() {
        val token = accessToken ?: return
        val req = Request.Builder().url("$PROJECT_URL/auth/v1/logout")
            .header("apikey", PUBLISHABLE_KEY).header("Authorization", "Bearer $token")
            .post("{}".toRequestBody("application/json".toMediaType())).build()
        client.newCall(req).execute().close()
        accessToken = null
        refreshToken = null
    }
}
