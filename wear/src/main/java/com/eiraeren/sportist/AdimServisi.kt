package com.eiraeren.sportist

import android.os.SystemClock
import androidx.health.services.client.PassiveListenerService
import androidx.health.services.client.data.DataPointContainer
import androidx.health.services.client.data.DataType
import java.time.Instant

/** Health Services saatin adımlarını arka planda buraya verir. */
class AdimServisi : PassiveListenerService() {
    override fun onNewDataPointsReceived(dataPoints: DataPointContainer) {
        val boot = Instant.ofEpochMilli(System.currentTimeMillis() - SystemClock.elapsedRealtime())
        for (p in dataPoints.getData(DataType.STEPS)) {
            SaatDepo.ekle(this, p.getStartInstant(boot), p.getEndInstant(boot), p.value.toDouble())
        }
        SaatDepo.gonder(this)
    }
}
