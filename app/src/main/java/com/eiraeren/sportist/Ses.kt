package com.eiraeren.sportist

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale

/** Sesli koç: Türkçe/İngilizce konuşur, müziği kısa süreliğine kısar. */
object Ses {
    private var tts: TextToSpeech? = null
    private var hazir = false
    private val bekleyen = mutableListOf<String>()
    private var am: AudioManager? = null
    private var odak: AudioFocusRequest? = null

    fun dil(c: Context) = c.getSharedPreferences("ayar", Context.MODE_PRIVATE).getString("dil", "tr") ?: "tr"

    @Synchronized
    fun soyle(c: Context, metin: String) {
        val app = c.applicationContext
        if (tts == null) {
            am = app.getSystemService(Context.AUDIO_SERVICE) as AudioManager
            bekleyen.add(metin)
            tts = TextToSpeech(app) { st ->
                hazir = st == TextToSpeech.SUCCESS
                if (hazir) {
                    tts?.setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(id: String?) {}
                        override fun onDone(id: String?) { birak() }
                        @Deprecated("") override fun onError(id: String?) { birak() }
                    })
                    val l = ArrayList(bekleyen); bekleyen.clear()
                    l.forEach { konus(app, it) }
                }
            }
            return
        }
        if (!hazir) { bekleyen.add(metin); return }
        konus(app, metin)
    }

    private fun konus(c: Context, m: String) {
        tts?.language = if (dil(c) == "en") Locale.US else Locale("tr", "TR")
        if (odak == null) {
            odak = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).build()).build()
        }
        try { am?.requestAudioFocus(odak!!) } catch (e: Exception) {}
        tts?.speak(m, TextToSpeech.QUEUE_ADD, null, "s" + System.nanoTime())
    }

    private fun birak() { try { odak?.let { am?.abandonAudioFocusRequest(it) } } catch (e: Exception) {} }
}
