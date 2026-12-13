# 🏅 Sportist

Günlük sporunu takip eden ve sana göre öneri veren uygulama. Android APK'sı GitHub Actions ile derlenir; aynı arayüz masaüstünde tarayıcıdan da açılır.

## Özellikler
- **Bugünün önerisi**: hedefine (kilo verme / kas / dayanıklılık / genel sağlık), dinlenme durumuna, haftalık yüküne ve kas gruplarına göre kural tabanlı koç
- **16 spor türü**, ağırlık antrenmanında hareket–set–tekrar–kg kaydı
- **Zamanlayıcı** (dinlenme sayacı, ekran açık kalır, bitince otomatik kayıt)
- **Takvim** ısı haritası, **istatistik** grafikleri, kas grubu takibi, **kişisel rekorlar**
- **18 rozet**, seri (streak), konfeti 🎉
- Kilo takibi ve grafiği, günlük **hatırlatma bildirimi** (o gün spor yaptıysan gelmez)
- Açık/koyu tema, yedekle/geri yükle (JSON), haftalık özeti paylaş
- **Sağlık verileri (Health Connect)**: adım, nabız, dinlenik nabız, uyku, mesafe, aktif kalori, kilo; saatteki antrenmanlar otomatik aktarılır; öneriler uyku ve nabza göre ayarlanır
- **Saatlik adım**: telefonun kendi adım sensörü (her 15 dk) ve **Sportist saat uygulaması** (Wear OS, Health Services) saat saat ölçer
- **Hazır programlar**: 100 Şınav, Sıfırdan 5 km, 30 Günde Karın, Başlangıç Güç Programı; set ve aralık modlu zamanlayıcı
- **GPS'li koşu**: arka planda rota, tempo, km bölümleri, tırmanış; sesli km anonsu
- **Sesli koç** (Türkçe/İngilizce), **güç gelişimi** (1TM grafiği, bir sonraki ağırlık önerisi)
- **Paylaşım kartı** (Instagram story boyutunda görsel) ve **ana ekran widget'ı**
- **Yaşayan karakter**: seviye, XP, ruh hali, ekipman; çalışılan kaslar üstünde parlar
- **Spor DNA'n**: her antrenmandan oluşan kişisel sanat eseri, poster olarak paylaşım
- **Türkiye yolculuğu**: kilometrelerinle İstanbul, Kapadokya, Likya Yolu, Doğu Ekspresi rotaları; el çizimi kartpostallar
- **Günün kartı** (koleksiyonlu mini görevler), **haftalık film** (story tarzı özet), **geçmişteki senle yarış** (GPS hayalet)
- **Türkçe / English**
- İnternet gerektirmez, veriler cihazda kalır

## Derleme
`main`'e her push'ta **Actions → Derle** çalışır:
- **Releases** sayfasına `Sportist.apk` yüklenir (telefondan indirip kur)
- Her sürüm aynı sabit anahtarla imzalanır → güncellemeler eskisinin üstüne kurulur, veriler silinmez

## Masaüstü
Repo **Settings → Pages → Source: GitHub Actions** yapılırsa uygulama `https://eiraeren.github.io/Sportist/` adresinde açılır (Chrome'da "Yükle" ile uygulama gibi kurulabilir). Telefondaki veriyi masaüstüne taşımak için Profil → Dışa aktar / İçe aktar.

## Yapı
- `app/src/main/assets/www/` — arayüz (HTML/CSS/JS)
- `app/src/main/java/.../MainActivity.java` — WebView kabuğu, dosya kaydetme, paylaşma, titreşim
- `ReminderReceiver.java` — günlük hatırlatma

## Saat uygulaması (Wear OS / Galaxy Watch)
Releases'te `SportistSaat.apk` var. Telefondaki Sportist ile aynı paket adı ve imzayı taşır; saatte açıp **Başlat**'a basınca adımları arka planda sayar ve telefona gönderir.
Kurulum (Play Store'a çıkana kadar): saatte *Ayarlar → Geliştirici seçenekleri → Kablosuz hata ayıklama* açıp `adb install SportistSaat.apk` ya da telefondan "Bugjaeger" gibi bir ADB uygulamasıyla yükle.
