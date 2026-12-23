import type { Metadata } from 'next';
import SmartImage from '@/components/SmartImage';
import { team } from '@/data/team';
import { slugId } from '@/lib/slug';

export const metadata: Metadata = {
  title: 'Team | Agile Lens',
  description: 'Meet the team behind Agile Lens — architects, technologists, performers, and storytellers building the future of immersive experiences.',
};


function PersonCard({ name, role, bio, photo }: { name: string; role: string; bio: string; photo: string | null }) {
  const words = name.split(' ').filter(n => !n.startsWith('('));
  const initials = words.length === 1 ? words[0].slice(0, 2).toUpperCase() : words.map(n => n[0]).join('');

  return (
    <div id={slugId(name)} className="scroll-mt-24 target:border-pink group p-6 rounded-xl border border-border bg-surface hover:border-pink/40 transition-all">
      {photo ? (
        <div className="w-20 h-20 rounded-full overflow-hidden border border-border mb-4">
          <SmartImage src={photo} alt={name} sizes="80px" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink/20 to-purple/20 border border-border flex items-center justify-center text-xl font-bold text-pink mb-4">
          {initials}
        </div>
      )}
      <h3 className="text-lg font-bold">{name}</h3>
      <div className="text-sm text-pink mb-3">{role}</div>
      {bio && <p className="text-sm text-muted leading-relaxed">{bio}</p>}
    </div>
  );
}

const founders = team.filter(p => p.row === 0);
const restByRow = team.filter(p => p.row > 0).reduce((acc, person) => {
  if (!acc[person.row]) acc[person.row] = [];
  acc[person.row].push(person);
  return acc;
}, {} as Record<number, typeof team>);
const restRowKeys = Object.keys(restByRow).map(Number).sort((a, b) => a - b);

export default function TeamPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-black mb-4">Our Team</h1>
        <p className="text-lg text-muted max-w-2xl mx-auto">
          Architects, technologists, performers, and storytellers — building the future of immersive experiences.
        </p>
      </div>

      <h2 className="text-2xl font-bold mb-8 gradient-text">Founders</h2>
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        {founders.map(p => (
          <PersonCard key={p.name} name={p.name} role={p.role} bio={p.bio} photo={p.photo} />
        ))}
      </div>

      <h2 className="text-2xl font-bold mb-8 gradient-text">Team</h2>
      <div className="space-y-6">
        {restRowKeys.map(rowKey => (
          <div key={rowKey} className="grid md:grid-cols-3 gap-6">
            {restByRow[rowKey].map(p => (
              <PersonCard key={p.name} name={p.name} role={p.role} bio={p.bio} photo={p.photo} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
