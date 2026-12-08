# ROTAPARK yayın hazırlığı

Yayın ve fiziksel kabul kapıları açık. Android yerel varlık hazırlığı ve Capacitor sync başarılı. Üretilen native yapı API 35 hedefliyor. Kasım 2026 itibarıyla telefon uygulamalarında yeni sürüm ve güncellemeler API 36 gerektiriyor. İmzalı AAB, paket kimliği, sürüm kodu, imzalama ve kapalı test daha sonra yetkili yayın operasyonunda doğrulanmalı. [Google Play hedef API gereksinimi](https://support.google.com/googleplay/android-developer/answer/11926878)

Git ağacında native `ios/` projesi yok. Capacitor iOS bağımlılığı mevcut. Yerel paket, Info.plist konum gerekçeleri, entitlements, Apple PKCE dönüşü, bildirim izinleri, ses ve gerçek iPhone testi açık. App Store Connect yüklemesi için Xcode 26+ ve iOS 26 SDK gereksinimi geçerli. [Apple güncel yükleme koşulları](https://developer.apple.com/news/upcoming-requirements/)

| Veri | İşleme ve saklama izi | Yayın öncesi doğrulama |
| --- | --- | --- |
| E-posta, ad, profil, doğrulama ve oturum | Supabase Auth ve istemci oturum depolaması | OTP teslimi, OAuth sağlayıcıları, oturum saklama ve çıkış temizliği |
| GPS, rota ve arama | WebView konumu, yönlendirme/arama ve harita sağlayıcıları, topluluk bildirimleri | Rıza, iletilen koordinatlar, sağlayıcı listesi ve konum saklama süreleri |
| Favori ve park edilen konum | Yerel cihaz kayıtları | Hesaplar arası ayırma ve silme davranışı |
| Bildirim aboneliği ve yaklaşık konum | KV/D1 adayları ve dış push sağlayıcıları | Sahiplik, iptal, TTL ve canlı teslim |
| Destek mesajları, iletişim, IP türevi ve token | D1, KV oran sınırı, cihazda erişim tokenı | Token saklama/sona erme, kayıt saklama, kullanıcı erişimi |
| Otopark işletmecisi iletişim ve çalışma verisi | D1 başvuru ve işletme tabloları | Erişim ve saklama, token yenileme ve atomik yazmalar |
| Navigasyon metni ve ses | Azure TTS isteği ve geçici istemci ses önbelleği | Sağlayıcı işleme kapsamı, kota, saklama ve yedek ses |

Google Play Data Safety ve Apple App Privacy beyanları gerçek uygulama ve sağlayıcı veri akışı üzerinden doldurulmalı. Hesap silme talebi için izole SQL mevcut. Gerçek temizleme yürütücüsü, saklama kararları, dış kanaldan talep yolu ve hukuki gözden geçirme açık. [Google Play hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111) · [Apple hesap silme](https://developer.apple.com/support/offering-account-deletion-in-your-app/) · [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/)

## İkinci aşama

`scripts/prepare-android.cjs` temiz veya mevcut Capacitor Android projesini compile/target API 36 ve AGP 8.10.1 ile hazırlıyor. Gradle wrapper 8.11.1. Sync ve üretilen ayar kontrolü geçti. Önceki API 35 değeri tarihsel durumdur. Native derleme ve Android 16 cihaz kabulü açık. [AGP 8.10 uyum tablosu](https://developer.android.com/build/releases/agp-8-10-0-release-notes)

Azure için `migrations/tts-quota.sql`, push için mevcut D1 owner sütunu kontrolü ve gerekirse `migrations/nearby-push-owner-upgrade.sql` ayrı yayın hazırlığı gerektirir. Uygulama içinde kullanıcı başına favori ve park konumu izolasyonu hazır. Sahipsiz eski kayıtların temizlenmesi ve hesap silme işleyicisi açık.

## Üçüncü aşama

API 36 derlemesinde Gradle ile Java ve kaynaklar geçti. Birleşik manifestte hedef 36. İmzalı AAB, Google Play Console beyanları, gerçek Android 16 ve iOS cihaz kabulü açık. Mapbox NDK 27 AAR’larının çözümü ve 16 KiB paket doğrulaması açık.

Topluluk yazması için `migrations/community-rate-limit.sql` ilgili D1’de mevcut olmalıdır. UTC kota satırlarının temizliği yayına hazırlanmalı. Destek tokenı 90 gün sonra geçersiz. Başvuru verisi saklama süresi ve token yenileme ayrı ürün kararları. Hesap silme talebi fixture tekrar geçti. iOS native hedefi, macOS/Xcode ve TestFlight kabulü bekliyor.

## Dördüncü aşama

API 36 derleme kontrolü önbellekten tekrar başarılı. Silme kuyruğunda sayım/uygunluk için salt okunur ön kontrol hazır. Silme yürütücüsü, çok depolu çalışma, denetim izi ve gerçek veri işlemleri için ayrı kabul gerekiyor. Native iOS, TestFlight ve imzalı AAB bağımsız yayın kapıları.

## Nihai kaynak onarımı

`npm run mobile:ios:prepare` yerel MapLibre/Supabase varlıklarını paketler ve yönetim yollarını dışarıda tutar. iOS native doğrulaması için Xcode, iOS bridge, giriş callback ve mağaza imza/TestFlight adımları açık. Silme için gerçek veri sahipliği ve kalıcı yetki çiti adaptörleri ayrıca yetkilendirilmeli. Yönetim Access host/AUD ayarları ve işletme doluluk geçmişi şeması bir yayın önkoşuludur.
