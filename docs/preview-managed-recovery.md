# ROTAPARK | Yönetilen Preview erişim provası | 16 Aralık 2026

8597c56 dağıtımı 62a76870 olarak doğrulandı. D1 durumu 10.58.43 Türkiye saatinde verified, toplam 1, eşleşen 1, bekleyen 0. Önceki 10.42.44 kurtarmasından sonraki zamanlanmış olaylar görüldü.

## Yalıtılmış sentetik test

İkinci proje oluşturma talebi aktif ücretsiz proje sınırında reddedildi. Çalışan veritabanının üzerine geri yükleme yapılmadı. Sadece iki yeni sentetik hesap, özel bir test tablosu, bir özel bucket ve yalnız bu iki kimliğe ayrılmış geçici RLS politikaları kullanıldı. Fiziksel klon veya tam mantıksal proje geri yüklemesi yapılmadı.

- Başlangıçta iki parola girişi HTTP 200, REST üzerinden her kullanıcıya bir satır, iki dosyaya sahipleriyle başarılı yazma ve okuma, özel Realtime kanalına katılım başarılı.
- Karantina ile iki hesapta yeni parola girişi user_banned, yenileme refresh_token_not_found ve mevcut Auth kullanıcısı session_not_found. Eski JWT ile REST sıfır satır, özel Realtime kanalına yeni katılım reddedildi. Önceden bağlı soketin zorla kesilmesi doğrulanmadı.
- Hatalı özet ve altı dakikalık eski doğrulama ile kilit açılmadı. Doğrulama girdisi test için bağımsız hesaplandı. Canlı D1 ile otomatik açılış bağlantısı test edilmedi. Yalnız sentetik uygulama tablosu kopyasından kontrol satırı geri alındı. Silinen hesap giriş yapamadı. Kontrol hesabı yeni oturumla REST, Storage ve Realtime erişimi aldı. Önceki oturum REST ve yeni Realtime katılımında yetkisiz kaldı.
- Açık risk. Eski özel Storage URL'si karantinada ve silmenin hemen ardından HTTP 200, cf-cache-status HIT ile sentetik içerik döndürdü. Yeni sorgu parametresiyle istekler 400 döndü. 11.23.11 Türkiye saati itibarıyla ilk URL de 400 döndü. Bu ölçüm evrensel bir önbellek süresi vermez. Ücretli temizleme yapılmadı.
- ops/preview/protected-read.mjs yalnızca izole geri yükleme için sunucu taraflı yardımcıdır. Canlı Auth denemesinde eski oturum 401, dosya okuyucu çağrısı sıfır. Yeni oturum 200, deneme okuyucusu bir kez çalıştı. Bu adımda sentetik doğrulama ve içerik kullanıldı. D1 karşılaştırması ve yanıtın ortasında oturum iptali ayrıca yerel SQLite üzerinde node --test tests/preview-read-gate.mjs ile sınandı. Yardımcı doğrudan Storage URL'lerini korumaz. Gerçek kullanıcılar için devreye alınmadı.
- Son durumda test hesapları, kimlikler, oturumlar, yenileme belirteçleri, nesneler, bucket, deneme tablosu, şeması ve test politikaları kaldırıldı. Önceki imha kanıtı ve engel korundu.

## Yayına geçiş engelleri

Yönetilen tam geri yükleme, taze bağımsız kanıta bağlı zorunlu servis açılışı, daha önce bağlı Realtime istemcileri ve önbellekteki özel içeriklerin iptali açık. Korunan içerik için doğrudan istemci okumasını kapatmak ve oturum ile kanıtı her okumada denetleyen sunucu yolunu doğrulamak gerekir. İkinci projeye izin verilse de boş ücretsiz kota yok. Ücretli işlem yapılmadı.

## Önizlemede doğrudan Supabase erişimi

`c371f7c` tabanında ve yalnız `rotapark-preview` projesinde Data API için veritabanı ön denetimi eklendi. Kimliği doğrulanmış çağrıda JWT oturumunun doğru, geçerli Auth satırıyla eşleşmesi ve hesap için etkin geri yükleme engeli bulunmaması gerekiyor. Geçerli oturumla doğrudan RPC `200`, çıkışla iptal edilen aynı oturumla `403` ve `42501` döndürdü. Ön denetimin kendi RPC adresi `404` döndürdü. Kişisel veri içermeyen kamusal RPC `200` kaldı. Sentetik hesap, kimlik, oturum ve yenileme kaydı kalıntıları `0/0/0/0` olarak doğrulandı. Kaynak regresyonunda 183/183 Node testi, JavaScript söz dizimi ve CSV şema kontrolü geçti.

