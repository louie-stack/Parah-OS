module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter','system-ui','sans-serif'],
        mono: ['"JetBrains Mono"','ui-monospace','monospace'],
      },
      colors: {
        ink:  { 950:'#0a0a0b',900:'#0d0d0e',850:'#111112',800:'#161617',750:'#1b1b1d',700:'#232325',600:'#2c2c2f',500:'#3a3a3d' },
        fog:  { DEFAULT:'#9d9d9b', bright:'#cfcfcd', dim:'#6c6c6b', faint:'#474746' },
        line: '#272729',
        paper:'#fafafa',
        blue: { DEFAULT:'#2f6bff', 500:'#2f6bff', 600:'#2357e0', 400:'#6aa0ff', dim:'#1b2c5e' },
      }
    }
  }
}
