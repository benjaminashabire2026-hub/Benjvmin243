package tech.benjvmin243.ecocausal

import android.content.ContentValues
import android.graphics.Bitmap
import android.os.Bundle
import android.provider.MediaStore
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { EcoCausalScreen() }
    }
}

@Composable
private fun EcoCausalScreen() {
    var apiBase by remember { mutableStateOf("http://10.0.2.2:8000") }
    var token by remember { mutableStateOf("") }
    var question by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("ECOCAUSAL AI is ready to connect to your backend.") }
    var busy by remember { mutableStateOf(false) }
    var photo by remember { mutableStateOf<Bitmap?>(null) }
    val context = androidx.compose.ui.platform.LocalContext.current
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicturePreview()) {
        photo = it
        if (it != null) answer = "Image captured. Enter a question, then select Analyse image."
    }
    val client = remember { OkHttpClient.Builder().callTimeout(150, TimeUnit.SECONDS).build() }

    fun headers(builder: Request.Builder): Request.Builder {
        if (token.isNotBlank()) builder.header("Authorization", "Bearer $token")
        return builder
    }
    fun runChat(withImage: Boolean) {
        if (question.isBlank() || busy) return
        busy = true
        answer = "Processing..."
        val base = apiBase.trim().trimEnd('/')
        val authToken = token
        val prompt = question
        val bitmap = if (withImage) photo else null
        Thread {
            try {
                val request: Request
                if (bitmap != null) {
                    val bytes = ByteArrayOutputStream().use { out -> bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out); out.toByteArray() }
                    val body = MultipartBody.Builder().setType(MultipartBody.FORM)
                        .addFormDataPart("question", prompt)
                        .addFormDataPart("image", "capture.jpg", bytes.toRequestBody("image/jpeg".toMediaType()))
                        .build()
                    request = headers(Request.Builder().url("$base/v1/vision/analyze").post(body)).build()
                } else {
                    val json = JSONObject().put("message", prompt).put("domain", "general").put("allow_cloud_fallback", false)
                    request = headers(Request.Builder().url("$base/v1/chat").post(json.toString().toRequestBody("application/json".toMediaType()))).build()
                }
                client.newCall(request).execute().use { response ->
                    val text = response.body?.string().orEmpty()
                    if (!response.isSuccessful) throw IllegalStateException("HTTP ${response.code}: $text")
                    val obj = JSONObject(text)
                    val result = obj.optString("answer", text)
                    (context as? ComponentActivity)?.runOnUiThread { answer = result; busy = false }
                }
            } catch (e: Exception) {
                (context as? ComponentActivity)?.runOnUiThread { answer = "Connection error: ${e.message}"; busy = false }
            }
        }.start()
    }

    MaterialTheme {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("ECOCAUSAL AI", style = MaterialTheme.typography.headlineMedium)
            Text("BENJVMIN243 TECH • Scientific intelligence")
            OutlinedTextField(apiBase, { apiBase = it }, label = { Text("Backend URL") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(token, { token = it }, label = { Text("Private API token") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(question, { question = it }, label = { Text("Ask a scientific question") }, modifier = Modifier.fillMaxWidth(), minLines = 3)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { camera.launch(null) }) { Text("Open camera") }
                Button(onClick = { runChat(false) }, enabled = !busy) { Text("Ask AI") }
            }
            Button(onClick = { runChat(true) }, enabled = !busy && photo != null, modifier = Modifier.fillMaxWidth()) { Text("Analyse captured image") }
            if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
            Text("Response", style = MaterialTheme.typography.titleMedium)
            Text(answer)
            Text("Image analysis requires a configured local vision model. Do not send confidential images to an untrusted network.", style = MaterialTheme.typography.bodySmall)
        }
    }
}
