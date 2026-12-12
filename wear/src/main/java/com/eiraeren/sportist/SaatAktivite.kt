package com.eiraeren.sportist

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class SaatAktivite : Activity() {
    private lateinit var sayi: TextView
    private lateinit var durum: TextView
    private lateinit var dugme: Button

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val kok = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.BLACK)
            setPadding(24, 24, 24, 24)
        }
        val baslik = TextView(this).apply { text = "Sportist"; setTextColor(Color.parseColor("#D97757")); textSize = 15f; typeface = Typeface.DEFAULT_BOLD; gravity = Gravity.CENTER }
        sayi = TextView(this).apply { setTextColor(Color.WHITE); textSize = 34f; typeface = Typeface.DEFAULT_BOLD; gravity = Gravity.CENTER }
        val alt = TextView(this).apply { text = "bugünkü adım"; setTextColor(Color.parseColor("#A6A49B")); textSize = 12f; gravity = Gravity.CENTER }
        durum = TextView(this).apply { setTextColor(Color.parseColor("#A6A49B")); textSize = 11f; gravity = Gravity.CENTER; setPadding(0, 10, 0, 6) }
        dugme = Button(this).apply {
            setTextColor(Color.WHITE); textSize = 13f; isAllCaps = false
            background = GradientDrawable().apply { setColor(Color.parseColor("#D97757")); cornerRadius = 60f }
            setPadding(30, 8, 30, 8)
            setOnClickListener { basla() }
        }
        kok.addView(baslik); kok.addView(sayi); kok.addView(alt); kok.addView(durum); kok.addView(dugme)
        setContentView(kok)
    }

    override fun onResume() { super.onResume(); yenile() }

    private fun izinVar() = checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED

    private fun basla() {
        if (!izinVar()) { requestPermissions(arrayOf(Manifest.permission.ACTIVITY_RECOGNITION), 1); return }
        try { SaatDepo.kaydol(this) } catch (e: Exception) {}
        SaatDepo.gonder(this, true)
        durum.text = "Telefona gönderildi"
        yenile()
    }

    override fun onRequestPermissionsResult(req: Int, p: Array<out String>, r: IntArray) {
        super.onRequestPermissionsResult(req, p, r)
        if (izinVar()) basla() else durum.text = "İzin gerekli"
    }

    private fun yenile() {
        sayi.text = String.format("%,d", SaatDepo.bugun(this)).replace(',', '.')
        val kayitli = SaatDepo.prefs(this).getBoolean("kayitli", false) && izinVar()
        if (kayitli) { try { SaatDepo.kaydol(this) } catch (e: Exception) {} }
        if (durum.text.isNullOrEmpty()) durum.text = if (kayitli) "Arka planda sayıyor" else "Adım takibi kapalı"
        dugme.text = if (kayitli) "Telefona gönder" else "Başlat"
    }
}
