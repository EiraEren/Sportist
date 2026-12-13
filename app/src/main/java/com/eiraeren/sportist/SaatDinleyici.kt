package com.eiraeren.sportist

import android.content.Context
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.WearableListenerService

/** Saatteki Sportist uygulamasından gelen saatlik adımları alır. */
class SaatDinleyici : WearableListenerService() {
    override fun onDataChanged(events: DataEventBuffer) {
        for (e in events) {
            if (e.type == DataEvent.TYPE_CHANGED && e.dataItem.uri.path == "/adim") {
                val dm = DataMapItem.fromDataItem(e.dataItem).dataMap
                getSharedPreferences("adim_saat", Context.MODE_PRIVATE).edit()
                    .putString("veri", dm.getString("veri") ?: "{}")
                    .putLong("t", System.currentTimeMillis())
                    .putString("cihaz", e.dataItem.uri.host ?: "")
                    .apply()
                try { SportistWidget.guncelle(this) } catch (x: Exception) {}
            }
        }
    }
}
