const { assetUrl, media } = require('./data/media')

// Legacy image embeds need a still image even though the demos now use MP4.
const legacyDemoPosters = {
  'auto-diagram': 'homescreen.png',
  'davincis-notebook': 'iphone.png',
  'deep-agent-studio': 'main-interface.png',
  'langgraph-react-agent-studio': 'app-1.png',
  'open-deep-research-ui': 'main-interface.png',
  textura: 'app-1.png',
}
const origins = [...new Set(Object.values(media).map((url) => new URL(url).origin))]
const { withContentlayer } = require('next-contentlayer2')

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// You might need to insert additional domains in script-src if you are using external services
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' www.googletagmanager.com www.google-analytics.com;
  style-src 'self' 'unsafe-inline';
  img-src * blob: data:;
  media-src 'self' *.s3.amazonaws.com ${origins.join(' ')};
  connect-src *;
  font-src 'self';
  frame-src giscus.app
`

const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\n/g, ''),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

const { staticExport, unoptimized } = require('./data/build-flags')
const output = staticExport ? 'export' : undefined
const basePath = process.env.BASE_PATH || undefined

/**
 * @type {import('next/dist/next-server/server/config').NextConfig}
 **/
module.exports = () => {
  const plugins = [withContentlayer, withBundleAnalyzer]
  return plugins.reduce((acc, next) => next(acc), {
    output,
    basePath,
    reactStrictMode: true,
    transpilePackages: ['github-slugger'],
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
    images: {
      remotePatterns: [
        ...origins.map((origin) => ({
          protocol: 'https',
          hostname: new URL(origin).hostname,
          pathname: '/ylang/**',
          search: '',
        })),
        {
          protocol: 'https',
          hostname: 'picsum.photos',
        },
      ],
      unoptimized,
    },
    // Preserve existing public links and literal HTML references in MDX.
    async redirects() {
      const routes = { ...media }
      for (const [slug, poster] of Object.entries(legacyDemoPosters)) {
        const base = '/static/images/projects/' + slug
        routes[base + '/demo.gif'] = assetUrl(base + '/' + poster)
      }
      // This published diagram used a working filename before the Blob migration.
      const gemma = '/static/images/blogs/gemma-4-open-models-edge-agent-workflows'
      routes[gemma + '/source-artwork.png'] = assetUrl(gemma + '/gemma-4-deployment-ladder.png')
      return Object.entries(routes).map(([source, destination]) => ({
        source,
        destination,
        permanent: false,
      }))
    },
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: securityHeaders,
        },
      ]
    },
    webpack: (config, options) => {
      config.module.rules.push({
        test: /\.svg$/,
        use: ['@svgr/webpack'],
      })

      return config
    },
  })
}
