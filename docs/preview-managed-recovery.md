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
