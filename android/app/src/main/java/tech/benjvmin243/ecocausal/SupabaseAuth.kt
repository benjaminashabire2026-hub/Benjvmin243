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
class SupabaseAuth(private val context: Context) {
 companion object {
  const val PROJECT_URL="https://hwslyepdwhtgqdbvkzbo.supabase.co"
  const val PUBLISHABLE_KEY="sb_publishable_cYWtdW9Fpvwxar7xqD3QPA_5t7kLksy"
  const val REDIRECT_URI="ecocausal://auth/callback"
 }
 private val client=OkHttpClient.Builder().callTimeout(45,TimeUnit.SECONDS).build()
 private val store=SupabaseSecureStore(context)
 @Volatile var accessToken:String?=store.get("access_token")
  private set
 @Volatile var refreshToken:String?=store.get("refresh_token")
  private set
 @Volatile private var expiresAt:Long=store.get("expires_at")?.toLongOrNull()?:0L
 private fun request(path:String,body:JSONObject,bearer:String?=null):JSONObject{
  val b=Request.Builder().url("$PROJECT_URL/auth/v1/$path").header("apikey",PUBLISHABLE_KEY).header("Accept","application/json")
   .post(body.toString().toRequestBody("application/json".toMediaType()))
  if(!bearer.isNullOrBlank())b.header("Authorization","Bearer $bearer")
  client.newCall(b.build()).execute().use{r->val raw=r.body?.string().orEmpty();val j=try{JSONObject(raw)}catch(_:Exception){JSONObject()}
   if(!r.isSuccessful)throw IllegalStateException(j.optString("msg",j.optString("message",j.optString("error_description",j.optString("error","Authentication failed (HTTP "+r.code+")")))))
   return j}
 }
 @Synchronized private fun acceptSession(j:JSONObject):String{
  val a=j.optString("access_token").takeIf{it.isNotBlank()}?:throw IllegalStateException("Supabase did not return an access token.")
  val r=j.optString("refresh_token").takeIf{it.isNotBlank()}?:refreshToken?:throw IllegalStateException("Supabase did not return a refresh token.")
  accessToken=a;refreshToken=r;expiresAt=j.optLong("expires_at",System.currentTimeMillis()/1000L+j.optLong("expires_in",3600L))
  store.put("access_token",a);store.put("refresh_token",r);store.put("expires_at",expiresAt.toString())
  return j.optJSONObject("user")?.optString("email")?.takeIf{it.isNotBlank()}?:"Authenticated"
 }
 @Synchronized fun restoreSession():String{
  if(refreshToken.isNullOrBlank())return "Not signed in"
  if(!accessToken.isNullOrBlank()&&expiresAt>System.currentTimeMillis()/1000L+90L)return "Secure session restored."
  return try{"Session restored for "+acceptSession(request("token?grant_type=refresh_token",JSONObject().put("refresh_token",refreshToken)))+"."}
   catch(e:Exception){clearLocal();"Saved session expired. Please sign in again."}
 }
 @Synchronized private fun clearLocal(){accessToken=null;refreshToken=null;expiresAt=0L;store.remove("access_token");store.remove("refresh_token");store.remove("expires_at")}
 fun signUp(fullName:String,email:String,password:String):String{
  val j=request("signup?redirect_to="+URLEncoder.encode(REDIRECT_URI,"UTF-8"),JSONObject().put("email",email.trim()).put("password",password).put("data",JSONObject().put("full_name",fullName.trim())))
  return if(j.has("access_token"))acceptSession(j) else "Registration submitted. Check your email to verify your account."
 }
 fun signIn(email:String,password:String):String=acceptSession(request("token?grant_type=password",JSONObject().put("email",email.trim()).put("password",password)))
 fun launchOAuth(provider:String){
  require(provider=="google")
  val random=ByteArray(32).also{SecureRandom().nextBytes(it)}
  val verifier=Base64.encodeToString(random,Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
  val digest=MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII))
  val challenge=Base64.encodeToString(digest,Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
  store.put("pkce_verifier",verifier)
  val url=Uri.parse("$PROJECT_URL/auth/v1/authorize").buildUpon().appendQueryParameter("provider",provider)
   .appendQueryParameter("redirect_to",REDIRECT_URI).appendQueryParameter("code_challenge",challenge)
   .appendQueryParameter("code_challenge_method","s256").build()
  context.startActivity(Intent(Intent.ACTION_VIEW,url))
 }
 fun handleCallback(uri:Uri):String{
  val error=uri.getQueryParameter("error_description")?:uri.getQueryParameter("error")
  if(error!=null)throw IllegalStateException(error)
  val hash=uri.getQueryParameter("token_hash")
  if(hash!=null)return "Email verified. Signed in as "+acceptSession(request("verify",JSONObject().put("token_hash",hash).put("type",uri.getQueryParameter("type")?:"signup")))+"."
  val code=uri.getQueryParameter("code")?:throw IllegalStateException("No authorization code was returned. Please retry sign-in.")
  val verifier=store.get("pkce_verifier")?:throw IllegalStateException("Sign-in verifier missing. Please retry OAuth sign-in.")
  val j=request("token?grant_type=pkce",JSONObject().put("auth_code",code).put("code_verifier",verifier))
  store.remove("pkce_verifier")
  return "Signed in as "+acceptSession(j)+"."
 }
 @Synchronized fun signOut(){val token=accessToken;try{if(!token.isNullOrBlank())request("logout",JSONObject(),token)}finally{clearLocal();store.remove("pkce_verifier")}}
}