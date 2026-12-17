# ROTAPARK · kaynak sadeleştirmesi ve temizlik adayları

17 Aralık 2026 · yalnız `staging/rotapark-unified`. Yeni özellik, ortam, ücret veya altyapı silme yok.

## Geri dönüş ve korunan kanıtlar

- Başlangıç / geri dönüş: [98b8c3496117a4a3a43e128e2dc3e6b7eeb49abe](https://github.com/OrhanDurmus/PARKIQ/commit/98b8c3496117a4a3a43e128e2dc3e6b7eeb49abe). İndirilen kaynak arşivi SHA-256: `a55741e26a2c6adbc3e76d3d1b8c4d580c53b0a12db24440cda34f6790a28ca6`. Bu commit mevcut kaynak ve RP-8/RP-9 kanıtını geri getirir; olağan yöntem bu temizleme commit'ini staging üzerinde tersine çevirmektir. Main veya altyapı geri yüklemesi değildir.
- [RP-8 sentetik kabulü ve RP-9 incelemesi](https://github.com/OrhanDurmus/PARKIQ/issues/389#issuecomment-7807906604) korunur. Canlı sentetik kabul adımları tekrarlanmadı; kaynak regresyon çalışması canlı isteksiz yürütüldü.

## Yedi hata: neden ve düzeltme

- **5 park moderasyonu:** Eski testler rastgele staging alan adı, yalnız bearer kimliği, iki D1 adımı ve işlem kimliği olmayan talep kullanıyordu. Güncel uç tam Preview alanı, Access + kurucu kimliği, ayrı moderasyon izni ve UUID ile SHIELD onayı ister. Red doğruydu; testler işleyiciye ulaşmıyordu. Testler artık doğru Preview sözleşmesiyle üç adımlı atomik D1 yazımını ve makbuzu, yanlış alan/kök güvenlik reddini, yanlış verinin sıfır yazımını, daha önce biten kaydı ve atomik yazılamıyorsa güvenli kapanışı ölçüyor.
- **2 duyuru:** Yönetici ve personel testleri eski doğrudan KV yayınına göre yazılmıştı. Yeni testler geçerli Preview ve işlem kimliğiyle SHIELD talep → plan → bitiş sırasını ve ana/geçmiş KV tutarlılığını kontrol ediyor. Test KV'si olmayan anahtar için gerçek hizmet gibi `null` döndürüyor. Erişim denetimleri ve canlı D1/KV/SHIELD sözleşmesi gevşetilmedi.

## Uygulanan ve ertelenen temizlik

- `functions/_lib/flash-message.mjs`: çağrılmayan `publishFlashMessage` / `archive` çıkarıldı. Etkin duyuru yolu `flashWrite` ve ortak anahtar/yanıt yardımcıları kaldı.
- `themes/rotapark-turkiye-gold-hero.svg`: HTML/JS/CSS, SW, manifest, test ve canlı belgelerde çağrısı yoktu. Tek iz tarihî arşiv; denetim belgesi korunuyor. Android yerel web paketine artık girmiyor. Üretim kaynak/varlık farkı: **6.756 bayt daha az**.
- Byte düzeyinde aynı izlenen dosya saptanmadı. Başka görünüşte eski test/SQL araçları CI, elle kabul ve geri dönüş kanıtları içeriyor; yalnız çağrı sayısına bakıp kaldırılmadı. Capacitor bağımlılıkları yerel Android/iOS kabuğu ve CI tarafından kullanılıyor; bağımlılık/bina değişikliği yapılmadı.
- Son doğrulama: Node 24.24.0, 183/183 birim/entegrasyon; JS ve staff sayfaları sözdizimi, harita/navigasyon smoke, CSV şeması ve İstanbul sınırı 8/8 geçti. Android web-varlık hazırlığı geçti; APK, imzalı AAB veya fiziksel Android kabulü değildir.

## Altyapı temizlik listesi (silme yapılmadı)

| Kaynak | Karar | Silmeden önce gereken |
| --- | --- | --- |
| PARKIQ Codespace | **Koru:** 12,43 GB, son kullanım 10 gün önce; GitHub kaydedilmemiş değişiklik gösteriyor | Değişiklikleri ve yerel çıktıları yedeklemeden silmeyin veya yeniden oluşturmayın. |
| ROTAPARK-SHIELD-BACKUP Codespace | İlk inceleme adayı: 12,29 GB, son kullanım 11 gün önce; GitHub “No changes” gösteriyor | Henüz yerel izlenmeyen/ignore edilen çıktılar ve gönderilmemiş commit'ler doğrulanmadı. Codespace ile yedek depo farklı varlıklardır, depo korunur. |
| CADIR-OUTLET Codespace | Bu projenin dışında; GitHub kaydedilmemiş değişiklik gösteriyor | Dokunulmadı. |
| `ci/android-debug-build` | İnceleme adayı: başlangıç staging ile karşılaştırmada 0 özgün / 615 geride; açık PR'da veya güncel iş akışında referans yok | Eski dağıtım, yerel kopya/çıktı ve Codespaces bağını kontrol edin. Bu liste silme yetkisi değildir. |
| Android bundle guard, doluluk, iOS ve SHIELD dalları | Koru | Açık PR veya ayrı iş/kanıt var; toplu yaş bazlı silme yok. |
| `rotapark-fcm-test-apk` | Geçmiş APK deposu, yalnız incele | Benzersiz veya kabul edilmiş APK/kanıt var mı, sürüm ve SHA eşleşir mi? Kaynak deposu ve Android kurtarma arşivini koru. |
| `rotapark-mobile-uploader` | İnceleme adayı, kullanım kanıtı eksik | Trafik, çalışan sürüm, cron, rota, bağ ve APK akışını doğrula. |
| `rotapark-fcm-test-db`, `rotapark-ispark-test-db` | İnceleme adayı, boş veya kullanılmıyor kabul edilmedi | Pages/Worker bağları, son okuma-yazma, yedek ve henüz tamamlanmamış saha kabulünü doğrula. |
| Preview imha Worker/D1/KV; staging D1; ana doluluk/push; İSPARK Lab | Koru | Aktif silme/kanıt, staging, canlı hizmet veya pilot rolü. KV adındaki İSPARK ifadesi onu silme zincirinden bağımsız yapmıyor. |

Yayın engelleri: doğrulanmamış yönetilen geri yükleme ve doğrudan Supabase Auth/Storage/Realtime kontrolleri; RP-9 aktarım güvenceleri ve kamuya açık başvuru sayfası; imzalı AAB ve fiziksel Android kabulü. Yeşil kaynak testleri bunları kapatmış sayılmaz.
