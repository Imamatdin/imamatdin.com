import { Html, Head, Main, NextScript } from "next/document";
import { ColorModeScript } from "@chakra-ui/react";
import Script from "next/script";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="view-transition" content="same-origin" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="true"
        />
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap"
          as="style"
        />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-M61FCSRJR9"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', 'G-M61FCSRJR9');
        `}
        </Script>
      </Head>
      <body>
        {/* Applies the saved mode before first paint (?mode= overrides it for a
            shareable link). Visitors from before the three modes keep night if
            Chakra had them on dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var valid=function(m){return m==='noon'||m==='candle'||m==='night'};var m;try{var q=new URLSearchParams(location.search).get('mode');var saved=localStorage.getItem('site-mode');m=valid(q)?q:valid(saved)?saved:localStorage.getItem('chakra-ui-color-mode')==='dark'?'night':'noon'}catch(e){m='noon'}document.documentElement.setAttribute('data-mode',m);try{localStorage.setItem('chakra-ui-color-mode',m==='night'?'dark':'light')}catch(e){}})()`,
          }}
        />
        <ColorModeScript initialColorMode="light" />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
