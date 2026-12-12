package com.eiraeren.sportist

import android.content.Context
import androidx.health.services.client.HealthServices
import androidx.health.services.client.data.DataType
import androidx.health.services.client.data.PassiveListenerConfig
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.temporal.ChronoUnit

object SaatDepo {
    fun prefs(c: Context) = c.getSharedPreferences("saat_adim", Context.MODE_PRIVATE)

    fun kaydol(c: Context) {
        val cfg = PassiveListenerConfig.builder().setDataTypes(setOf(DataType.STEPS)).build()
        HealthServices.getClient(c).passiveMonitoringClient.setPassiveListenerServiceAsync(AdimServisi::class.java, cfg)
        prefs(c).edit().putBoolean("kayitli", true).apply()
    }

    @Synchronized
    fun ekle(c: Context, bas0: Instant, bit: Instant, adim: Double) {
        if (adim <= 0) return
        val p = prefs(c)
        val veri = try { JSONObject(p.getString("veri", "{}")!!) } catch (e: Exception) { JSONObject() }
        val zone = ZoneId.systemDefault()
        val bas = if (!bas0.isBefore(bit)) bit.minusSeconds(60) else bas0
        val tum = maxOf(1L, java.time.Duration.between(bas, bit).seconds).toDouble()
        var cur = bas
        while (cur.isBefore(bit)) {
            val z = cur.atZone(zone)
            val saatSonu = z.truncatedTo(ChronoUnit.HOURS).plusHours(1).toInstant()
            val son = if (saatSonu.isBefore(bit)) saatSonu else bit
            val pay = adim * java.time.Duration.between(cur, son).seconds / tum
            val gun = z.toLocalDate().toString()
            val g = veri.optJSONObject(gun) ?: JSONObject().also { veri.put(gun, it) }
            g.put(z.hour.toString(), g.optDouble(z.hour.toString(), 0.0) + pay)
            cur = son
        }
        val sinir = LocalDate.now().minusDays(14).toString()
        val sil = mutableListOf<String>(); veri.keys().forEach { if (it < sinir) sil.add(it) }; sil.forEach { veri.remove(it) }
        p.edit().putString("veri", veri.toString()).apply()
    }

    fun bugun(c: Context): Long {
        val g = try { JSONObject(prefs(c).getString("veri", "{}")!!).optJSONObject(LocalDate.now().toString()) } catch (e: Exception) { null } ?: return 0
        var t = 0.0; g.keys().forEach { t += g.optDouble(it, 0.0) }; return Math.round(t)
    }

    fun gonder(c: Context, zorla: Boolean = false) {
        val p = prefs(c)
        val now = System.currentTimeMillis()
        if (!zorla && now - p.getLong("gonderim", 0) < 10 * 60_000L) return
        p.edit().putLong("gonderim", now).apply()
        val req = PutDataMapRequest.create("/adim").apply {
            dataMap.putString("veri", p.getString("veri", "{}") ?: "{}")
            dataMap.putLong("t", now)
        }.asPutDataRequest().setUrgent()
        Wearable.getDataClient(c).putDataItem(req)
    }
}
