import { defineField, defineType } from 'sanity';

export const blockedArchiveType = defineType({
  name: 'blockedArchive',
  title: 'Blocked Broadcast Archive',
  type: 'document',
  fields: [
    defineField({
      name: 'playlistId',
      title: 'Playlist ID',
      type: 'string',
      description: 'The numeric ID from /playlists/[playlistId].',
      validation: (Rule) =>
        Rule.required().regex(/^\d+$/, { name: 'numeric ID' }),
    }),
    defineField({
      name: 'showTitle',
      title: 'Show Title',
      type: 'string',
      description: 'Internal reference for the show name and date.',
    }),
    defineField({
      name: 'reason',
      title: 'Reason',
      type: 'string',
      description: 'Internal reason for taking down the archive.',
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      initialValue: true,
      description:
        'Hide or restore the archive player without deleting this document.',
    }),
  ],
  preview: {
    select: {
      title: 'showTitle',
      playlistId: 'playlistId',
      active: 'active',
    },
    prepare({
      title,
      playlistId,
      active,
    }: {
      title?: string;
      playlistId?: string;
      active?: boolean;
    }) {
      return {
        title: title || `Playlist ${playlistId}`,
        subtitle: `ID: ${playlistId} · ${active !== false ? 'HIDDEN' : 'RESTORED'}`,
      };
    },
  },
});
