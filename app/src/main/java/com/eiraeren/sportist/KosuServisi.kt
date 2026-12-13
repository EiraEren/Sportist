package com.eiraeren.sportist

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import org.json.JSONArray
import org.json.JSONObject

/** GPS'li koşunun canlı durumu (servis ve arayüz paylaşır). */
object Kosu {
    @Volatile var aktif = false
    @Volatile var duraklat = false
    var tur = "kosu"
    var baslangic = 0L
    var duraklamaBas = 0L
    var toplamDuraklama = 0L
    var mesafe = 0.0
    var segment = 0
    var yeniSegment = false
    val noktalar = ArrayList<DoubleArray>()     // lat, lon, zaman(ms), irtifa, doğruluk, segment
    val kmZaman = ArrayList<Long>()             // her km'ye ulaşılan süre (ms)

    fun sifirla() {
        aktif = false; duraklat = false; baslangic = 0; duraklamaBas = 0; toplamDuraklama = 0
        mesafe = 0.0; segment = 0; yeniSegment = false
        synchronized(noktalar) { noktalar.clear() }; kmZaman.clear()
    }

    fun sure(): Long {
        if (baslangic == 0L) return 0
        val simdi = if (duraklat) duraklamaBas else System.currentTimeMillis()
        return simdi - baslangic - toplamDuraklama
    }

    fun json(den: Int): String {
        val o = JSONObject()
        o.put("aktif", aktif); o.put("duraklat", duraklat); o.put("tur", tur)
        o.put("sure", sure()); o.put("mesafe", mesafe); o.put("baslangic", baslangic)
        val km = JSONArray(); kmZaman.forEach { km.put(it) }; o.put("km", km)
        val a = JSONArray()
        synchronized(noktalar) {
            o.put("n", noktalar.size)
            for (i in maxOf(0, den) until noktalar.size) {
                val p = noktalar[i]
                a.put(JSONArray().put(p[0]).put(p[1]).put(p[2].toLong()).put(Math.round(p[3])).put(p[5].toInt()))
            }
        }
        o.put("noktalar", a)
        return o.toString()
    }
}

class KosuServisi : Service(), LocationListener {
    companion object {
        const val BASLA = "BASLA"; const val DURAKLAT = "DURAKLAT"; const val BITIR = "BITIR"
        const val KANAL = "kosu"; const val NO = 42
    }
    private val h = Handler(Looper.getMainLooper())
    private var lm: LocationManager? = null
    private val tick = object : Runnable { override fun run() { bildir(); if (Kosu.aktif) h.postDelayed(this, 5000) } }

    override fun onBind(i: Intent?): IBinder? = null

