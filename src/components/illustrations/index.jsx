export function Waves({
  className = ''
}) {
  if (className.includes('auth-top-wave')) return <svg className={`waves ${className}`} viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="auth-top-mint" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c5ecdf" stopOpacity=".8" /><stop offset=".55" stopColor="#dff5ec" stopOpacity=".6" /><stop offset="1" stopColor="#b6e6d4" stopOpacity=".7" /></linearGradient>
    </defs>
    <path fill="url(#auth-top-mint)" d="M0 0H1440V76C1190 12 1068 66 846 132C570 214 302 172 0 72Z" />
    <path fill="#bde9d9" fillOpacity=".32" d="M0 0H1440V32C1160-12 1000 30 798 91C514 176 240 114 0 42Z" />
  </svg>;
  if (className.includes('auth-bottom-wave')) return <svg className={`waves ${className}`} viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="auth-bottom-mint" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d2f1e5" /><stop offset="1" stopColor="#a9dfcb" /></linearGradient>
    </defs>
    <path fill="#e0f5ec" d="M0 62C230 2 420 154 700 96S1190 16 1440 76V180H0Z" />
    <path fill="url(#auth-bottom-mint)" fillOpacity=".8" d="M0 110C248 56 432 172 736 126S1200 70 1440 120V180H0Z" />
    <path fill="#b5e7d5" fillOpacity=".5" d="M0 146C252 106 458 178 760 152S1180 118 1440 150V180H0Z" />
  </svg>;
  return <svg className={`waves ${className}`} viewBox="0 0 800 180" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="wave-mint" x2="0" y2="1"><stop stopColor="#b5eadc" /><stop offset="1" stopColor="#e6f8f2" /></linearGradient></defs>
    <path fill="#e0f7ef" d="M0 30C160 30 210 155 390 100S650 25 800 85V180H0Z" />
    <path fill="#c9f0e4" d="M0 115C170 45 250 170 440 130S665 80 800 135V180H0Z" />
    <path fill="url(#wave-mint)" d="M0 160C175 175 255 120 400 150S665 180 800 145V180H0Z" />
  </svg>;
}
export function DocumentArt({
  type = 'camera'
}) {
  return <svg className="document-art" viewBox="0 0 180 180" aria-hidden="true">
    <circle cx="90" cy="90" r="84" fill="#e4f7f1" />
    {type === 'camera' && <g fill="none" stroke="#008957" strokeWidth="5" strokeLinecap="round"><path d="M27 52V35q0-8 8-8h17M128 27h17q8 0 8 8v17M27 128v17q0 8 8 8h17M128 153h17q8 0 8-8v-17" /></g>}
    <path d="M61 44h44l25 25v65q0 7-7 7H61q-7 0-7-7V51q0-7 7-7Z" fill="#fff" stroke="#708d93" strokeWidth="3" />
    <path d="M68 65h30M68 79h45M68 93h45M68 107h27" stroke="#708d93" strokeWidth="3" strokeLinecap="round" />
    <circle cx="129" cy="130" r="29" fill="#00925e" stroke="#fff" strokeWidth="5" />
    {type === 'error' ? <path d="m119 120 20 20m-20 0 20-20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /> : <g fill="none" stroke="#fff" strokeWidth="3"><path d="m113 121 5-6h8l4 6h13v20h-30Z" /><circle cx="128" cy="130" r="6" /></g>}
  </svg>;
}
export function PharmacyArt() {
  return <svg className="pharmacy-art" viewBox="0 0 180 160" aria-hidden="true">
    <defs><linearGradient id="store-green" x2="0" y2="1"><stop stopColor="#69d4af" /><stop offset="1" stopColor="#00915b" /></linearGradient><filter id="store-shadow"><feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#00764a" floodOpacity=".18" /></filter></defs>
    <ellipse cx="90" cy="78" rx="82" ry="73" fill="#e5f8f1" />
    <g filter="url(#store-shadow)" stroke="#008a59" strokeWidth="4" strokeLinejoin="round">
      <path d="M37 59h107v77H37Z" fill="#fff" />
      <path d="M29 62 40 29h99l13 33" fill="url(#store-green)" />
      <path d="m61 29-6 33m26-33-2 33m25-33 3 33m20-33 8 33" fill="none" />
      <path d="M29 62q0 18 17 12 8-3 9-12 0 18 13 13 10-2 11-13 0 18 14 13 12-2 14-13 0 18 15 13 11-3 13-13 2 17 17 10V62" fill="url(#store-green)" />
    </g>
    <path d="M82 88h17v14h14v17H99v14H82v-14H68v-17h14Z" fill="#00965d" transform="translate(10 15) scale(.8)" />
  </svg>;
}
export function TrashArt() {
  return <svg className="trash-art" viewBox="0 0 180 180" aria-hidden="true"><circle cx="82" cy="100" r="65" fill="#e0f6ef" /><g fill="none" stroke="#007a50" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M48 78h68M69 76V64q0-5 6-5h17q6 0 6 5v12M57 86l4 60h42l5-60M74 93v35m15-35v35M116 38l4-18m12 30 12-18m-6 32 19-7" /></g></svg>;
}
