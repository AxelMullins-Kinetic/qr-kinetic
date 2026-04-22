import { LOGOS, type Logo } from '../lib/logos';

interface Props {
  selected: Logo | null;
  onSelect: (logo: Logo | null) => void;
}

export default function LogoSelector({ selected, onSelect }: Props) {
  return (
    <div className="flex gap-2 flex-wrap mb-2.5">
      {LOGOS.map((logo) => {
        const isActive = selected?.id === logo.id;
        return (
          <button
            key={logo.id}
            type="button"
            title={logo.name}
            onClick={() => onSelect(isActive ? null : logo)}
            className={[
              'w-[52px] h-[52px] rounded-[10px] border-2 cursor-pointer overflow-hidden bg-black',
              'flex-shrink-0 flex items-center justify-center transition-all duration-200',
              isActive
                ? 'border-[#F15A24] shadow-[0_0_0_2px_rgba(241,90,36,0.35)]'
                : 'border-white/10 hover:border-[#F15A24] hover:scale-[1.08]',
            ].join(' ')}
          >
            <logo.Component width={38} height={38} />
          </button>
        );
      })}
    </div>
  );
}
