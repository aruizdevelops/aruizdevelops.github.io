/**
 * DGLive tenant manifest.
 * Dark fairway greens. System fonts only — nothing is loaded from a font host.
 */
const tenantConfig = {
  id: 'dglive',
  name: 'DGLive',
  businessType: 'service',
  logo: null,
  theme: {
    palette: {
      mode: 'dark',
      primary: {
        main: '#6FCF4A',
        light: '#A6E89A',
        dark: '#2E7D32',
        contrastText: '#071208',
      },
      secondary: {
        main: '#E4C56A',
        light: '#F0D898',
        dark: '#B8923E',
        contrastText: '#1A1408',
      },
      background: {
        default: '#0B120E',
        paper: '#152019',
      },
      text: {
        primary: '#E7F2EA',
        secondary: '#A8BDAE',
      },
      error: {
        main: '#FF8A8A',
      },
      warning: {
        main: '#E4C56A',
      },
      success: {
        main: '#6FCF4A',
      },
      info: {
        main: '#8FD0A4',
      },
      divider: 'rgba(167, 214, 176, 0.16)',
    },
    typography: {
      fontFamily: 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            padding: '10px 24px',
            fontSize: '0.9rem',
            minHeight: 44,
          },
          containedPrimary: {
            background: 'linear-gradient(135deg, #2E7D32 0%, #6FCF4A 100%)',
            boxShadow: '0 4px 20px rgba(111, 207, 74, 0.28)',
            color: '#071208',
            '&:hover': {
              background: 'linear-gradient(135deg, #256628 0%, #5BB83E 100%)',
              boxShadow: '0 6px 28px rgba(111, 207, 74, 0.36)',
            },
          },
        },
      },
    },
  },
  features: {},
  content: {},
  contact: {},
};

export default tenantConfig;
