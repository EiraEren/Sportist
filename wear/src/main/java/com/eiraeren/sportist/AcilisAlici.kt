package com.eiraeren.sportist

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AcilisAlici : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (SaatDepo.prefs(c).getBoolean("kayitli", false)) try { SaatDepo.kaydol(c) } catch (e: Exception) {}
    }
}
