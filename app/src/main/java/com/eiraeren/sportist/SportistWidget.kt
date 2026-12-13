package com.eiraeren.sportist

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONObject
import java.time.LocalDate

/** Ana ekran widget'ı: adım halkası, seri, bugünkü antrenman, öneri. */
class SportistWidget : AppWidgetProvider() {
    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) { ids.forEach { ciz(c, m, it) } }

    companion object {
        fun guncelle(c: Context) {
            val m = AppWidgetManager.getInstance(c)
            m.getAppWidgetIds(ComponentName(c, SportistWidget::class.java)).forEach { ciz(c, m, it) }
        }

        private fun yerelBugun(c: Context, pref: String): Long {
            return try {
                val g = JSONObject(c.getSharedPreferences(pref, Context.MODE_PRIVATE).getString("veri", "{}")!!).optJSONObject(LocalDate.now().toString()) ?: return 0
                var t = 0.0; g.keys().forEach { t += g.optDouble(it, 0.0) }; Math.round(t)
            } catch (e: Exception) { 0 }
        }

        private fun ciz(c: Context, m: AppWidgetManager, id: Int) {
            val w = try { JSONObject(c.getSharedPreferences("widget", Context.MODE_PRIVATE).getString("veri", "{}")!!) } catch (e: Exception) { JSONObject() }
            val en = Ses.dil(c) == "en"
            val bugun = LocalDate.now().toString()
            val jsAdim = if (w.optString("tarih") == bugun) w.optLong("adim", 0) else 0
            val adim = maxOf(jsAdim, yerelBugun(c, "adim_tel"), yerelBugun(c, "adim_saat"))
            val hedef = maxOf(1L, w.optLong("hedef", 8000))
            val v = RemoteViews(c.packageName, R.layout.widget)
            v.setProgressBar(R.id.w_halka, 100, minOf(100, (adim * 100 / hedef).toInt()), false)
            v.setTextViewText(R.id.w_adim, String.format("%,d", adim).replace(',', if (en) ',' else '.'))
            v.setTextViewText(R.id.w_hedef, "/ " + String.format("%,d", hedef).replace(',', if (en) ',' else '.'))
            val seri = w.optInt("seri", 0)
            v.setTextViewText(R.id.w_seri, if (en) "$seri day streak" else "$seri gün seri")
            val dk = if (w.optString("tarih") == bugun) w.optInt("dk", 0) else 0
            val kcal = if (w.optString("tarih") == bugun) w.optInt("kcal", 0) else 0
            v.setTextViewText(R.id.w_bugun, if (dk > 0) (if (en) "Today $dk min · $kcal kcal" else "Bugün $dk dk · $kcal kcal") else (if (en) "No workout yet today" else "Bugün henüz antrenman yok"))
            v.setTextViewText(R.id.w_oneri, w.optString("oneri", if (en) "Open Sportist" else "Sportist'i aç"))
            val pi = PendingIntent.getActivity(c, 3, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            v.setOnClickPendingIntent(R.id.w_kok, pi)
            m.updateAppWidget(id, v)
        }
    }
}
