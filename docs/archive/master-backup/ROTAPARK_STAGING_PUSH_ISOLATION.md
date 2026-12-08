# STAGING Web Push izolasyonu

28 Kasım 2026. Kaynak başlangıcı `8ede612`.

| Bileşen | Mevcut kaynak | İzole STAGING gereksinimi |
| --- | --- | --- |
| Pages üretici | `functions/api/community-parking.js` doğrulanmış, engellenmemiş üyelerin “yer var” raporunu KV’ye kaydeder, D1 kullanıcı kotasını uygular ve `NEARBY_PUSH_QUEUE` ile fanout işi gönderir. | Yalnız `rotapark-staging` projesinin kendi Production ortamında `NEARBY_PUSH_QUEUE` → önerilen `rotapark-staging-nearby-push`. |
| Tüketici ve ikinci üretici | `workers/nearby-push-worker.js` 1 km içinde D1 aboneliklerine 100 kayıtlık sayfalarla bakar. Rapor sahibini, eski ve sahipsiz abonelikleri filtreler. Aynı kuyruğa sonraki sayfayı ve teslimat işlerini yazar. | Ayrı STAGING Worker, yalnız STAGING kuyruğunu tüketen ve yine aynı kuyruğa bağlı `NEARBY_PUSH_QUEUE`. Mevcut Worker giriş kapısı yalnız mevcut kuyruk adı içindir. Ayrı STAGING tüketicisi hazır olmadan bu kapı açılmaz. |
| Retry ve DLQ | `wrangler.nearby-push.toml` içinde `rotapark-nearby-push`, batch 10, 5 sn timeout, en çok 5 retry, `rotapark-nearby-push-dlq`. | Önerilen ayrı DLQ `rotapark-staging-nearby-push-dlq`. Consumer ayarları ve retry sınırı panelde teyit edilmeli. DLQ’nun Production tüketicisi veya otomatik geri beslemesi olmamalı. |
| Abonelik ve VAPID | `/api/nearby-push` public key ve D1 kaydı. `src/nearby-push-opt-in.js` ve controls, Push Manager aboneliği alır. `sw.js` teslim alınan veriyi cihaz bildirimi olarak gösterir. | Pages ve Worker için aynı, yalnız STAGING’e ayrılmış `WEB_PUSH_PUBLIC_KEY`. Worker için `WEB_PUSH_PRIVATE_KEY` Secret ve `WEB_PUSH_CONTACT_EMAIL` (mailto öneki olmadan). Yalnız sentetik kullanıcılar ve ayrılmış cihazlar. |
| D1 ve KV | `DB` içinde `nearby_push_subscriptions`, `nearby_push_deliveries`, `community_report_quota`. `ISPARK_SNAPSHOTS` aktif raporu, engel ve hız kayıtlarını taşır. | Pages ve Worker, `rotapark-staging-db` UUID `514124c2-d25e-4d22-ad7e-606bda08bc95` ve `ROTAPARK_STAGING_KV` kullanmalı. Preview ve Production bağları aktarılmaz. |
| Kimlik ve harici teslimat | Pages’te `SUPABASE_URL`, `SUPABASE_ANON_KEY`, kullanıcı bearer oturumu ve engel RPC’si. Worker AES128GCM ve ES256 VAPID ile Apple, Mozilla veya Google Web Push uçlarına gönderir. | Mevcut STAGING Supabase kullanılır. Üretim abonelikleri veya VAPID anahtarları taşınmaz. İzole testlerde ağ taşıması taklit edilir. |
| Eski ve ayrı yüzeyler | `/api/push-subscription` KV kaydı için POST emekli, DELETE sahiplik kontrollü. Flash duyurular ve destek bildirimleri uygulama içi akışlar. Google FCM hostu bir Web Push sağlayıcısı olabilir. | Eski KV abonelikleri taşınmaz. Flash/destek ve ayrı FCM test altyapısı bu kuyruğa bağlı değildir. |

## Salt okunur sonuç

- Kaydedilmiş STAGING Pages ayarlarında ve kanonik `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` dağıtımında queue producer ve push değişkenleri görünmedi.
- STAGING D1 ve KV kimlikleri Worker deposundaki Production kimliklerinden farklı. STAGING D1’de abonelik ve teslimat sayısı 0. Gerçek Production D1 ve KV’ye sorgu gönderilmedi.
- Hesap Queue kataloğu, iki mevcut yetkiyle de HTTP 403 döndürdü. Worker script kataloğu HTTP 200 ve boş liste döndürdü. Bu görünüm, paneldeki trigger ve kuyruk hedeflerini doğrulamaya yetmez.

## Panelde bakılacak alanlar