İmha özeti Auth kullanıcısı eklenirken veya kimliği değiştirilirken ve oturum yazılırken denetleniyor. Önceki fixture etiketi kaldırılmış olsa da sentetik geri yükleme reddedildi. Storage nesne ve bucket erişimi ile Realtime mesajları için `anon` ve `authenticated` rollerine kısıtlayıcı politikalar eklendi. Envanterde Storage bucket/nesne ve uygulamaya ait Realtime yayın tablosu yoktu. RP-8 zamanlayıcı ve imha tanığı RPC izinleri korundu. Data API ön denetimi API’ye açılmayan bir şemada çalışıyor. Uygulama sırası `20261218080419` ve `20261218081825`. [İlk migration](../ops/preview/direct-access.sql) · [Özel şema migration’ı](../ops/preview/direct-access-private-hook.sql) · [Geri alınan sentetik doğrulama](../ops/preview/direct-access-test.sql) · [Geri alma SQL’i](../ops/preview/direct-access-rollback.sql)

Doğrudan Data API ön denetimi mevcut Supabase oturumunu ve aynı veritabanındaki imha defterini kullanır. Bağımsız D1 güncelliği, tam yönetilen geri yükleme sonrası açılış, daha önce bağlanmış WebSocket’lerin kapatılması ve daha önce önbelleğe alınan imzalı URL’lerin iptali hâlâ doğrulanmalıdır. Yayın kapısı açıktır. Bu çalışma çalışan Preview’a yedek dönmedi. [Takip kaydı](https://github.com/OrhanDurmus/PARKIQ/issues/389)

### Bağımsız D1 kanıtı ve geri alma provası

Dal Preview’unda tarayıcı yönetim RPC’leri izinli bir liste üzerinden aynı kökenli Pages geçidine gider. Pages birincil D1’deki tamamlanmış kayıtları Supabase tanığıyla karşılaştırır. Sunucu, karşılaştırılan kayıtların SHA-256 özetini ve mevcut D1 sunucu kanıtını Supabase’e iletir. Tarayıcıdan sağlanan kanıt başlıkları aktarılmaz. SQL ön denetimi oturumu doğrular ve sorgudan hemen önce Supabase tanığının özetini yeniden hesaplar. Etkinleştirildiğinde geçerli oturum belirteci tek başına doğrudan kimlikli Data API erişimi sağlamaz. [Etkinleştirme SQL’i](../ops/preview/direct-d1-proof.sql)

SQL’i etkinleştirmeden önce dal Preview’unda yetkili oturumla yönetim RPC’sinin ve RP-8 takip yolunun yeni Pages kodundan geçtiği gözlenmeli. Doğrudan Supabase çağrıları geçerli sentetik oturumla yetki hatası verirken bu iki yol çalışmalıdır. Bu koşul tamamlanmadan çalışan Preview’u kapatabilecek bir rol değişikliği uygulanmaz. Data API ön denetimi yönetilen GoTrue Auth veya Realtime WebSocket bağlantılarını yönetmez.

Boş ve geçici PostgreSQL örneğinde yalnız sentetik verilerle eksik, yanlış ve eşleşen D1 kanıtı sınandı. Yeni ve `f4b7ec9` geri alma betikleri çalıştırıldı. Önceki SQL kapısı geri geldi ve sentetik kontrol kaydı ile imha özeti korundu. [Yeni kapının geri alma SQL’i](../ops/preview/direct-d1-proof-rollback.sql) · [Önceki kapının geri alma SQL’i](../ops/preview/direct-access-rollback.sql)

Preview envanterinde Storage bucket ve nesne, uygulama Realtime yayın tablosu ve uygulama SQL yayıncısı sayıları sıfır. Eski soketin sağlayıcı tarafından kapatılması ayrıca doğrulanmadı. Mevcut taşıma provasında eski bağlantıya yalnız içeriksiz yenileme bildirimi gönderilebiliyor. AES-GCM ile şifrelenmiş nesne yüklenirken oturum iptal edilirse ya da D1 kapanırsa sunucu anahtarı okumadan boş yanıt döndürüyor. Mevcut imzalı URL daha önce açık metin önbelleğe aldıysa sağlayıcı önbelleği uygulama tarafından geri çağrılamaz. Bu sonuçlar canlı yayın ve yönetilen geri yükleme kabulü vermez. [Özel içerik taşıma kanıtı](preview-transport.md)
