package com.eiraeren.sportist

import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId

/** Health Connect köprüsü: Samsung Health / Galaxy Watch verilerini okur, JSON olarak arayüze verir. */
class Saglik(private val act: MainActivity) {

    companion object { const val IZIN_ISTEK = 21 }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val pAdim = HealthPermission.getReadPermission(StepsRecord::class)
    private val pNabiz = HealthPermission.getReadPermission(HeartRateRecord::class)
    private val pDinlenik = HealthPermission.getReadPermission(RestingHeartRateRecord::class)
    private val pUyku = HealthPermission.getReadPermission(SleepSessionRecord::class)
    private val pEgzersiz = HealthPermission.getReadPermission(ExerciseSessionRecord::class)
    private val pMesafe = HealthPermission.getReadPermission(DistanceRecord::class)
    private val pKalori = HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class)
    private val pKilo = HealthPermission.getReadPermission(WeightRecord::class)
    val izinler = setOf(pAdim, pNabiz, pDinlenik, pUyku, pEgzersiz, pMesafe, pKalori, pKilo)

    fun durum(): String = when (HealthConnectClient.getSdkStatus(act)) {
        HealthConnectClient.SDK_AVAILABLE -> "var"
        HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "guncelle"
        else -> "yok"
    }

    fun izinIste() {
        val st = durum()
        if (st == "guncelle") { magazaAc(); return }
        if (st != "var") { act.js("window.saglikVerisi&&window.saglikVerisi({hata:'yok'})"); return }
        try {
            val c = PermissionController.createRequestPermissionResultContract()
            act.startActivityForResult(c.createIntent(act, izinler), IZIN_ISTEK)
        } catch (e: Exception) {
            act.js("window.saglikVerisi&&window.saglikVerisi({hata:" + JSONObject.quote(e.message ?: "izin") + "})")
        }
    }

    fun izinSonuc(res: Int, data: Intent?) {
        val verilen = try { PermissionController.createRequestPermissionResultContract().parseResult(res, data) } catch (e: Exception) { emptySet() }
        act.js("window.saglikIzin&&window.saglikIzin(" + verilen.size + ")")
        oku(35)
    }

    fun ayarlariAc() {
        val action = if (Build.VERSION.SDK_INT >= 34) "android.health.connect.action.HEALTH_HOME_SETTINGS" else "androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"
        try { act.startActivity(Intent(action)) } catch (e: Exception) { magazaAc() }
    }

    private fun magazaAc() {
        try {
            act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding")))
        } catch (e: Exception) {
            act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata")))
        }
    }

    fun oku(gun: Int) {
        scope.launch {
            val o = JSONObject()
            try {
                if (durum() != "var") { o.put("hata", "yok"); gonder(o); return@launch }
                val client = HealthConnectClient.getOrCreate(act)
                val izin = client.permissionController.getGrantedPermissions()
                o.put("izinler", izin.size)
                if (izin.isEmpty()) { o.put("hata", "izin"); gonder(o); return@launch }

                val zone = ZoneId.systemDefault()
                val bugun = LocalDate.now()
                val bas = bugun.minusDays((gun - 1).toLong()).atStartOfDay()
                val son = bugun.plusDays(1).atStartOfDay()
                val basI = bas.atZone(zone).toInstant()
                val sonI = son.atZone(zone).toInstant()
                val gunler = JSONObject()
                fun g(d: LocalDate): JSONObject {
                    val k = d.toString()
                    if (!gunler.has(k)) gunler.put(k, JSONObject())
                    return gunler.getJSONObject(k)
                }

                // Günlük toplamlar
                val m = mutableSetOf<AggregateMetric<*>>()
                if (pAdim in izin) m.add(StepsRecord.COUNT_TOTAL)
                if (pMesafe in izin) m.add(DistanceRecord.DISTANCE_TOTAL)
                if (pKalori in izin) m.add(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL)
                if (pNabiz in izin) { m.add(HeartRateRecord.BPM_AVG); m.add(HeartRateRecord.BPM_MAX) }
                if (pDinlenik in izin) m.add(RestingHeartRateRecord.BPM_AVG)
                if (m.isNotEmpty()) {
                    val sonuc = client.aggregateGroupByPeriod(
                        AggregateGroupByPeriodRequest(m, TimeRangeFilter.between(bas, son), Period.ofDays(1))
                    )
                    for (r in sonuc) {
                        val j = g(r.startTime.toLocalDate())
                        r.result[StepsRecord.COUNT_TOTAL]?.let { j.put("adim", it) }
                        r.result[DistanceRecord.DISTANCE_TOTAL]?.let { j.put("km", Math.round(it.inKilometers * 100) / 100.0) }
                        r.result[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { j.put("kcal", Math.round(it.inKilocalories)) }
                        r.result[HeartRateRecord.BPM_AVG]?.let { j.put("nabiz", it) }
                        r.result[HeartRateRecord.BPM_MAX]?.let { j.put("nabizMax", it) }
                        r.result[RestingHeartRateRecord.BPM_AVG]?.let { j.put("dinlenik", it) }
                    }
                }

                // Uyku: uyanılan güne yazılır
                if (pUyku in izin) {
                    val uyku = client.readRecords(ReadRecordsRequest(SleepSessionRecord::class, TimeRangeFilter.between(basI.minusSeconds(43200), sonI)))
                    for (s in uyku.records) {
                        val d = s.endTime.atZone(zone).toLocalDate()
                        if (d.isBefore(bas.toLocalDate())) continue
                        val dk = java.time.Duration.between(s.startTime, s.endTime).toMinutes()
                        val j = g(d)
                        j.put("uyku", j.optLong("uyku", 0) + dk)
                    }
                }

                // Antrenmanlar (saat / Samsung Health)
                val egz = JSONArray()
                if (pEgzersiz in izin) {
                    val kayit = client.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class, TimeRangeFilter.between(basI, sonI)))
                    for (e in kayit.records) {
                        val bz = e.startTime.atZone(zone)
                        val j = JSONObject()
                        j.put("id", e.metadata.id)
                        j.put("tur", tur(e.exerciseType))
                        j.put("tarih", bz.toLocalDate().toString())
                        j.put("saat", String.format("%02d:%02d", bz.hour, bz.minute))
                        j.put("dk", java.time.Duration.between(e.startTime, e.endTime).toMinutes())
                        j.put("baslik", e.title ?: "")
                        j.put("kaynak", e.metadata.dataOrigin.packageName)
                        try {
                            val am = mutableSetOf<AggregateMetric<*>>()
                            if (pMesafe in izin) am.add(DistanceRecord.DISTANCE_TOTAL)
                            if (pKalori in izin) am.add(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL)
                            if (pNabiz in izin) am.add(HeartRateRecord.BPM_AVG)
                            if (pAdim in izin) am.add(StepsRecord.COUNT_TOTAL)
                            if (am.isNotEmpty()) {
                                val a = client.aggregate(AggregateRequest(am, TimeRangeFilter.between(e.startTime, e.endTime)))
                                a[DistanceRecord.DISTANCE_TOTAL]?.let { j.put("km", Math.round(it.inKilometers * 100) / 100.0) }
                                a[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { j.put("kcal", Math.round(it.inKilocalories)) }
                                a[HeartRateRecord.BPM_AVG]?.let { j.put("nabiz", it) }
                                a[StepsRecord.COUNT_TOTAL]?.let { j.put("adim", it) }
                            }
                        } catch (ignored: Exception) {}
                        egz.put(j)
                    }
                }
                o.put("egzersiz", egz)

                // Kilo
                val kilo = JSONArray()
                if (pKilo in izin) {
                    val w = client.readRecords(ReadRecordsRequest(WeightRecord::class, TimeRangeFilter.between(basI.minusSeconds(86400L * 60), sonI)))
                    for (r in w.records) {
                        kilo.put(JSONObject().put("tarih", r.time.atZone(zone).toLocalDate().toString()).put("kg", Math.round(r.weight.inKilograms * 10) / 10.0))
                    }
                }
                o.put("kilo", kilo)
                o.put("gunler", gunler)
            } catch (e: Exception) {
                o.put("hata", e.javaClass.simpleName + ": " + (e.message ?: ""))
            }
            gonder(o)
        }
    }

    /** Seçilen günün saat saat adımları. Ham kayıtlardan hesaplanır; kaynak kaba (uzun aralıklı) ise "kaba" işaretlenir. */
    fun saatlik(tarih: String) {
        scope.launch {
            val o = JSONObject().put("tarih", tarih)
            try {
                val client = HealthConnectClient.getOrCreate(act)
                val zone = ZoneId.systemDefault()
                val d = LocalDate.parse(tarih)
                val bas = d.atStartOfDay(zone).toInstant()
                val son = d.plusDays(1).atStartOfDay(zone).toInstant()

                // Health Connect'in tekilleştirdiği günlük toplam (referans)
                val toplam = try {
                    client.aggregate(AggregateRequest(setOf(StepsRecord.COUNT_TOTAL), TimeRangeFilter.between(bas, son)))[StepsRecord.COUNT_TOTAL] ?: 0L
                } catch (e: Exception) { 0L }

                // Ham kayıtlar, kaynağa göre
                val kayitlar = mutableListOf<StepsRecord>()
                var token: String? = null
                do {
                    val r = client.readRecords(ReadRecordsRequest(StepsRecord::class, TimeRangeFilter.between(bas, son), pageSize = 5000, pageToken = token))
                    kayitlar.addAll(r.records)
                    token = r.pageToken
                } while (token != null)

                class Kaynak { val saat = DoubleArray(24); var sayi = 0; var top = 0L; val sureler = mutableListOf<Long>() }
                val kaynaklar = HashMap<String, Kaynak>()
                for (r in kayitlar) {
                    val k = kaynaklar.getOrPut(r.metadata.dataOrigin.packageName) { Kaynak() }
                    k.sayi++; k.top += r.count
                    val sure = java.time.Duration.between(r.startTime, r.endTime)
                    k.sureler.add(sure.toMinutes())
                    val tum = maxOf(1L, sure.seconds).toDouble()
                    var cur = if (r.startTime.isBefore(bas)) bas else r.startTime
                    val bit = if (r.endTime.isAfter(son)) son else r.endTime
                    if (!cur.isBefore(bit)) { k.saat[cur.atZone(zone).hour.coerceIn(0, 23)] += r.count.toDouble(); continue }
                    while (cur.isBefore(bit)) {
                        val z = cur.atZone(zone)
                        val saatSonu = z.truncatedTo(java.time.temporal.ChronoUnit.HOURS).plusHours(1).toInstant()
                        val parcaSonu = if (saatSonu.isBefore(bit)) saatSonu else bit
                        k.saat[z.hour] += r.count * (java.time.Duration.between(cur, parcaSonu).seconds / tum)
                        cur = parcaSonu
                    }
                }
                // Toplamı Health Connect toplamına en yakın kaynağı seç (çift saymayı önler)
                val sec = kaynaklar.entries.minByOrNull { Math.abs(it.value.top - toplam) }
                if (sec == null) {
                    o.put("saatler", JSONArray(List(24) { 0 }))
                } else {
                    val k = sec.value
                    val ort = k.sureler.sorted().let { it[it.size / 2] }
                    o.put("saatler", JSONArray(k.saat.map { Math.round(it) }))
                    o.put("kaynak", sec.key)
                    o.put("kayit", k.sayi)
                    o.put("ortDk", ort)
                    o.put("kaba", ort > 90)
                }
                o.put("toplam", toplam)
            } catch (e: Exception) {
                o.put("hata", e.javaClass.simpleName)
            }
            act.js("window.saatlikAdim&&window.saatlikAdim(" + o.toString() + ")")
        }
    }

    private fun gonder(o: JSONObject) = act.js("window.saglikVerisi&&window.saglikVerisi(" + o.toString() + ")")

    private fun tur(t: Int): String = when (t) {
        ExerciseSessionRecord.EXERCISE_TYPE_RUNNING, ExerciseSessionRecord.EXERCISE_TYPE_RUNNING_TREADMILL -> "kosu"
        ExerciseSessionRecord.EXERCISE_TYPE_WALKING -> "yuruyus"
        ExerciseSessionRecord.EXERCISE_TYPE_BIKING, ExerciseSessionRecord.EXERCISE_TYPE_BIKING_STATIONARY -> "bisiklet"
        ExerciseSessionRecord.EXERCISE_TYPE_WEIGHTLIFTING, ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING -> "fitness"
        ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL, ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_OPEN_WATER -> "yuzme"
        ExerciseSessionRecord.EXERCISE_TYPE_HIGH_INTENSITY_INTERVAL_TRAINING, ExerciseSessionRecord.EXERCISE_TYPE_CALISTHENICS -> "hiit"
        ExerciseSessionRecord.EXERCISE_TYPE_YOGA -> "yoga"
        ExerciseSessionRecord.EXERCISE_TYPE_PILATES -> "pilates"
        ExerciseSessionRecord.EXERCISE_TYPE_SOCCER -> "futbol"
        ExerciseSessionRecord.EXERCISE_TYPE_BASKETBALL -> "basketbol"
        ExerciseSessionRecord.EXERCISE_TYPE_TENNIS -> "tenis"
        ExerciseSessionRecord.EXERCISE_TYPE_HIKING -> "dag"
        ExerciseSessionRecord.EXERCISE_TYPE_BOXING, ExerciseSessionRecord.EXERCISE_TYPE_MARTIAL_ARTS -> "boks"
        ExerciseSessionRecord.EXERCISE_TYPE_DANCING -> "dans"
        ExerciseSessionRecord.EXERCISE_TYPE_STRETCHING -> "esneme"
        ExerciseSessionRecord.EXERCISE_TYPE_ROWING, ExerciseSessionRecord.EXERCISE_TYPE_ROWING_MACHINE -> "kurek"
        else -> "diger"
    }
}
