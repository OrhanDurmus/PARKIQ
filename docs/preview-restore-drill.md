# ROTAPARK • Preview geri yükleme provası

16 Aralık 2026. Başlangıç c6238fc. Gerçek hesaplarda otomatik silme kapalı.

## Yerel kanıt

PostgreSQL 17.12, Supabase CLI 3.6.0 ve Node 24.24.0 ile yalnızca sentetik satırlar kullanıldı. Preview PostgreSQL 17.11 sistem kataloglarından sütun türleri, 10 enum, birincil ve benzersiz anahtar ile dış anahtar kısıtı (toplam 106), 37 RLS etkinliği bayrağı ve sekiz fonksiyon alındı. Şema 27 Auth, 10 Storage, 10 public ve altı özel tablo içeriyor. İSPARK doluluk tablosu kapsam dışı. Sağlayıcı rolleri, tüm varsayılan değerler, ACL, otomatik üretilen sütunlar, API servisleri ve gerçek depolama altyapısı kopyalanmadı. Sahiplik politikası yalnız yerel provaya ait.

1. `node --test tests/erasure-cron.mjs` yerel SQLite ve taklit HTTP yanıtları ile eksik D1 kaydını tamamlama, kesinti, yeniden deneme, geride kalan olay, mükerrer veya çelişkili kanıt, kayıp kaynak kaydı ve eşitleme sırasında değişen veri testlerini yürütür. Kaynakta eksik imha kanıtı kendiliğinden oluşturulmaz. Durum kapalı kalır.
2. `bash ops/preview/preview-full.sh` geçici dizinde parola korumalı bir PostgreSQL kümesi oluşturur. Sadece 127.0.0.1 kullanır. PostgreSQL araçları, Node 24, Supabase CLI ve OpenSSL PATH üzerinde olmalı. Bu betik mevcut projeye bağlanmaz.
3. CLI dry-run ile üretilen şema betiği yerel pg_dump ile çalıştırıldı. CLI iç şemaları dışladığı için tam yerel arşiv ayrıca pg_dump -Fc ile alındı. Harici dosyalar ayrı kopyalandı. Tam veritabanı soğuk kopyadan açıldı, uygulama bağlantısı engellendi. Ardından aynı yedeğin mantıksal arşivi pg_restore ile temiz veritabanına alındı. Uzlaştırma mantıksal geri yükleme üzerinde tamamlandı.
4. Hesap silme sonlandırma fonksiyonu gerçek SQL ile çağrıldı. KV ön koşulu sentetik şekilde verildi. Bağımsız SQLite veritabanı ile PostgreSQL arasında Worker kodu çalıştı. Yerel taşıma katmanı HTTP yerine psql kullanır. İmha delili ve geri dönüş özeti eski veritabanı kopyasından bağımsız tutuldu.
5. Uygulama bağlantısı pg_hba.conf ve NOLOGIN ile kapatıldı. Eksik, bozuk, eski veya doğrulanmamış kontrol kaydı, kapalı RLS ve tutarsız veri durumlarında açılış engeli kalkmaz. Hatalı RLS halinde SQL geri alındı. Başarılı uzlaştırma sonrasında imha kanıtı ve engel geri yazıldı. Silinen test kimliği tekrar eklenemedi. İkinci hesabın kimliği, oturumu, MFA kayıtları, belirteçleri, başvurusu ve dosyası korundu. Yerel RLS kontrolünde silinen kimlik sıfır, kontrol kimliği bir nesne gördü.

## Sınırlar

Test iki hesap ve bir imha kaydı içindir. Kontrol dosyası yerelde SHA-256 ile doğrulandı. Üretim ölçeğinde imzalı bağımsız kontrol noktası, uzun süre çevrimdışı kalma ve iki deponun birlikte geçmişe alınması bu prova ile doğrulanmadı. Yönetilen Supabase Auth, Storage, Realtime ve REST uçları bu yerel giriş engeline bağlı değildir. Geri yüklenmiş hizmete trafiği açmayın.

Kaynaklar
- https://supabase.com/docs/guides/platform/clone-project
- https://supabase.com/docs/guides/platform/backups
- https://developers.cloudflare.com/workers/configuration/cron-triggers/
