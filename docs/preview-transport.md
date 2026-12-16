# ROTAPARK Preview • 16 Aralık 2026 • Özel içerik taşıma provası

Yalnızca iki sentetik hesap ve yalıtılmış özel kanal kullanıldı. Mevcut Preview veritabanının üzerine yedek dönülmedi.

- İlk bağlantıda iki özel WebSocket aboneliği başarılı oldu. Oturum iptalinden sonra eski bağlantı eski kanaldaki zararsız deneme sinyalini alabildi. Karantinada yayın çağrısı false döndü. Yeni özel kanala yetkili hesap katıldı, iptal edilmiş hesap reddedildi. Yeni kanaldaki yenileme sinyali yalnızca yetkili bağlantıda gözlendi. Bu işlem eski soketi sunucu tarafından sonlandırmaz.
- Özel Storage dosyası yüklemeden önce AES-GCM ile şifrelendi. Sunucu anahtarı geçici test dizinindeydi. Geçerli oturumda dosya açıldı. Oturum iptalinden sonra aynı adres HTTP 200 ve aynı şifreli baytları döndürdü. Açık metin bulunmadı. Auth doğrulaması 403, okuma denetimi 401, anahtar okuma sayısı sıfır oldu. Test için doğrulama noktası yerelde üretildi. Gerçek D1 otomatik açılış izni olarak bağlanmadı.
- Yerel testler için node --test tests/restore-transport.mjs komutu kullanıldı. Yanlış kullanıcı, nesne yolu, dönem, değiştirilmiş içerik ve iptal edilen oturum denendi.
- Dosya ve özel bucket silindi. Prova modülü uygulamada etkin değil. Canlı kullanım için her yayıncının aynı kilide uyması, yeni kanal adının sunucuda seçilmesi, eski kanallara yayın yapılmaması, güvenli anahtar yönetimi ve doğrudan açık metin erişiminin önlenmesi gerekiyor. Daha önce açık metin olarak önbelleğe alınmış yanıtları bu yöntem geri çekmez.
