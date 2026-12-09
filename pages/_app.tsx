import type { AppProps } from 'next/app';
import { Box, ChakraProvider, extendTheme, type ThemeConfig } from '@chakra-ui/react';
import { Prose, withProse } from '@nikolovlazar/chakra-ui-prose';
import Layout from '../components/Layout';
import { CommandPalette } from '../components/CommandPalette';
import { ReactElement, useEffect } from 'react';
import { DefaultSeo } from 'next-seo';
import { useKonamiCode } from '../hooks/useKonamiCode';
import '../styles/terminal.css';
import '../styles/experiments.css';
import '../styles/library.css';

const config: ThemeConfig = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

// Every token resolves to a CSS variable defined in styles/terminal.css, so
// there is no _dark pair here — the variable itself carries the mode, and
// konami mode overrides the same variables.
const semanticTokens = {
  colors: {
    background: 'var(--bg)',
    text: 'var(--text)',
    accent: 'var(--accent)',
    subtle: 'var(--subtle)',
    border: 'var(--border)',
    highlight: 'var(--highlight)',
  },
};

const styles = {
  global: {
    body: {
      bg: 'background',
      color: 'text',
    },
    // Remove blue focus glow globally
    '*:focus': {
      boxShadow: 'none !important',
      outline: 'none !important',
    },
    '*:focus-visible': {
      boxShadow: 'none !important',
      outline: 'none !important',
    },
    'button:focus, a:focus, [tabindex]:focus': {
      boxShadow: 'none !important',
      outline: 'none !important',
    },
  },
};

const components = {
  Divider: { baseStyle: { borderColor: 'subtle' } },
  Tag: {
    variants: { solid: { container: { bg: 'accent', color: 'background' } } },
  },
  Code: {
    baseStyle: {
      fontFamily: 'mono',
      fontSize: 'sm',
    }
  }
};

const theme = extendTheme(
  {
    config,
    semanticTokens,
    styles,
    components,
    fonts: {
      heading: '"JetBrains Mono", "Fira Code", monospace',
      body: '"JetBrains Mono", "Fira Code", monospace',
      mono: '"JetBrains Mono", "Fira Code", monospace',
    },
  },
  withProse({
    baseStyle: {
      'h1, h2, h3, h4, h5, h6': { color: 'text', fontFamily: 'mono' },
      a: { color: 'accent', textDecoration: 'underline', _hover: { opacity: 0.7 } },
      code: { fontFamily: 'mono', color: 'accent', bg: 'transparent' },
    },
  })
);

const getDefaultLayout = (page: ReactElement) => (
  <Layout>
    <Box w="100%" maxW="100%" minW={0}>
      <Prose>{page}</Prose>
    </Box>
  </Layout>
);

export default function App({ Component, pageProps }: AppProps) {
  // Enable Konami code easter egg
  useKonamiCode();

  // Console message for curious devs (only once)
  useEffect(() => {
    console.log(`
╔═══════════════════════════════════════════╗
║  Hey, you opened the console.             ║
║                                           ║
║  I'm Imamatdin. I build things.           ║
║  If you're reading this, we should talk.  ║
║                                           ║
║  → imamatdinsultaniyazov@gmail.com        ║
╚═══════════════════════════════════════════╝
    `);
  }, []);

  return (
    <ChakraProvider theme={theme}>
      <DefaultSeo
        title="Imamatdin Sultaniyazov"
        description="I build things, read a lot, and write to work out what I think."
        canonical="https://imamatdin.com"
        openGraph={{
          type: 'website',
          locale: 'en_US',
          url: 'https://imamatdin.com',
          siteName: 'Imamatdin Sultaniyazov',
        }}
        twitter={{
          handle: '@Imamatdin_S',
          site: '@Imamatdin_S',
          cardType: 'summary_large_image',
        }}
      />
      <CommandPalette />
      {getDefaultLayout(<Component {...pageProps} />)}
    </ChakraProvider>
  );
}
