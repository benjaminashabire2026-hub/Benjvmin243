package tech.benjvmin243.ecocausal

import android.graphics.Bitmap
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { EcoCausalScreen() }
    }
}

@Composable
private fun EcoCausalScreen() {
    var apiBase by remember { mutableStateOf("https://ecocausal-ai-intelligence-api.vercel.app") }
    var token by remember { mutableStateOf("") }
    var question by remember { mutableStateOf("") }
    var exposure by remember { mutableStateOf("") }
    var outcome by remember { mutableStateOf("") }
    var confounders by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("Connect to your ECOCAUSAL backend to begin.") }
    var backendStatus by remember { mutableStateOf("Not connected — test your backend connection.") }
    var busy by remember { mutableStateOf(false) }
    var photo by remember { mutableStateOf<Bitmap?>(null) }
    var authFullName by remember { mutableStateOf("") }
    var authEmail by remember { mutableStateOf("") }
    var authPassword by remember { mutableStateOf("") }
    var authPhone by remember { mutableStateOf("+256") }
    var authCode by remember { mutableStateOf("") }
    var authStatus by remember { mutableStateOf("Not signed in") }
    var authBusy by remember { mutableStateOf(false) }
    val context = androidx.compose.ui.platform.LocalContext.current
    val supabase = remember { SupabaseAuth(context) }

    fun runAuth(action: () -> String) {
        if (authBusy) return
        authBusy = true
        Thread {
            try {
                val result = action()
                (context as? ComponentActivity)?.runOnUiThread {
                    authStatus = result
                    authBusy = false
                }
            } catch (e: Exception) {
                (context as? ComponentActivity)?.runOnUiThread {
                    authStatus = "Authentication error: ${e.message}"
                    authBusy = false
                }
            }
        }.start()
    }

    LaunchedEffect(Unit) {
        val uri = (context as? ComponentActivity)?.intent?.data
        if (uri?.scheme == "ecocausal" && uri.host == "auth") {
            runAuth { supabase.handleCallback(uri) }
        }
    }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicturePreview()) {
        photo = it
        if (it != null) answer = "Photo captured. Add a question and select Analyse image."
    }
    val client = remember { OkHttpClient.Builder().callTimeout(150, TimeUnit.SECONDS).build() }

    fun requestHeaders(builder: Request.Builder): Request.Builder {
        if (token.isNotBlank()) builder.header("Authorization", "Bearer ${token.trim()}")
        return builder
    }

    fun execute(request: Request) {
        if (busy) return
        busy = true
        answer = "Working..."
        Thread {
            try {
                client.newCall(request).execute().use { response ->
                    val raw = response.body?.string().orEmpty()
                    if (!response.isSuccessful) throw IllegalStateException("HTTP ${response.code}: $raw")
                    val json = JSONObject(raw)
                    val result = when {
                        json.has("answer") -> json.optString("answer")
                        json.has("analysis") -> {
                            val sources = json.optJSONArray("sources")
                            buildString {
                                append(json.optString("analysis"))
                                if (sources != null) {
                                    append("\n\nSources to inspect:\n")
                                    for (i in 0 until sources.length()) {
                                        val item = sources.optJSONObject(i) ?: continue
                                        append("[${i + 1}] ${item.optString("title")} (${item.optString("year")})\n")
                                        append("${item.optString("source_url")}\n")
                                    }
                                }
                            }
                        }
                        json.has("results") -> {
                            val list = json.optJSONArray("results") ?: JSONArray()
                            buildString {
                                append("Literature results: ${json.optInt("count")}\n\n")
                                for (i in 0 until list.length()) {
                                    val item = list.optJSONObject(i) ?: continue
                                    append("${i + 1}. ${item.optString("title")} (${item.optString("year")})\n")
                                    append("${item.optString("authors")}\n")
                                    append("${item.optString("journal")}\n")
                                    append("${item.optString("source_url")}\n")
                                    append("${item.optString("abstract").take(650)}\n\n")
                                }
                            }
                        }
                        else -> raw
                    }
                    (context as? ComponentActivity)?.runOnUiThread { answer = result; busy = false }
                }
            } catch (e: Exception) {
                (context as? ComponentActivity)?.runOnUiThread { answer = "Request failed: ${e.message}"; busy = false }
            }
        }.start()
    }

    fun checkBackend() {
        if (busy) return
        val base = apiBase.trim().trimEnd('/')
        if (!base.startsWith("http://") && !base.startsWith("https://")) {
            backendStatus = "Enter a valid backend URL beginning with http:// or https://."
            return
        }
        busy = true
        backendStatus = "Checking backend health and AI provider configuration…"
        Thread {
            try {
                val healthRequest = Request.Builder().url("$base/health").get().build()
                val healthText = client.newCall(healthRequest).execute().use { response ->
                    val raw = response.body?.string().orEmpty()
                    if (!response.isSuccessful) throw IllegalStateException("Health check HTTP ${response.code}: $raw")
                    raw
                }
                var providerText = "Backend reachable. Enter your private API token to check AI provider readiness."
                if (token.isNotBlank()) {
                    val providerRequest = requestHeaders(Request.Builder().url("$base/v1/providers")).get().build()
                    providerText = client.newCall(providerRequest).execute().use { response ->
                        val raw = response.body?.string().orEmpty()
                        if (!response.isSuccessful) throw IllegalStateException("Provider check HTTP ${response.code}: $raw")
                        val json = JSONObject(raw)
                        "Backend online • Strategy: ${json.optString("strategy")} • Local AI configured: ${json.optBoolean("local_configured")} • Cloud configured: ${json.optBoolean("cloud_configured")} • Vision configured: ${json.optBoolean("vision_model_configured")}"
                    }
                }
                (context as? ComponentActivity)?.runOnUiThread {
                    backendStatus = providerText
                    answer = "Connection test passed. ${healthText.take(250)}"
                    busy = false
                }
            } catch (e: Exception) {
                (context as? ComponentActivity)?.runOnUiThread {
                    backendStatus = "Connection failed: ${e.message}"
                    busy = false
                }
            }
        }.start()
    }
    fun askAi() {
        if (question.isBlank()) { answer = "Enter a question first."; return }
        val json = JSONObject().put("message", question).put("domain", "environmental science").put("allow_cloud_fallback", false)
        execute(requestHeaders(Request.Builder().url("${apiBase.trim().trimEnd('/')}/v1/chat")
            .post(json.toString().toRequestBody("application/json".toMediaType()))).build())
    }

    fun analysePhoto() {
        val bitmap = photo
        if (bitmap == null) { answer = "Capture a photo first."; return }
        if (question.isBlank()) { answer = "Enter what you want the image analysed for."; return }
        val bytes = ByteArrayOutputStream().use { out ->
            bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out)
            out.toByteArray()
        }
        val body = MultipartBody.Builder().setType(MultipartBody.FORM)
            .addFormDataPart("question", question)
            .addFormDataPart("image", "capture.jpg", bytes.toRequestBody("image/jpeg".toMediaType()))
            .build()
        execute(requestHeaders(Request.Builder().url("${apiBase.trim().trimEnd('/')}/v1/vision/analyze").post(body)).build())
    }

    fun searchResearch() {
        if (question.isBlank()) { answer = "Enter a literature search query."; return }
        val encoded = URLEncoder.encode(question, "UTF-8")
        execute(requestHeaders(Request.Builder().url("${apiBase.trim().trimEnd('/')}/v1/research?q=$encoded&limit=8")).get().build())
    }

    fun synthesizeResearch() {
        if (question.isBlank()) { answer = "Enter a research question."; return }
        val json = JSONObject().put("query", question).put("limit", 6).put("domain", "environmental science")
        execute(requestHeaders(Request.Builder().url("${apiBase.trim().trimEnd('/')}/v1/research/synthesize")
            .post(json.toString().toRequestBody("application/json".toMediaType()))).build())
    }
    fun causalAssessment() {
        if (question.isBlank() || exposure.isBlank() || outcome.isBlank()) {
            answer = "Enter the research question, exposure and outcome."
            return
        }
        val confounderList = confounders.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        val json = JSONObject().put("research_question", question)
            .put("exposure", exposure).put("outcome", outcome)
            .put("candidate_confounders", JSONArray(confounderList))
            .put("domain", "environmental science")
        execute(requestHeaders(Request.Builder().url("${apiBase.trim().trimEnd('/')}/v1/causal-analysis")
            .post(json.toString().toRequestBody("application/json".toMediaType()))).build())
    }

    val forest = Color(0xFF123B32)
    val leaf = Color(0xFF2C8065)
    val canvas = Color(0xFFF3F7F4)
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = forest,
            onPrimary = Color.White,
            secondary = leaf,
            onSecondary = Color.White,
            tertiary = Color(0xFFE5A83B),
            background = canvas,
            surface = Color.White,
            onSurface = Color(0xFF172923)
        )
    ) {
        Surface(modifier = Modifier.fillMaxSize(), color = canvas) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = forest)
            ) {
                Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(
                        Modifier.fillMaxWidth().height(5.dp).background(
                            Brush.horizontalGradient(
                                listOf(Color(0xFFE85D75), Color(0xFFF2B84B), Color(0xFF66B879), Color(0xFF4F9ED8), Color(0xFF9671C8))
                            ),
                            RoundedCornerShape(50)
                        )
                    )
                    Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Image(
                            painter = painterResource(id = R.drawable.ecocausal_logo),
                            contentDescription = "ECOCAUSAL AI leaf and molecular network logo",
                            modifier = Modifier.size(64.dp)
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text("ECOCAUSAL AI", style = MaterialTheme.typography.headlineMedium, color = Color.White)
                            Text("SCIENTIFIC INTELLIGENCE", style = MaterialTheme.typography.labelLarge, color = Color(0xFFBDE8D2))
                        }
                    }
                    Text("Plants • Biochemistry • Environment", style = MaterialTheme.typography.bodyMedium, color = Color.White)
                    Text("A BENJVMIN243 TECH innovation", style = MaterialTheme.typography.labelMedium, color = Color(0xFFE3F2E9))
                }
            }
            BetaUpdatePanel()
            Text("ACCOUNT ACCESS", style = MaterialTheme.typography.titleLarge)
            Text(authStatus, style = MaterialTheme.typography.bodySmall)
            OutlinedTextField(authEmail, { authEmail = it }, label = { Text("Email address") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            OutlinedTextField(authPassword, { authPassword = it }, label = { Text("Password") }, modifier = Modifier.fillMaxWidth(), singleLine = true, visualTransformation = PasswordVisualTransformation())
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = {
                    if (authEmail.isBlank() || authPassword.length < 8) authStatus = "Enter a valid email and a password of at least 8 characters."
                    else runAuth { supabase.signUp(authEmail.trim(), authPassword) }
                }, enabled = !authBusy) { Text("Create account") }
                OutlinedButton(onClick = {
                    if (authEmail.isBlank() || authPassword.isBlank()) authStatus = "Enter email and password."
                    else runAuth { supabase.signIn(authEmail.trim(), authPassword) }
                }, enabled = !authBusy) { Text("Sign in") }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { runAuth { supabase.launchOAuth("google"); "Opening Google sign-in…" } }, enabled = !authBusy) { Text("Google") }
                OutlinedButton(onClick = { runAuth { supabase.launchOAuth("github"); "Opening GitHub sign-in…" } }, enabled = !authBusy) { Text("GitHub") }
            }
            OutlinedTextField(authPhone, { authPhone = it }, label = { Text("WhatsApp number (international format, e.g. +2567...)") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = {
                    if (!authPhone.matches(Regex("^\\+[1-9][0-9]{7,14}$"))) authStatus = "Use international E.164 format, e.g. +2567XXXXXXXX."
                    else runAuth { supabase.requestWhatsAppOtp(authPhone.trim()) }
                }, enabled = !authBusy) { Text("Send WhatsApp code") }
                OutlinedTextField(authCode, { authCode = it }, label = { Text("OTP") }, modifier = Modifier.weight(1f), singleLine = true)
            }
            OutlinedButton(onClick = {
                if (authCode.isBlank()) authStatus = "Enter the verification code."
                else runAuth { supabase.verifyWhatsAppOtp(authPhone.trim(), authCode.trim()) }
            }, enabled = !authBusy, modifier = Modifier.fillMaxWidth()) { Text("Verify WhatsApp code") }
            OutlinedButton(onClick = { runAuth { supabase.signOut(); "Signed out." } }, enabled = !authBusy && supabase.accessToken != null, modifier = Modifier.fillMaxWidth()) { Text("Sign out") }
            HorizontalDivider()
            OutlinedTextField(apiBase, { apiBase = it }, label = { Text("Backend URL") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            OutlinedTextField(token, { token = it }, label = { Text("Private API token") }, modifier = Modifier.fillMaxWidth(), singleLine = true, visualTransformation = PasswordVisualTransformation())
            Text("On a physical phone, use your laptop's Wi-Fi IPv4 address (for example, http://192.168.1.20:8000), not 10.0.2.2.", style = MaterialTheme.typography.bodySmall)
            OutlinedButton(onClick = { checkBackend() }, enabled = !busy, modifier = Modifier.fillMaxWidth()) { Text("Test backend connection") }
            Text(backendStatus, style = MaterialTheme.typography.bodySmall)
            HorizontalDivider()
            Text("Scientific assistant", style = MaterialTheme.typography.titleLarge)
            OutlinedTextField(question, { question = it }, label = { Text("Question or research topic") }, modifier = Modifier.fillMaxWidth(), minLines = 3)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { askAi() }, enabled = !busy) { Text("Ask AI") }
                OutlinedButton(onClick = { camera.launch(null) }, enabled = !busy) { Text("Camera") }
            }
            Button(onClick = { analysePhoto() }, enabled = !busy && photo != null, modifier = Modifier.fillMaxWidth()) { Text("Analyse captured image") }
            Button(onClick = { searchResearch() }, enabled = !busy, modifier = Modifier.fillMaxWidth()) { Text("Browse scientific literature") }
            OutlinedButton(onClick = { synthesizeResearch() }, enabled = !busy, modifier = Modifier.fillMaxWidth()) { Text("Synthesize retrieved evidence") }
            HorizontalDivider()
            Text("Causal analysis", style = MaterialTheme.typography.titleLarge)
            OutlinedTextField(exposure, { exposure = it }, label = { Text("Exposure / possible cause") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(outcome, { outcome = it }, label = { Text("Outcome") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(confounders, { confounders = it }, label = { Text("Possible confounders (comma-separated)") }, modifier = Modifier.fillMaxWidth())
            Button(onClick = { causalAssessment() }, enabled = !busy, modifier = Modifier.fillMaxWidth()) { Text("Assess causal model") }
            if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
            HorizontalDivider()
            Text("ECOCAUSAL response", style = MaterialTheme.typography.titleMedium)
            Text(answer)
            Text("Vision requires a locally installed vision model. Literature search sends the query to Europe PMC. Do not use an untrusted network for private research data.", style = MaterialTheme.typography.bodySmall)
        }
        }
    }
}
