const basePath = process.env.BASE_PATH || ''

export default function DynamicLogo() {
  return (
    <div role="img" aria-label="Ylang Labs Logo" className="h-10 w-[180px]">
      {(['light', 'dark'] as const).map((theme) => (
        <div
          key={theme}
          className={`h-full bg-contain bg-center bg-no-repeat ${theme === 'light' ? 'dark:hidden' : 'hidden dark:block'}`}
          style={{ backgroundImage: `url("${basePath}/static/images/logo-${theme}.svg")` }}
        />
      ))}
    </div>
  )
}
