import React, { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Channel } from '../types';
import { t } from '../i18n';
import { FAVOURITES_CHANGED, fetchChannels } from '../services/api';

interface FavouritesBarProps {
  activeChannel: Channel | null;
  onSelect: (channel: Channel) => void;
}

/** Your saved channels under the player, one click away. Hidden until there is at least one. */
export const FavouritesBar: React.FC<FavouritesBarProps> = ({ activeChannel, onSelect }) => {
  const [channels, setChannels] = useState<Channel[]>([]);

  const load = useCallback(() => {
    fetchChannels({ is_favorite: true, sort_by: 'name_asc', page_size: 100 })
      .then(res => setChannels(res.items))
      .catch(() => { /* keep what is shown */ });
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(FAVOURITES_CHANGED, load);
    return () => window.removeEventListener(FAVOURITES_CHANGED, load);
  }, [load]);

  if (channels.length === 0) return null;
  return (
    <section aria-label={t('Favorites')} className="mt-3 flex items-center gap-2 overflow-x-auto pb-1.5">
      <span className="flex items-center gap-1.5 text-xs font-bold text-white flex-shrink-0 pe-1">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
        {t('Favorites')}
      </span>
      {channels.map(ch => (
        <button
          key={ch.id}
          type="button"
          onClick={() => onSelect(ch)}
          aria-pressed={activeChannel?.id === ch.id}
          title={ch.name}
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex-shrink-0 max-w-[180px] transition-colors ${
            activeChannel?.id === ch.id
              ? 'bg-nx-primary/20 border-nx-primary text-white'
              : 'bg-nx-surface border-nx-border text-nx-muted hover:text-white hover:border-nx-primary/50'
          }`}
        >
          <span>{ch.country_flag || '📺'}</span>
          <span className="truncate" dir="auto">{ch.name}</span>
          {ch.status === 'OFFLINE' && <span className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" title={t('Offline')} />}
        </button>
      ))}
    </section>
  );
};
