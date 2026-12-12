// Environment variables are strings, including the literal "false" on Vercel.
const enabled = (value) => /^(1|true)$/i.test(value?.trim() || '')

module.exports = {
  staticExport: enabled(process.env.EXPORT),
  unoptimized: enabled(process.env.UNOPTIMIZED),
}