    @SuppressLint("MissingPermission")
    override fun onStartCommand(i: Intent?, f: Int, id: Int): Int {
        when (i?.action) {
            BASLA -> {
                if (!Kosu.aktif) {
                    Kosu.sifirla(); Kosu.aktif = true; Kosu.baslangic = System.currentTimeMillis()
                    Kosu.tur = i.getStringExtra("tur") ?: "kosu"
                }
                onPlan()
                try {
                    lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
                    lm?.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000L, 2f, this, Looper.getMainLooper())
                } catch (e: Exception) {}
                h.removeCallbacks(tick); h.post(tick)
                Ses.soyle(this, if (en()) "Run started" else "Koşu başladı")
            }
            DURAKLAT -> {
                if (!Kosu.duraklat) { Kosu.duraklat = true; Kosu.duraklamaBas = System.currentTimeMillis(); Ses.soyle(this, if (en()) "Paused" else "Duraklatıldı") }
                else { Kosu.toplamDuraklama += System.currentTimeMillis() - Kosu.duraklamaBas; Kosu.duraklat = false; Kosu.yeniSegment = true; Kosu.segment++; Ses.soyle(this, if (en()) "Resumed" else "Devam") }
                bildir()
            }
            BITIR -> {
                if (Kosu.duraklat) { Kosu.toplamDuraklama += System.currentTimeMillis() - Kosu.duraklamaBas; Kosu.duraklat = false }
                Kosu.aktif = false
                try { lm?.removeUpdates(this) } catch (e: Exception) {}
                h.removeCallbacks(tick)
                stopForeground(STOP_FOREGROUND_REMOVE); stopSelf()
            }
        }
        return START_STICKY
    }

    private fun en() = Ses.dil(this) == "en"

    private fun onPlan() {
        val n = bildirim()
        if (Build.VERSION.SDK_INT >= 29) startForeground(NO, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION) else startForeground(NO, n)
    }

    private fun bildirim(): Notification {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.createNotificationChannel(NotificationChannel(KANAL, if (en()) "Run tracking" else "Koşu takibi", NotificationManager.IMPORTANCE_LOW))
        val ac = PendingIntent.getActivity(this, 2, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val s = Kosu.sure() / 1000
        val km = String.format(java.util.Locale.US, "%.2f", Kosu.mesafe / 1000).let { if (en()) it else it.replace('.', ',') }
        val baslik = if (Kosu.duraklat) (if (en()) "Run paused" else "Koşu duraklatıldı") else (if (en()) "Run in progress" else "Koşu sürüyor")
        return Notification.Builder(this, KANAL)
            .setSmallIcon(R.drawable.ic_bildirim).setColor(0xFFD97757.toInt())
            .setContentTitle(baslik)
            .setContentText("$km km · " + String.format("%02d:%02d:%02d", s / 3600, s / 60 % 60, s % 60))
            .setOngoing(true).setOnlyAlertOnce(true).setContentIntent(ac).build()
    }

    private fun bildir() {
        if (!Kosu.aktif) return
        (getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).notify(NO, bildirim())
    }

    override fun onLocationChanged(l: Location) {
        if (!Kosu.aktif || Kosu.duraklat) return
        if (l.hasAccuracy() && l.accuracy > 35f) return
        val simdi = System.currentTimeMillis()
        synchronized(Kosu.noktalar) {
            val son = Kosu.noktalar.lastOrNull()
            if (son != null && !Kosu.yeniSegment) {
                val r = FloatArray(1)
                Location.distanceBetween(son[0], son[1], l.latitude, l.longitude, r)
                val d = r[0].toDouble()
                if (d < 2.0) return
                val dt = (simdi - son[2]) / 1000.0
                if (dt > 0 && d / dt > 12.0 && Kosu.tur != "bisiklet") return   // GPS sıçraması
                Kosu.mesafe += d
            }
            Kosu.yeniSegment = false
            Kosu.noktalar.add(doubleArrayOf(l.latitude, l.longitude, simdi.toDouble(), l.altitude, l.accuracy.toDouble(), Kosu.segment.toDouble()))
        }
        val km = (Kosu.mesafe / 1000).toInt()
        if (km > Kosu.kmZaman.size) {
            val t = Kosu.sure()
            val onceki = Kosu.kmZaman.lastOrNull() ?: 0L
            Kosu.kmZaman.add(t)
            anons(km, t, t - onceki)
        }
    }

    private fun anons(km: Int, toplam: Long, tur: Long) {
        val ts = toplam / 1000; val ps = tur / 1000
        val m = if (en()) "$km kilometer${if (km > 1) "s" else ""}. Time ${ts / 60} minutes ${ts % 60} seconds. Last kilometer pace ${ps / 60} minutes ${ps % 60} seconds."
        else "$km kilometre. Süre ${ts / 60} dakika ${ts % 60} saniye. Son kilometre temposu ${ps / 60} dakika ${ps % 60} saniye."
        Ses.soyle(this, m)
    }

    @Deprecated("") override fun onStatusChanged(p: String?, s: Int, e: android.os.Bundle?) {}
    override fun onProviderEnabled(p: String) {}
    override fun onProviderDisabled(p: String) {}

    override fun onDestroy() { try { lm?.removeUpdates(this) } catch (e: Exception) {}; h.removeCallbacks(tick); super.onDestroy() }
}
