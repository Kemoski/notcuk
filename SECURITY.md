# Güvenlik

## Tasarım gereği

- **Sunucu yok, hesap yok, ağ yok.** Notçuk tamamen çevrimdışıdır. Release sürümünde
  `INTERNET` izni bile yoktur; uygulama hiçbir veriyi cihaz dışına gönderemez.
- **Veriler yalnızca cihazda.** Görevler uygulamanın özel SQLite veritabanında durur.
  Android'in otomatik bulut yedeği kapalıdır (`allowBackup=false`); yedek yalnızca
  kullanıcının kendi başlattığı JSON dışa aktarmayla alınır.
- **Gizli anahtar yok.** Kodda API anahtarı, token ya da parola yoktur. Release imza
  anahtarı repoda değil, geliştiricinin makinesinde (`~/.gradle/gradle.properties`)
  durur; bu bilgiler yoksa proje debug anahtarıyla derlenir.

## Dışarıdan gelen girdiler

| Girdi                                                            | Önlem                                                                                                                                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `notcuk://` bağlantıları (başka uygulama / web sayfası açabilir) | Parametreler doğrulanır; geçersiz gün ya da id ekranı çökertmez. Hiçbir bağlantı kullanıcı onayı olmadan veri değiştirmez.                                                                             |
| JSON yedek dosyası                                               | 5 MB sınırı; tüm alanlar tip **ve** içerik olarak doğrulanır (gün, saat, hatırlatma, sticker, uzunluk, benzersiz id). Geri yükleme onay ister ve tek transaction'dır: hata olursa hiçbir şey silinmez. |
| Bildirim düğmeleri                                               | Yalnızca uygulamanın kendi kurduğu bildirimlerden gelir; işlem tekrar gelse de sonuç değişmez.                                                                                                         |
| SQL                                                              | Tüm sorgular Drizzle ORM ile parametrelidir.                                                                                                                                                           |

## Açık bildirme

Bir güvenlik açığı bulursan lütfen herkese açık issue yerine GitHub'daki
**Security → Report a vulnerability** (özel bildirim) özelliğini kullan.