1. [Cloudflare Queues](https://dash.cloudflare.com/314d5902d5a9b718c76aef7ac4586150/workers/queues) — STAGING kuyruk ve DLQ adları, producer ve consumer listeleri, tüketici Worker kimliği, retry sayısı/timeout ve dead-letter hedefi.
2. [STAGING Pages ayarları](https://dash.cloudflare.com/314d5902d5a9b718c76aef7ac4586150/pages/view/rotapark-staging/settings) — projenin kendi Production ortamında Bindings ve Variables and Secrets. `NEARBY_PUSH_QUEUE`, `WEB_PUSH_PUBLIC_KEY`, `DB` ve `ISPARK_SNAPSHOTS` hedeflerini kontrol edin.
3. [Workers & Pages](https://dash.cloudflare.com/314d5902d5a9b718c76aef7ac4586150/workers-and-pages) — varsa bağımsız STAGING Worker’ın Triggers ve Bindings alanlarında kuyruk, DLQ, D1, KV ve VAPID adlarını kontrol edin. Secret değerlerini paylaşmayın.

## Kaynak güvenlik kapısı ve test

STAGING’in iki hostunda ve Pages Preview alt alanlarında abonelik uçları kapalı. Topluluk kayıtları çalışır ve push işi oluşturmaz. Worker yanlış kuyruk adını işleme almadan reddeder. Web Push sağlayıcı yönlendirmesi izlenmez.

Yerel testler sentetik kullanıcı, bellek içi SQLite/KV/kuyruk, geçici kriptografik anahtarlar ve taklit sağlayıcıyla çalışır. Üretim, fanout, kendi/dışarıdaki alıcıyı eleme, 429 sonrası retry, eşzamanlı mükerrer teslimat engeli, 410 sonrası silme ve hatalı iş kontrol edilir. Cloudflare yönetilen DLQ geçişi ve gerçek cihaz teslimatı açık. Sağlayıcı kabulü ile reservation arasındaki çökme penceresi nedeniyle uçtan uca exactly-once garantisi yoktur.

Kaynak kapısı yalnız ayrı altyapı doğrulanıp yetkilendirilince açılabilir. Mevcut Production TOML’yi STAGING için çalıştırmayın.

## 28 Kasım 2026 — Panel doğrulaması ve FCM kuyruk çifti

Aşağıdaki envanter kullanıcı tarafından Cloudflare Queues panelinde doğrulandı.

| Kuyruk | Panel durumu |
| --- | --- |
| `rotapark-fcm-test-queue` | Inactive |
| `rotapark-fcm-test-dlq` | Inactive |
| `rotapark-nearby-push` | Active |
| `rotapark-nearby-push-dlq` | Inactive |

`rotapark-fcm-test-queue` için panelde görünen üretici **HTTP Push**. Tüketici yok, backlog 0, son 24 saatte işlem 0, teslim gecikmesi 0, saklama süresi 86.400 saniye. Kuyruk ve DLQ için kaynak sahipliği veya mevcut HTTP Push erişiminin iptal edildiği doğrulanmadı. DLQ backlog’u ve rota ayarları bu panel bulgularında yok.

### Yeniden kullanım kararı

**Mevcut haliyle kanonik STAGING için uygun değil.** Cloudflare kuyruk taşıyıcısı farklı JSON sözleşmelerini taşıyabilir. Ancak bu çiftin STAGING’e tahsis edildiğini ve FCM test erişiminden tamamen ayrıldığını gösteren kanıt yok.

- FCM kaynak referansları `ab32563` ve `5ae1188`. FCM Worker, güvenlik sarmalayıcılı HTTP sunucusu ve ayrı `FCM_TEST_DB` bağını kullanıyor. Kaynak Wrangler örneğinde queue consumer veya producer tanımı yok. Operatör kontrollü FCM akışı `id, latitude, longitude, occurred_at` olayını ve ayrı Firebase cihaz kaydını kullanıyor. Panel adlarından FCM kuyruklarında belirli bir mesaj şemasının kullanıldığı sonucu çıkarılamaz.
- STAGING Web Push üreticisi `nearby-report` işi, tüketicisi `nearby-delivery` işi üretir. Rapor ve abonelik doğrulaması aynı STAGING `ISPARK_SNAPSHOTS` ve `DB` üzerinden yürür. Teslimat tarayıcı aboneliği ve STAGING’e özgü VAPID anahtar çifti gerektirir. FCM test Worker, Firebase izinleri ve cihaz kayıtları bu akışa dahil edilmez.
- `14a84fa` STAGING hostlarında abonelik işlemlerini ve fanout üretimini engeller. Mevcut Web Push Worker da FCM test kuyruğunu işleme almadan reddeder. Bu kontroller değiştirilmedi.
- Yeniden tahsis ileride değerlendirilecekse FCM sahibi tarafından emeklilik teyidi, HTTP üretici erişiminin ve diğer kimliklerin iptali, her iki kuyruğun boşluğu, DLQ hedefi ve yalnız ayrılmış STAGING tüketicisine bağlılık ayrı ayrı doğrulanmalı. Bu aşamada Worker yapılandırması veya bağlantı planı uygulanmaya hazır kabul edilmedi.
