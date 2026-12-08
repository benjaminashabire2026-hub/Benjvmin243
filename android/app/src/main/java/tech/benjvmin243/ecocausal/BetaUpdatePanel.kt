package tech.benjvmin243.ecocausal

import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import java.util.concurrent.TimeUnit

private const val RELEASES_API = "https://api.github.com/repos/benjaminashabire2026-hub/Benjvmin243/releases?per_page=20"
private const val UPDATE_PREFS = "ecocausal_beta_updates"
private const val DOWNLOAD_ID_KEY = "pending_download_id"

@Composable
fun BetaUpdatePanel() {
    val context = LocalContext.current
    var status by remember { mutableStateOf("Beta channel • check for updates from anywhere") }
    var latestTag by remember { mutableStateOf("") }
    var latestUrl by remember { mutableStateOf("") }
    var latestFileName by remember { mutableStateOf("") }
    var latestCode by remember { mutableLongStateOf(0L) }
    var checking by remember { mutableStateOf(false) }
    var downloading by remember { mutableStateOf(false) }
    val currentCode = remember {
        val info = context.packageManager.getPackageInfo(context.packageName, 0)
        @Suppress("DEPRECATION")
        info.versionCode.toLong()
    }
    val prefs = remember { context.getSharedPreferences(UPDATE_PREFS, Context.MODE_PRIVATE) }
    val client = remember { OkHttpClient.Builder().callTimeout(30, TimeUnit.SECONDS).build() }

    Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("BETA UPDATES")
            Text("Installed build: $currentCode")
            Text(status)
            Row(horizontalArrangement = Arrangement.spacedBy(androidx.compose.ui.unit.dp(8))) {
                OutlinedButton(onClick = {
                    if (checking) return@OutlinedButton
                    checking = true
                    status = "Checking the public beta release channel…"
                    Thread {
                        try {
                            val request = Request.Builder().url(RELEASES_API)
                                .header("Accept", "application/vnd.github+json")
                                .header("User-Agent", "ECOCAUSAL-AI-Android-Beta").build()
                            client.newCall(request).execute().use { response ->
                                if (!response.isSuccessful) error("Release check failed: HTTP ${response.code}")
                                val releases = JSONArray(response.body?.string().orEmpty())
                                var found = false
                                var tag = ""
                                var url = ""
                                var fileName = ""
                                var code = 0L
                                for (i in 0 until releases.length()) {
                                    val release = releases.optJSONObject(i) ?: continue
                                    if (!release.optBoolean("prerelease")) continue
                                    val assets = release.optJSONArray("assets") ?: continue
                                    for (j in 0 until assets.length()) {
                                        val asset = assets.optJSONObject(j) ?: continue
                                        val name = asset.optString("name")
                                        val match = Regex("^ecocausal-ai-(\\d+)\\.apk$").matchEntire(name) ?: continue
                                        tag = release.optString("tag_name")
                                        url = asset.optString("browser_download_url")
                                        fileName = name
                                        code = match.groupValues[1].toLong()
                                        found = true
                                        break
                                    }
                                    if (found) break
                                }
                                android.os.Handler(context.mainLooper).post {
                                    checking = false
                                    if (!found) {
                                        status = "No signed beta release has been published yet. Beta releases activate after signing is configured."
                                    } else {
                                        latestTag = tag
                                        latestUrl = url
                                        latestFileName = fileName
                                        latestCode = code
                                        status = if (code > currentCode) "Update available: $tag" else "You have the latest beta build."
                                    }
                                }
                            }
                        } catch (e: Exception) {
                            android.os.Handler(context.mainLooper).post {
                                checking = false
                                status = "Update check failed: ${e.message}"
                            }
                        }
                    }.start()
                }) { Text("Check for updates") }

                Button(onClick = {
                    if (latestUrl.isBlank() || latestCode <= currentCode || downloading) return@Button
                    downloading = true
                    try {
                        val request = DownloadManager.Request(Uri.parse(latestUrl))
                            .setTitle("ECOCAUSAL AI beta update")
                            .setDescription("Downloading $latestTag")
                            .setMimeType("application/vnd.android.package-archive")
                            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                            .setAllowedOverMetered(true)
                            .setAllowedOverRoaming(false)
                            .setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, latestFileName)
                        val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                        val id = manager.enqueue(request)
                        prefs.edit().putLong(DOWNLOAD_ID_KEY, id).apply()
                        status = "Download started. When Android reports it complete, return here and tap Install downloaded update."
                    } catch (e: Exception) {
                        status = "Download could not start: ${e.message}"
                    } finally {
                        downloading = false
                    }
                }, enabled = latestCode > currentCode && latestUrl.isNotBlank() && !downloading) {
                    Text("Download beta")
                }
            }
            OutlinedButton(onClick = {
                val id = prefs.getLong(DOWNLOAD_ID_KEY, -1L)
                if (id < 0L) {
                    status = "No beta download is recorded yet."
                    return@OutlinedButton
                }
                val manager = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                val cursor = manager.query(DownloadManager.Query().setFilterById(id))
                val successful = cursor?.use {
                    it.moveToFirst() && it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)) == DownloadManager.STATUS_SUCCESSFUL
                } ?: false
                if (!successful) {
                    status = "The download is not complete yet. Check the Android download notification."
                    return@OutlinedButton
                }
                val apkUri = manager.getUriForDownloadedFile(id)
                if (apkUri == null) {
                    status = "Downloaded APK could not be located. Download it again."
                    return@OutlinedButton
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
                    context.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                    status = "Allow ECOCAUSAL AI to install updates, then return and tap Install downloaded update again."
                    return@OutlinedButton
                }
                val install = Intent(Intent.ACTION_VIEW)
                    .setDataAndType(apkUri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(install)
            }, modifier = Modifier.fillMaxWidth()) {
                Text("Install downloaded update")
            }
        }
    }
}
