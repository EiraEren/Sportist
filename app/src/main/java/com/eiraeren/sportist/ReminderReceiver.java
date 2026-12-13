package com.eiraeren.sportist;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.Random;

public class ReminderReceiver extends BroadcastReceiver {

    static final String KANAL = "hatirlatma";
    static final String EYLEM = "com.eiraeren.sportist.HATIRLAT";

    @Override
    public void onReceive(Context c, Intent i) {
        SharedPreferences p = c.getSharedPreferences("ayar", Context.MODE_PRIVATE);
        if (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) {
            kur(c, p.getBoolean("acik", false), p.getInt("saat", 19), p.getInt("dakika", 0));
            return;
        }
        if (!p.getBoolean("acik", false)) return;

        // Bugün zaten antrenman kaydedildiyse rahatsız etme
        String bugun = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        if (bugun.equals(p.getString("son", ""))) return;

        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        nm.createNotificationChannel(new NotificationChannel(KANAL, "en".equals(p.getString("dil", "tr")) ? "Workout reminder" : "Spor hatırlatma", NotificationManager.IMPORTANCE_DEFAULT));

        Intent ac = new Intent(c, MainActivity.class);
        ac.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, ac, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);

        boolean en = "en".equals(p.getString("dil", "tr"));
        String[] mEn = {
                "You haven't moved yet today. Even 20 minutes makes a difference!",
                "Keep your streak! How about a short workout?",
                "Today's suggestion is ready, take a look 💪",
                "Your body wants to move. Let's go!",
                "Small steps bring big results. Take one today."
        };
        String[] m = en ? mEn : new String[]{
                "Bugün henüz hareket etmedin. 20 dakika bile fark yaratır!",
                "Serini bozma! Kısa bir antrenmana ne dersin?",
                "Bugünün önerisi hazır, bir göz at 💪",
                "Vücudun hareket bekliyor. Hadi kalk!",
                "Küçük adımlar büyük sonuçlar getirir. Bugün de bir adım at."
        };
        Notification n = new Notification.Builder(c, KANAL)
                .setSmallIcon(R.drawable.ic_bildirim)
                .setColor(0xFFD97757)
                .setContentTitle("en".equals(p.getString("dil", "tr")) ? "Workout time 🔥" : "Spor zamanı 🔥")
                .setContentText(m[new Random().nextInt(m.length)])
                .setContentIntent(pi)
                .setAutoCancel(true)
                .build();
        nm.notify(1, n);
    }

    static void kur(Context c, boolean acik, int saat, int dakika) {
        c.getSharedPreferences("ayar", Context.MODE_PRIVATE).edit()
                .putBoolean("acik", acik).putInt("saat", saat).putInt("dakika", dakika).apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, ReminderReceiver.class).setAction(EYLEM);
        PendingIntent pi = PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        am.cancel(pi);
        if (!acik) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, saat);
        cal.set(Calendar.MINUTE, dakika);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) cal.add(Calendar.DAY_OF_YEAR, 1);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }
}
