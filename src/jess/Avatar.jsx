import { useId } from 'react'
import './jess.css'

// Jess, a little card reader: big eyes, round cheeks, a knotted headscarf,
// hoops and a shawl. Every mood is a class on the same drawing, so she goes
// from one to the next without being replaced.
export default function Avatar({ mood = 'awake', size = 44 }) {
  const id = useId()
  const fill = name => `url(#${id}${name})`
  return <svg className={'jess-svg is-' + mood} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <clipPath id={id + 'clip'}><path d="M0-10h120v82h-13a47 47 0 0 1-94 0H0Z"/></clipPath>
      <radialGradient id={id + 'night'} cx=".5" cy=".35" r=".75"><stop offset="0" stopColor="#7a4358"/><stop offset="1" stopColor="#38192a"/></radialGradient>
      <linearGradient id={id + 'scarf'} x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stopColor="#ff6f7d"/><stop offset="1" stopColor="#c02a4c"/></linearGradient>
      <radialGradient id={id + 'skin'} cx=".5" cy=".4" r=".65"><stop offset="0" stopColor="#ffd9b8"/><stop offset="1" stopColor="#efb48d"/></radialGradient>
      <linearGradient id={id + 'eye'} x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stopColor="#2a130f"/><stop offset="1" stopColor="#9a5230"/></linearGradient>
      <linearGradient id={id + 'hair'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b1d1a"/><stop offset="1" stopColor="#6b3828"/></linearGradient>
    </defs>
    <circle className="frame" cx="60" cy="72" r="46" fill={fill('night')}/>
    <g className="sky" fill="#ffe3a8"><path d="m27 58 1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200Z"/><path d="m95 48 .9 2.300 2.300.9-2.300.9-.9 2.300-.9-2.300-2.300-.9 2.300-.9Z"/></g>
    <g clipPath={fill('clip')}><g className="figure">
      <g className="torso">
        <path fill="#eab08a" d="M53 90h14v12H53z"/>
        <path fill="#2b8f88" d="M22 124c1-19 13-26 27-28l11 9 11-9c14 2 26 9 27 28Z"/>
        <path fill="#efb48d" d="M50 95.500 60 107l10-11.500-4-2.500H54Z"/>
        <g fill="none" strokeLinecap="round"><path stroke="#8fe3d2" strokeWidth="2.200" strokeDasharray=".1 4.600" d="M29 113c5-9 11-12 20-14l11 11.500L71 99c9 2 15 5 20 14"/><path stroke="#ffd56e" strokeWidth="1.700" d="M51.500 95c2 6 5 8.500 8.500 8.500s6.500-2.500 8.500-8.500"/></g>
        <path fill="#ffd56e" d="M63 102a4 4 0 1 0 .7 5.300 3.200 3.200 0 1 1-.7-5.300Z"/>
      </g>
      <g className="head">
        <g className="tails" fill={fill('scarf')}><path d="M86 52c9 1 14 8 13 18-7-2-13-8-16-14Z"/><path d="M85 50c8-5 15-4 19 2-5 5-12 6-18 3Z"/></g>
        <path className="hair" fill={fill('hair')} d="M33 50c-7 8-6 17-4 24 1 6-4 9-2 16 2 6 9 8 14 4l4-34Zm54 0c7 8 6 17 4 24-1 6 4 9 2 16-2 6-9 8-14 4l-4-34Z"/>
        <path fill={fill('skin')} d="M60 37c18 0 28.500 11 28.500 26.500C88.500 81 76 91.500 60 91.500S31.500 81 31.500 63.500C31.500 48 42 37 60 37Z"/>
        <g className="cheeks" fill="#ff8d86"><ellipse cx="41" cy="76.500" rx="5.600" ry="3.700"/><ellipse cx="79" cy="76.500" rx="5.600" ry="3.700"/></g>
        <g className="gaze">
          <g className="eyes">
            {[47.500, 72.500].map(x => <g key={x}>
              <ellipse cx={x} cy="67" rx="6" ry="7.300" fill={fill('eye')}/>
              <circle cx={x - 1.900} cy="63.700" r="2.500" fill="#fff"/><circle cx={x + 2.200} cy="69.800" r="1.250" fill="#fff" opacity=".9"/>
            </g>)}
            <path fill="none" stroke="#2a130f" strokeWidth="1.900" strokeLinecap="round" d="M41.500 62.500q-1.900-.7-2.900-2.500M43.300 60.200q-1.300-1-1.700-2.600M78.500 62.500q1.900-.7 2.900-2.500M76.700 60.200q1.300-1 1.700-2.600"/>
          </g>
          <path className="lids" fill="none" stroke="#2a130f" strokeWidth="2.300" strokeLinecap="round" d="M41.500 67.500q6 4.700 12 0M66.500 67.500q6 4.700 12 0"/>
          <path className="glad" fill="none" stroke="#2a130f" strokeWidth="2.500" strokeLinecap="round" d="M41.500 69q6-7 12 0M66.500 69q6-7 12 0"/>
          <path fill="none" stroke="#d8906b" strokeWidth="1.700" strokeLinecap="round" d="M59 74.200q1 .9 2 0"/>
          <path className="smile" fill="none" stroke="#a63d3f" strokeWidth="2.100" strokeLinecap="round" d="M55 79.300q5 4.300 10 0"/>
          <path className="laugh" fill="#a5323f" d="M54 78.500q6 2 12 0-.8 7.700-6 7.700t-6-7.700Z"/>
          <ellipse className="hush" cx="60" cy="81" rx="2.100" ry="1.700" fill="#a5323f"/>
        </g>
        <path fill={fill('hair')} d="M32 61c0-9 6-15 14-17 6 1 13 1 20-1 9 1 21 6 22 18 2-15-8-27-28-27S30 46 32 61Z"/>
        <g className="brows" fill="none" stroke="#4a251d" strokeWidth="2" strokeLinecap="round"><path d="M43.500 56q3.500-2.300 7-1.200"/><path d="M69.500 54.800q3.500-1.100 7 1.200"/></g>
        <path fill={fill('scarf')} d="M30 55c-2.500-20 9-30.500 30-30.500S92.500 35 90 55c-7-9-17-12.500-30-12.500S37 46 30 55Z"/>
        <g fill="#ffe3a8"><circle cx="43" cy="37" r="1.700"/><circle cx="54" cy="31" r="1.700"/><circle cx="67" cy="33.500" r="1.700"/><circle cx="78" cy="39.500" r="1.700"/><path d="m60.500 35.500 1 2.400 2.400 1-2.400 1-1 2.400-1-2.400-2.400-1 2.400-1Z"/></g>
        <path fill="none" stroke="#ffd56e" strokeWidth="2.100" strokeLinecap="round" d="M30.300 54.500C37 46 47 42.500 60 42.500s23 3.500 29.700 12"/>
        <g className="coins" fill="#ffd56e"><circle cx="36.500" cy="50.800" r="2.500"/><circle cx="44" cy="47" r="2.500"/><circle cx="52" cy="45" r="2.500"/><circle cx="60" cy="44.500" r="2.900"/><circle cx="68" cy="45" r="2.500"/><circle cx="76" cy="47" r="2.500"/><circle cx="83.500" cy="50.800" r="2.500"/></g>
        <circle cx="87" cy="52" r="4.200" fill="#d53b58"/>
        <g className="hoops" fill="none" stroke="#ffd56e" strokeWidth="2.600"><circle cx="31.500" cy="83.500" r="5.500"/><circle cx="88.500" cy="83.500" r="5.500"/></g>
        <circle className="bubble" cx="66" cy="77" r="4.500"/>
      </g>
      <g className="hand"><path fill="#2b8f88" d="M12 124c0-9 3-15 8-18l9 4c-1 6-3 10-4 14Z"/><path fill="#ffd0ab" stroke="#e2a27c" strokeWidth="1" d="M19 107c-5-3-7-9-6-15 .3-2 3-2 3.300 0l.7 4-.3-7c0-2.300 3.200-2.300 3.400 0l.6 6.500.9-6.500c.4-2.200 3.400-1.800 3.300.4l-.4 7 1.700-4c.9-2 3.700-1 3.100 1.200-1.200 5.400-2.500 11-4.300 14.400Z"/></g>
    </g></g>
    <g className="idea">
      <path className="rays" d="M60-6v-5M48-1.500l-3.700-3.500M72-1.500l3.700-3.500M44 8.500h-5M76 8.500h5"/>
      <path className="glass" d="M60-2.500c6 0 10 4.200 10 9.300 0 4-2.700 5.600-3.400 8.700H53.400C52.700 12.400 50 10.800 50 6.800c0-5.100 4-9.300 10-9.300Z"/>
      <path className="base" d="M55.500 18.500h9M57.500 21.700h5"/>
    </g>
    <g className="cards">{[0, 1, 2].map(i => <rect key={i} x="-5" y="-8" width="10" height="16" rx="2"/>)}</g>
    <g className="snores"><path d="M92 32h8l-8 9h8"/><path d="M106 16h6l-6 7h6"/></g>
  </svg>
}
