package com.eiraeren.sportist

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

/** Telefonun donanım adım sayacını periyodik okuyup saat saat kaydeder. */
object AdimSayar {
    const val EYLEM = "com.eiraeren.sportist.ADIM_OKU"
    private const val ARALIK = 15 * 60_000L

    fun prefs(c: Context): SharedPreferences = c.getSharedPreferences("adim_tel", Context.MODE_PRIVATE)
    fun etkin(c: Context) = prefs(c).getBoolean("acik", false)
    fun sensorVar(c: Context) = (c.getSystemService(Context.SENSOR_SERVICE) as SensorManager).getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null

    fun baslat(c: Context) { prefs(c).edit().putBoolean("acik", true).apply(); oku(c) }
    fun durdur(c: Context) {
        prefs(c).edit().putBoolean("acik", false).apply()
        (c.getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(pi(c))
    }

    private fun pi(c: Context) = PendingIntent.getBroadcast(c, 7, Intent(c, AdimAlici::class.java).setAction(EYLEM),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    fun planla(c: Context, gecikme: Long = ARALIK) {
        val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + gecikme, pi(c))
    }

    /** Sensörü kısa süre dinleyip mevcut toplamı alır. */
    fun oku(c: Context, bitince: (() -> Unit)? = null) {
        val sm = c.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val s = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER)
        if (s == null || !etkin(c)) { bitince?.invoke(); return }
        var bitti = false
        val h = Handler(Looper.getMainLooper())
        val l = object : SensorEventListener {
            override fun onSensorChanged(e: SensorEvent) {
                if (bitti) return
                bitti = true
                kaydet(c, e.values[0].toDouble())
                try { SportistWidget.guncelle(c) } catch (x: Exception) {}
                sm.unregisterListener(this)
                planla(c); bitince?.invoke()
            }
            override fun onAccuracyChanged(sensor: Sensor?, a: Int) {}
        }
        try { sm.registerListener(l, s, SensorManager.SENSOR_DELAY_NORMAL, h) } catch (e: Exception) { bitti = true; planla(c); bitince?.invoke(); return }
        h.postDelayed({ if (!bitti) { bitti = true; sm.unregisterListener(l); planla(c); bitince?.invoke() } }, 8000)
    }

    @Synchronized
    fun kaydet(c: Context, toplam: Double) {
        val p = prefs(c)
        val now = System.currentTimeMillis()
        val sonV = p.getFloat("v", -1f).toDouble()
        val sonT = p.getLong("t", 0)
        if (sonV >= 0 && sonT > 0 && now > sonT) {
            var delta = toplam - sonV
            if (delta < 0) delta = toplam   // telefon yeniden başlamış
            if (delta > 0 && delta < 60000) {
                val veri = try { JSONObject(p.getString("veri", "{}")!!) } catch (e: Exception) { JSONObject() }
                Dagit.ekle(veri, Instant.ofEpochMilli(sonT), Instant.ofEpochMilli(now), delta)
                Dagit.kirp(veri, 21)
                p.edit().putString("veri", veri.toString()).apply()
            }
        }
        p.edit().putFloat("v", toplam.toFloat()).putLong("t", now).apply()
    }
}

/** Bir aralıktaki adımları saatlere orantılı dağıtır: {"2026-12-13":{"8":120,...}} */
object Dagit {
    fun ekle(veri: JSONObject, bas0: Instant, bit: Instant, adim: Double) {
        val zone = ZoneId.systemDefault()
        // 3 saatten uzun boşlukta adımları son saate yaz (telefon uyurken adım olmaz)
        val bas = if (java.time.Duration.between(bas0, bit).toHours() >= 3) bit.minusSeconds(3600) else bas0
        val tum = maxOf(1L, java.time.Duration.between(bas, bit).seconds).toDouble()
        var cur = bas
        while (cur.isBefore(bit)) {
            val z = cur.atZone(zone)
            val saatSonu = z.truncatedTo(ChronoUnit.HOURS).plusHours(1).toInstant()
            val son = if (saatSonu.isBefore(bit)) saatSonu else bit
            val pay = adim * java.time.Duration.between(cur, son).seconds / tum
            val gun = z.toLocalDate().toString()
            val g = veri.optJSONObject(gun) ?: JSONObject().also { veri.put(gun, it) }
            val k = z.hour.toString()
            g.put(k, g.optDouble(k, 0.0) + pay)
            cur = son
        }
    }
    fun kirp(veri: JSONObject, gun: Int) {
        val sinir = LocalDate.now().minusDays(gun.toLong()).toString()
        val sil = mutableListOf<String>()
        veri.keys().forEach { if (it < sinir) sil.add(it) }
        sil.forEach { veri.remove(it) }
    }
}

class AdimAlici : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (!AdimSayar.etkin(c)) return
        if (Intent.ACTION_BOOT_COMPLETED == i.action) { AdimSayar.planla(c, 60_000); return }
        val pr = goAsync()
        AdimSayar.oku(c) { pr.finish() }
    }
}
