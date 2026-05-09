# Como mandar o NightFall OS para Android

## Caminho mais simples: PWA instalavel

O app ja esta preparado como PWA, com `manifest.webmanifest`, `service-worker.js` e icone.

Para sua mae instalar:

1. Publique esta pasta em um servico com HTTPS, como Netlify, Vercel, GitHub Pages ou Cloudflare Pages.
2. Abra o link no Chrome do Android.
3. No menu do Chrome, toque em "Adicionar a tela inicial" ou "Instalar app".
4. O NightFall OS vai abrir como aplicativo, em tela cheia, com icone proprio.

Observacao: para instalar como PWA no celular, precisa ser um link HTTPS. O `http://127.0.0.1:4173` funciona so nesta maquina.

## Caminho APK

Tambem da para empacotar como APK usando Android Studio, Capacitor, Bubblewrap ou PWA Builder.

Nesta maquina nao ha Java/Gradle instalados agora, entao nao consegui gerar o APK localmente. Com o Android Studio instalado, o app pode ser colocado dentro de um WebView ou convertido a partir da PWA.

Para enviar por WhatsApp, o APK costuma ser mais direto, mas o Android pode mostrar aviso de seguranca por ser instalacao fora da Play Store.
