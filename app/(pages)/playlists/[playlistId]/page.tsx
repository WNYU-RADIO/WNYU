import { ChevronLeftIcon } from '@heroicons/react/24/solid';
import Link from 'next/link';
import ArchivePlayer from '@/app/components/ArchivePlayer';
import { fetchWnyu } from '@/app/server-api';
import { trimSpinitronDescriptionString } from '@/app/utils';
import { client } from '@/sanity/lib/client';
import type { Persona, Playlist, SpinsResponse } from '@wnyu/spinitron-sdk';

type PlaylistParams = Promise<{ playlistId: string }>;

const IS_ARCHIVE_BLOCKED_QUERY =
  'count(*[_type == "blockedArchive" && playlistId == $playlistId && active != false]) > 0';

export default async function Page({ params }: { params: PlaylistParams }) {
  const { playlistId } = await params;
  const encodedPlaylistId = encodeURIComponent(playlistId);

  const [playlist, spins, isArchiveBlocked] = await Promise.all([
    fetchWnyu<Playlist>(`playlists/${encodedPlaylistId}`),
    fetchWnyu<SpinsResponse>(
      'spins',
      new URLSearchParams({ playlist_id: playlistId, count: '100' }),
    ),
    client.fetch<boolean>(
      IS_ARCHIVE_BLOCKED_QUERY,
      { playlistId },
      { next: { revalidate: 60 } },
    ),
  ]);
  const persona = await fetchWnyu<Persona>(`personas/${playlist.persona_id}`);

  return (
    <div className="pt-4 md:flex md:items-start">
      <div className="md:w-1/2">
        <div className="z-10 p-4 md:top-20">
          <div className="mb-2 flex items-center gap-x-2">
            <Link href={`/schedule/${playlist.show_id}`} className="md:block">
              <ChevronLeftIcon className="mr-6 h-6 w-6" />
            </Link>
            <p>{new Date(playlist.start).toDateString()}</p>
          </div>
          <h1 className="mb-3 mt-7 break-words md:pb-4">{playlist.title}</h1>
          <p className="pt-4">{`hosted by ${persona.name}`}</p>
          <p>
            {new Date(playlist.start).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: 'numeric',
              hour12: true,
              timeZone: 'America/New_York',
            })}
            {' - '}
            {new Date(playlist.end).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: 'numeric',
              hour12: true,
              timeZone: 'America/New_York',
            })}
          </p>
          <p className="mt-4 hidden md:block">
            {trimSpinitronDescriptionString(playlist.description)}
          </p>
          {isArchiveBlocked && (
            <div className="mt-6 border border-black p-4 text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-black">
                Broadcast Archive Unavailable
              </p>
            </div>
          )}
          {!isArchiveBlocked && playlist.start && (
            <div className="mt-6 md:block">
              <ArchivePlayer
                durationSeconds={playlist.duration}
                showStartTimeUTC={playlist.start}
              />
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col p-4 md:w-1/2 md:px-20">
        {spins.items.toReversed().map((spin, index) => (
          <div className="mx-2 flex gap-x-2 pb-4" key={spin.id}>
            <p>{index + 1}.</p>
            <p>
              {`${spin.song} - ${spin.artist}, ${spin.release} (${spin.label}) ${spin.released}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
