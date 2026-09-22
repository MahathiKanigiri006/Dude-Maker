import { Music, Trophy, Gamepad2, Film, Palette, BookOpen, Camera, Plane, Dumbbell, Utensils, X } from 'lucide-react'
export const IICON = { Music, Sports:Trophy, Gaming:Gamepad2, Movies:Film, Art:Palette, Reading:BookOpen, Photography:Camera, Travel:Plane, Fitness:Dumbbell, Food:Utensils }
export function Pill({ name, i = 0, onRemove }) {
  const Icon = IICON[name] || Music
  return <span className={'pill c' + (i % 4)}><Icon size={15}/>{name}{onRemove && <button onClick={onRemove} aria-label={'Remove ' + name}><X size={13}/></button>}</span>
}
export const Toggle = ({ on, onChange }) => (
  <button role="switch" aria-checked={on} className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)}><span>{on ? 'ON' : 'OFF'}</span><i/></button>
)
export const Waves = () => (
  <svg className="waves" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="wg" x1="0" x2="1"><stop offset="0" stopColor="#b9d1ff"/><stop offset="1" stopColor="#d9bfff"/></linearGradient></defs>
    <path d="M0 90C200 30 380 40 560 80S920 150 1140 100 1360 40 1440 60V160H0Z" fill="url(#wg)" opacity=".55"/>
    <path d="M0 120C240 70 420 90 640 120S1000 140 1200 110 1380 90 1440 100V160H0Z" fill="url(#wg)" opacity=".7"/>
  </svg>
)
export const Google = () => <span className="g-mark">G</span>
